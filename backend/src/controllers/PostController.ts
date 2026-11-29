import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Post } from "../models/Post";

export class PostController {
    private static postRepo = AppDataSource.getRepository(Post);

    static async getPosts(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 6;

            const skip = (page - 1) * limit;

            const [items, total] = await PostController.postRepo.findAndCount({
                select: ["postId", "title", "createdAt", "image", "content"], 
                order: { createdAt: "DESC" },
                skip: skip, 
                take: limit  
            });

            return res.json({
                items,
                meta: {
                    totalItems: total,
                    itemCount: items.length,
                    itemsPerPage: limit,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                },
            });
        } catch (error) {
            console.error("Lỗi phân trang BE:", error);
            return res.status(500).json({ message: "Lỗi máy chủ" });
        }
    }

    static async getPostDetail(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const post = await PostController.postRepo.findOneBy({ postId: Number(id) });
            if (!post) return res.status(404).json({ message: "Không tìm thấy bài viết" });
            return res.json(post);
        } catch (error) {
            return res.status(500).json({ message: "Lỗi máy chủ" });
        }
    }

    static async getLatestPosts(req: Request, res: Response) {
    try {
        const posts = await AppDataSource.getRepository(Post).find({
            select: ["postId", "title", "createdAt", "image","content"], 
            order: { createdAt: "DESC" },
            take: 3
        });
        return res.json(posts);
    } catch (error) {
        return res.status(500).json({ message: "Lỗi Server" });
    }
}
}