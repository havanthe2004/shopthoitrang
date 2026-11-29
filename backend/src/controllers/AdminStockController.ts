import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { ProductVariant } from "../models/ProductVariant";

import { AdminLog } from "../models/AdminLog";

export class StockController {

    private static async saveLog(adminId: number, action: string) {
        const logRepo = AppDataSource.getRepository(AdminLog);
        await logRepo.save(logRepo.create({ admin: { adminId }, action }));
    }

    static async getStock(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const search = (req.query.search as string) || "";
            const lowStockOnly = req.query.lowStock === "true"; 

            const variantRepo = AppDataSource.getRepository(ProductVariant);

            const query = variantRepo.createQueryBuilder("variant")
                .leftJoinAndSelect("variant.product", "product")
                .leftJoinAndSelect("variant.color", "color")
                .leftJoinAndSelect("color.images", "images")
                .select([
                    "variant.productVariantId",
                    "variant.size",
                    "variant.stock",
                    "variant.price",
                    "variant.costPrice",
                    "product.name",
                    "product.productId",
                    "color.productColorId",
                    "color.color",
                    "color.hexCode",
                    "images.productImageId",
                    "images.url"
                ])
                .where("variant.isActive = :variantActive", { variantActive: true })
                .andWhere("product.isActive = :productActive", { productActive: true })
                .andWhere("color.isActive = :colorActive", { colorActive: true });

            if (search) {
                query.andWhere("product.name LIKE :search", { search: `%${search}%` });
            }

            if (lowStockOnly) {
                query.andWhere("variant.stock < 10");
            }

            const [items, total] = await query
                .orderBy("variant.stock", "ASC") 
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
            return res.status(500).json({ message: "Lỗi lấy dữ liệu tồn kho" });
        }
    }

    static async updateStock(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { addStock, importPrice } = req.body; 
            const adminId = (req as any).admin.adminId;

            const variantRepo = AppDataSource.getRepository(ProductVariant);
            const variant = await variantRepo.findOne({
                where: { productVariantId: Number(id) },
                relations: ["product", "color"]
            });

            if (!variant) {
                return res.status(404).json({ message: "Không tìm thấy biến thể" });
            }

            const incrementValue = parseInt(addStock);
            if (isNaN(incrementValue) || incrementValue <= 0) {
                return res.status(400).json({ message: "Số lượng nhập thêm phải lớn hơn 0" });
            }

            const oldStock = Number(variant.stock) || 0;
            const oldCost = Number(variant.costPrice) || 0;
            const newStock = oldStock + incrementValue;

            let logNote = `Nhập thêm: +${incrementValue}. Tổng kho mới: ${newStock}`;

            if (importPrice !== undefined && importPrice !== null && importPrice !== "") {
                const unitCost = Number(importPrice);
                if (!isNaN(unitCost) && unitCost >= 0) {
                    const newCost = (oldStock * oldCost + incrementValue * unitCost) / newStock;
                    variant.costPrice = Math.round(newCost);
                    logNote += `, Giá nhập đợt này: ${unitCost.toLocaleString('vi-VN')}đ, Giá vốn bình quân mới: ${variant.costPrice.toLocaleString('vi-VN')}đ`;
                }
            }

            variant.stock = newStock;
            await variantRepo.save(variant);

            await StockController.saveLog(
                adminId,
                `NHẬP HÀNG: SP ${variant.product.name} [Màu: ${variant.color.color}, Size: ${variant.size}]. ${logNote}`
            );

            return res.json({
                message: `Đã nhập thêm ${incrementValue} sản phẩm thành công`,
                updatedStock: variant.stock,
                updatedCostPrice: variant.costPrice
            });

        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Lỗi hệ thống khi cập nhật kho" });
        }
    }
}