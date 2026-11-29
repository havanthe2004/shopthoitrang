import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Brand } from "../models/Brand";

export class BrandController {
    static async getAll(req: Request, res: Response) {
        try {
            const brandRepo = AppDataSource.getRepository(Brand);
            const brands = await brandRepo.find({
                where: { isActive: true },
                order: { name: "ASC" }
            });
            return res.json(brands);
        } catch (error) {
            console.error("Lỗi lấy danh sách thương hiệu:", error);
            return res.status(500).json({ message: "Không thể lấy danh sách thương hiệu" });
        }
    }

    static async adminGetAll(req: Request, res: Response) {
        try {
            const brandRepo = AppDataSource.getRepository(Brand);
            const brands = await brandRepo.find({ order: { brandId: "ASC" } });
            return res.json(brands);
        } catch (error) {
            console.error("Lỗi lấy danh sách thương hiệu (admin):", error);
            return res.status(500).json({ message: "Không thể lấy danh sách thương hiệu" });
        }
    }

    static async create(req: Request, res: Response) {
        try {
            const { name, slug } = req.body;
            if (!name || !slug) {
                return res.status(400).json({ message: "Tên và slug thương hiệu là bắt buộc" });
            }

            const brandRepo = AppDataSource.getRepository(Brand);
            const existing = await brandRepo.findOne({ where: [{ name }, { slug }] });
            if (existing) {
                return res.status(400).json({ message: "Tên hoặc slug thương hiệu đã tồn tại" });
            }

            const newBrand = brandRepo.create({ name, slug, isActive: true });
            await brandRepo.save(newBrand);
            return res.status(201).json(newBrand);
        } catch (error) {
            console.error("Lỗi tạo thương hiệu:", error);
            return res.status(500).json({ message: "Không thể tạo thương hiệu" });
        }
    }

    static async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, slug } = req.body;

            const brandRepo = AppDataSource.getRepository(Brand);
            const brand = await brandRepo.findOne({ where: { brandId: Number(id) } });
            if (!brand) return res.status(404).json({ message: "Không tìm thấy thương hiệu" });

            if (name && name !== brand.name) {
                const dup = await brandRepo.findOne({ where: { name } });
                if (dup) return res.status(400).json({ message: "Tên thương hiệu đã tồn tại" });
                brand.name = name;
            }
            if (slug && slug !== brand.slug) {
                const dup = await brandRepo.findOne({ where: { slug } });
                if (dup) return res.status(400).json({ message: "Slug thương hiệu đã tồn tại" });
                brand.slug = slug;
            }

            await brandRepo.save(brand);
            return res.json(brand);
        } catch (error) {
            console.error("Lỗi cập nhật thương hiệu:", error);
            return res.status(500).json({ message: "Không thể cập nhật thương hiệu" });
        }
    }

    static async toggle(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const brandRepo = AppDataSource.getRepository(Brand);
            const brand = await brandRepo.findOne({ where: { brandId: Number(id) } });
            if (!brand) return res.status(404).json({ message: "Không tìm thấy thương hiệu" });

            brand.isActive = !brand.isActive;
            await brandRepo.save(brand);
            return res.json({ message: brand.isActive ? "Đã kích hoạt lại thương hiệu" : "Đã ẩn thương hiệu", brand });
        } catch (error) {
            console.error("Lỗi toggle thương hiệu:", error);
            return res.status(500).json({ message: "Không thể thay đổi trạng thái thương hiệu" });
        }
    }
}
