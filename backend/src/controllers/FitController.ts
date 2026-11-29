import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Fit } from "../models/Fit";

export class FitController {
    static async getAll(req: Request, res: Response) {
        try {
            const fitRepo = AppDataSource.getRepository(Fit);
            const fits = await fitRepo.find({
                where: { isActive: true },
                order: { fitId: "ASC" }
            });
            return res.json(fits);
        } catch (error) {
            console.error("Lỗi lấy danh sách form dáng:", error);
            return res.status(500).json({ message: "Không thể lấy danh sách form dáng" });
        }
    }

    static async adminGetAll(req: Request, res: Response) {
        try {
            const fitRepo = AppDataSource.getRepository(Fit);
            const fits = await fitRepo.find({ order: { fitId: "ASC" } });
            return res.json(fits);
        } catch (error) {
            console.error("Lỗi lấy danh sách form dáng (admin):", error);
            return res.status(500).json({ message: "Không thể lấy danh sách form dáng" });
        }
    }

    static async create(req: Request, res: Response) {
        try {
            const { name, slug } = req.body;
            if (!name || !slug) {
                return res.status(400).json({ message: "Tên và slug form dáng là bắt buộc" });
            }

            const fitRepo = AppDataSource.getRepository(Fit);
            const existing = await fitRepo.findOne({ where: [{ name }, { slug }] });
            if (existing) {
                return res.status(400).json({ message: "Tên hoặc slug form dáng đã tồn tại" });
            }

            const newFit = fitRepo.create({ name, slug, isActive: true });
            await fitRepo.save(newFit);
            return res.status(201).json(newFit);
        } catch (error) {
            console.error("Lỗi tạo form dáng:", error);
            return res.status(500).json({ message: "Không thể tạo form dáng" });
        }
    }

    static async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, slug } = req.body;

            const fitRepo = AppDataSource.getRepository(Fit);
            const fit = await fitRepo.findOne({ where: { fitId: Number(id) } });
            if (!fit) return res.status(404).json({ message: "Không tìm thấy form dáng" });

            if (name && name !== fit.name) {
                const dup = await fitRepo.findOne({ where: { name } });
                if (dup) return res.status(400).json({ message: "Tên form dáng đã tồn tại" });
                fit.name = name;
            }
            if (slug && slug !== fit.slug) {
                const dup = await fitRepo.findOne({ where: { slug } });
                if (dup) return res.status(400).json({ message: "Slug form dáng đã tồn tại" });
                fit.slug = slug;
            }

            await fitRepo.save(fit);
            return res.json(fit);
        } catch (error) {
            console.error("Lỗi cập nhật form dáng:", error);
            return res.status(500).json({ message: "Không thể cập nhật form dáng" });
        }
    }

    static async toggle(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const fitRepo = AppDataSource.getRepository(Fit);
            const fit = await fitRepo.findOne({ where: { fitId: Number(id) } });
            if (!fit) return res.status(404).json({ message: "Không tìm thấy form dáng" });

            fit.isActive = !fit.isActive;
            await fitRepo.save(fit);
            return res.json({ message: fit.isActive ? "Đã kích hoạt lại form dáng" : "Đã ẩn form dáng", fit });
        } catch (error) {
            console.error("Lỗi toggle form dáng:", error);
            return res.status(500).json({ message: "Không thể thay đổi trạng thái form dáng" });
        }
    }
}
