import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Admin } from "../models/Admin";
import { User } from "../models/User";
import { Order } from "../models/Order";
import { ProductColor } from "../models/ProductColor";
import { In } from "typeorm";

export class AdminDashboardController {
    static getDashboardData = async (req: Request, res: Response) => {
        try {
            const {
                revFilter = 'month', revStart, revEnd,
                topFilter = 'month', topStart, topEnd
            } = req.query;

            const adminRepo = AppDataSource.getRepository(Admin);
            const userRepo = AppDataSource.getRepository(User);
            const orderRepo = AppDataSource.getRepository(Order);

            const [totalAdmins, totalUsers, totalOrders] = await Promise.all([
                adminRepo.count(),
                userRepo.count(),
                orderRepo.count()
            ]);


            const revResult = await orderRepo.createQueryBuilder("order")
                .innerJoin("order.items", "item")
                .innerJoin("item.variant", "variant")
                .select("SUM(item.price * item.quantity)", "totalRevenue")
                .addSelect("SUM(variant.costPrice * item.quantity)", "totalCost")
                .where("order.status = :status", { status: "completed" })
                .andWhere("order.paymentStatus = :paymentStatus", { paymentStatus: "paid" }) 
                .getRawOne();

            const totalRevenue = revResult?.totalRevenue ? Number(revResult.totalRevenue) : 0;
            const totalCost = revResult?.totalCost ? Number(revResult.totalCost) : 0;
            const totalProfit = totalRevenue - totalCost;
            const profitMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

            let chartQuery = orderRepo.createQueryBuilder("order")
                .innerJoin("order.items", "item")
                .innerJoin("item.variant", "variant")
                .where("order.status = :status", { status: "completed" });

            if (revFilter === 'custom' && revStart && revEnd) {
                chartQuery.andWhere("DATE(order.createdAt) >= :start AND DATE(order.createdAt) <= :end", { start: revStart, end: revEnd })
                    .select("DATE_FORMAT(order.createdAt, '%Y-%m-%d')", "date")
                    .addSelect("SUM(item.price * item.quantity)", "revenue")
                    .addSelect("SUM((item.price - variant.costPrice) * item.quantity)", "profit")
                    .groupBy("DATE_FORMAT(order.createdAt, '%Y-%m-%d')")
                    .orderBy("date", "ASC");
            } else if (revFilter === 'year') {
                chartQuery.select("YEAR(order.createdAt)", "date")
                    .addSelect("SUM(item.price * item.quantity)", "revenue")
                    .addSelect("SUM((item.price - variant.costPrice) * item.quantity)", "profit")
                    .groupBy("YEAR(order.createdAt)")
                    .orderBy("date", "DESC").limit(5);
            } else if (revFilter === 'week') {
                const weekFormat = "CONCAT(YEAR(order.createdAt), '-W', LPAD(WEEK(order.createdAt, 1), 2, '0'))";

                chartQuery.select(weekFormat, "date")
                    .addSelect("SUM(item.price * item.quantity)", "revenue")
                    .addSelect("SUM((item.price - variant.costPrice) * item.quantity)", "profit")
                    .groupBy(weekFormat)
                    .orderBy(weekFormat, "DESC")
                    .limit(12);
            } else {
                chartQuery.select("DATE_FORMAT(order.createdAt, '%Y-%m')", "date")
                    .addSelect("SUM(item.price * item.quantity)", "revenue")
                    .addSelect("SUM((item.price - variant.costPrice) * item.quantity)", "profit")
                    .groupBy("DATE_FORMAT(order.createdAt, '%Y-%m')")
                    .orderBy("date", "DESC").limit(12);
            }

            const chartDataRaw = await chartQuery.getRawMany();

            const chartData = (revFilter === 'custom' ? chartDataRaw : chartDataRaw.reverse()).map(item => ({
                date: item.date,
                revenue: Number(item.revenue),
                profit: Number(item.profit || 0)
            }));

            let topQuery = orderRepo.createQueryBuilder("order")
                .innerJoin("order.items", "item")
                .innerJoin("item.variant", "variant")
                .innerJoin("variant.product", "product")
                .leftJoin("product.category", "category")
                .select("product.productId", "productId")
                .addSelect("product.name", "productName")
                .addSelect("category.name", "categoryName")
                .addSelect("SUM(item.quantity)", "totalSold")
                .addSelect("SUM(item.price * item.quantity)", "totalRevenue")
                .where("order.status = :status", { status: "completed" });

            if (topFilter === 'custom' && topStart && topEnd) {
                topQuery.andWhere("DATE(order.createdAt) >= :start AND DATE(order.createdAt) <= :end", { start: topStart, end: topEnd });
            } else if (topFilter === 'year') {
                topQuery.andWhere("YEAR(order.createdAt) = YEAR(CURDATE())");
            } else if (topFilter === 'week') {
                topQuery.andWhere("YEARWEEK(order.createdAt, 1) = YEARWEEK(CURDATE(), 1)");
            } else {
                topQuery.andWhere("MONTH(order.createdAt) = MONTH(CURDATE()) AND YEAR(order.createdAt) = YEAR(CURDATE())");
            }

            const topProducts = await topQuery
                .groupBy("product.productId")
                .addGroupBy("product.name")
                .addGroupBy("category.name")
                .orderBy("totalSold", "DESC")
                .limit(6)
                .getRawMany();

            if (topProducts && topProducts.length > 0) {
                const productIds = topProducts.map(p => Number(p.productId));
                const colorRepo = AppDataSource.getRepository(ProductColor);
                const colors = await colorRepo.find({
                    where: { product: { productId: In(productIds) } },
                    relations: ['images', 'product']
                });
                for (const p of topProducts) {
                    const foundColor = colors.find(c => c.product?.productId === Number(p.productId) && c.images && c.images.length > 0);
                    p.imageUrl = foundColor?.images[0]?.url || null;
                }
            }

            return res.status(200).json({
                success: true,
                data: {
                    stats: {
                        totalAdmins,
                        totalUsers,
                        totalOrders,
                        totalRevenue,
                        totalCost,
                        totalProfit,
                        profitMargin
                    },
                    chartData,
                    topProducts
                }
            });

        } catch (error) {
            console.error("Dashboard Stats Error:", error);
            return res.status(500).json({ message: "Lỗi hệ thống khi lấy dữ liệu thống kê" });
        }
    };
}