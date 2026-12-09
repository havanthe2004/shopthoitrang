import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/data-source';
import { Admin } from '../models/Admin';
import { AdminRefreshToken } from '../models/AdminRefreshToken';
import ms, { StringValue } from "ms";

export class AdminAuthController {

    static async adminLogin(req: Request, res: Response) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({ message: 'Vui lòng nhập đủ tài khoản và mật khẩu' });
            }

            const adminRepo = AppDataSource.getRepository(Admin);
            const refreshRepo = AppDataSource.getRepository(AdminRefreshToken);

            const admin = await adminRepo.findOne({ where: { username } });
            if (!admin) {
                return res.status(401).json({ message: 'Tài khoản hoặc mật khẩu không đúng!' });
            }
            if (!admin.isActive) {
                return res.status(401).json({ message: 'Tài khoản đã bị KHOÁ' });
            }

            const isMatch = await bcrypt.compare(password, admin.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Tài khoản hoặc mật khẩu không đúng!' });
            }
            const accessExpire = process.env.JWT_ACCESS_EXPIRE as StringValue;

            if (!accessExpire) {
                throw new Error("JWT_ACCESS_EXPIRE chưa được cấu hình trong env")
            }

            const AdminRefreshExpire = process.env.JWT_REFRESH_EXPIRE as StringValue;

            if (!AdminRefreshExpire) {
                throw new Error("JWT_REFRESH_EXPIRE chưa được cấu hình trong env ")
            }

            const accessToken = jwt.sign(
                { adminId: admin.adminId, role: admin.role },
                process.env.JWT_ADMIN_ACCESS_SECRET as string,
                { expiresIn: accessExpire }
            );


            const refreshToken = jwt.sign(
                { adminId: admin.adminId },
                process.env.JWT_ADMIN_REFRESH_SECRET as string,
                { expiresIn: AdminRefreshExpire }
            );

            const refreshEntity = refreshRepo.create({
                token: refreshToken,
                expiredAt: new Date(Date.now() + ms(AdminRefreshExpire)),
                admin,
            });



            await refreshRepo.save(refreshEntity);

            return res.json({
                message: 'Đăng nhập thành công',
                accessToken,
                refreshToken,
                adminInfo: {
                    adminId: admin.adminId,
                    username: admin.username,
                    avatar: admin.avatar,
                }
            });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Đăng nhập thất bại' });
        }
    }


    static async refreshAdminToken(req: Request, res: Response) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) return res.status(401).json({ message: "Thiếu Refresh Token" });

            const refreshRepo = AppDataSource.getRepository(AdminRefreshToken);


            const savedToken = await refreshRepo.findOne({
                where: { token: refreshToken },
                relations: ['admin']
            });

            if (!savedToken || savedToken.expiredAt < new Date()) {
                return res.status(403).json({ message: "Refresh Token không hợp lệ hoặc đã hết hạn" });
            }


            const decoded = jwt.verify(refreshToken, process.env.JWT_ADMIN_REFRESH_SECRET as string) as any;


            const AccessExpire = process.env.JWT_ACCESS_EXPIRE as StringValue;

            if (!AccessExpire) {
                throw new Error("JWT_ACCESS_EXPIRE chưa được cấu hình trong env ")
            }
            const newAccessToken = jwt.sign(
                { adminId: decoded.adminId, role: savedToken.admin.role },
                process.env.JWT_ADMIN_ACCESS_SECRET as string,
                { expiresIn: AccessExpire }
            );

            return res.json({ accessToken: newAccessToken });
        } catch (err) {
            return res.status(403).json({ message: "Refresh Token không hợp lệ" });
        }
    }


    static async adminLogout(req: Request, res: Response) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ message: 'Thiếu Refresh Token' });
            }

            const refreshRepo = AppDataSource.getRepository(AdminRefreshToken);

            await refreshRepo.delete({ token: refreshToken });

            return res.json({ message: 'Đăng xuất thành công' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Đăng xuất thất bại' });
        }
    }
}