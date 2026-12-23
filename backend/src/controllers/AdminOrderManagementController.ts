import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { ProductVariant } from "../models/ProductVariant";
import { AdminLog } from "../models/AdminLog";
import { notifyOrderStatusChanged } from "../socket/chat.socket";

export class OrderManagementController {
    static async getPendingOrdersCount(req: Request, res: Response) {
        try {
            const orderRepo = AppDataSource.getRepository(Order);
            const count = await orderRepo.count({ where: { status: "pending" } });
            return res.json({ count });
        } catch (error) {
            return res.status(500).json({ count: 0 });
        }
    }

    private static ORDER_FLOW: { [key: string]: string[] } = {
        pending: ["approved", "cancelled"],                 
        approved: ["shipping", "cancelled"],               
        shipping: ["completed", "delivery_failed", "returned"], 
        completed: ["returned"],                            
        cancelled: [],                                      
        delivery_failed: [],                                
        returned: []                                        
    };


    private static PAYMENT_FLOW: { [key: string]: string[] } = {
        pending: ["paid"],
        paid: ["refunded"], 
        failed: ["pending"], 
        refunded: []
    };


    private static async saveLog(adminId: number, action: string) {
        const logRepo = AppDataSource.getRepository(AdminLog);
        await logRepo.save(logRepo.create({ admin: { adminId }, action }));
    }

    static async getOrders(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const status = req.query.status as string;
            const search = req.query.search as string;

            const orderRepo = AppDataSource.getRepository(Order);
            const query = orderRepo.createQueryBuilder("order")
                .leftJoinAndSelect("order.user", "user")
                .leftJoinAndSelect("order.items", "items")
                .leftJoinAndSelect("items.variant", "variant")
                .leftJoinAndSelect("variant.product", "product")
                .leftJoinAndSelect("variant.color", "color")
                .leftJoinAndSelect("color.images", "images");;

            if (status) {
                query.andWhere("order.status = :status", { status });
            }

            if (search) {
                query.andWhere("(order.receiverName LIKE :search OR order.phone LIKE :search OR order.orderId = :idSearch)", {
                    search: `%${search}%`,
                    idSearch: isNaN(Number(search)) ? -1 : Number(search)
                });
            }

            const [items, total] = await query
                .orderBy("order.createdAt", "DESC")
                .skip((page - 1) * limit)
                .take(limit)
                .getManyAndCount();

            return res.json({
                items,
                meta: {
                    totalItems: total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page
                }
            });
        } catch (error) {
            return res.status(500).json({ message: "Lỗi lấy danh sách đơn hàng" });
        }
    }

    static async updateOrderStatus(req: Request, res: Response) {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const { id } = req.params;
            const { newStatus, cancelReason } = req.body;
            const adminId = (req as any).admin.adminId;

            const order = await queryRunner.manager
                .createQueryBuilder(Order, "order")
                .leftJoinAndSelect("order.items", "items")
                .leftJoinAndSelect("items.variant", "variant")
                .leftJoinAndSelect("variant.product", "product")
                .setLock("pessimistic_write")
                .where("order.orderId = :orderId", { orderId: Number(id) })
                .getOne();
            if (!order) {
                await queryRunner.rollbackTransaction();
                return res.status(404).json({ message: "Không tìm thấy đơn" });
            }

            if (!OrderManagementController.ORDER_FLOW[order.status]?.includes(newStatus)) {
                await queryRunner.rollbackTransaction();
                return res.status(400).json({ message: "Luồng đơn hàng không hợp lệ" });
            }

            if (newStatus === "returned") {
                const diffTime = Math.abs(new Date().getTime() - new Date(order.createdAt).getTime());
                const diffDays = diffTime / (1000 * 60 * 60 * 24);
                if (diffDays > 7) {
                    await queryRunner.rollbackTransaction();
                    return res.status(400).json({
                        message: "Đơn hàng đã đặt thành công quá 7 ngày, không thể hoàn trả theo chính sách của shop"
                    });
                }
            }

            const oldStatus = order.status;
            order.status = newStatus;

            if (newStatus === "cancelled" || newStatus === "delivery_failed" || newStatus === "returned") {
                if (order.items && order.items.length > 0) {
                    for (const item of order.items) {
                        if (item.variant) {
                            item.variant.stock += item.quantity;
                            await queryRunner.manager.save(ProductVariant, item.variant);

                            if (item.variant.product) {
                                item.variant.product.sold = Math.max(0, (item.variant.product.sold || 0) - item.quantity);
                                await queryRunner.manager.save(Product, item.variant.product);
                            }
                        }
                    }
                }
            }

            if (cancelReason) {
                order.cancelReason = cancelReason;
            }

            if (newStatus === "completed") {
                order.paymentStatus = "paid";
            }

            await queryRunner.manager.save(Order, order);
            await queryRunner.commitTransaction();

            const reasonText = cancelReason ? ` (Lý do: ${cancelReason})` : "";
            await OrderManagementController.saveLog(adminId, `Đơn #${id}: Trạng thái ${oldStatus} -> ${newStatus}${reasonText}`);

            notifyOrderStatusChanged({
                orderId: Number(id),
                status: newStatus,
                oldStatus
            });

            return res.json({ message: "Cập nhật đơn hàng thành công", order });
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error("Update Order Status Error:", error);
            return res.status(500).json({ message: "Lỗi server khi cập nhật trạng thái đơn hàng" });
        } finally {
            await queryRunner.release();
        }
    }

    static async updatePaymentStatus(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { newPaymentStatus } = req.body;
            const adminId = (req as any).admin.adminId;

            const orderRepo = AppDataSource.getRepository(Order);
            const order = await orderRepo.findOneBy({ orderId: Number(id) });
            if (!order) return res.status(404).json({ message: "Không tìm thấy đơn" });
            if (!OrderManagementController.PAYMENT_FLOW[order.paymentStatus].includes(newPaymentStatus)) {
                return res.status(400).json({ message: "Luồng thanh toán không hợp lệ" });
            }

            const oldPayment = order.paymentStatus;
            order.paymentStatus = newPaymentStatus;

            await orderRepo.save(order);
            await OrderManagementController.saveLog(adminId, `Đơn #${id}: Thanh toán ${oldPayment} -> ${newPaymentStatus}`);

            return res.json({ message: "Cập nhật thanh toán thành công", order });
        } catch (error) { return res.status(500).json({ message: "Lỗi server" }); }
    }
}