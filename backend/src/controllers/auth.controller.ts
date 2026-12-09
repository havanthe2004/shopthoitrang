import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/data-source';
import { User } from '../models/User';
import { RefreshToken } from '../models/RefreshToken';
import ms, { StringValue } from "ms";
import { Otp } from '../models/Otp';
import { sendOtpEmail } from '../utils/mailer';
import { Message } from '../models/Message';


export class AuthController {

    static async register(req: Request, res: Response) {
        try {
            const { email, password, phone, name } = req.body;

            if (email == "" || phone == "" || password == "" || name == "") {
                return res.status(400).json({ message: "Dữ liệu trong trường trống" })
            }

            if (!email || !phone || !password || !name) {
                return res.status(400).json({ message: 'Thiếu trường' });
            }

            const userRepo = AppDataSource.getRepository(User);

            const existingUser = await userRepo.findOne({ where: { email } });
            if (existingUser) {
                return res.status(409).json({ message: 'Email đã được sử dụng. Vui lòng chọn email khác' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const user = userRepo.create({
                email,
                password: hashedPassword,
                phone,
                name,
            });

            await userRepo.save(user);

            return res.status(201).json({
                message: 'Đăng ký thành công',
                user: {
                    userId: user.userId,
                    email: user.email,
                    name: user.name,
                    phone: user.phone
                },
            });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Không thể đăng ký tài khoản vào lúc này. Vui lòng thử lại sau' });
        }
    }



    static async login(req: Request, res: Response) {
        try {
            const { email, password } = req.body;

            if (email == "" || password == "") {
                return res.status(400).json({ message: 'Dữ liệu trong trường trống' })
            }

            if (!email || !password) {
                return res.status(400).json({ message: 'Thiếu trường' });
            }

            const userRepo = AppDataSource.getRepository(User);
            const refreshRepo = AppDataSource.getRepository(RefreshToken);

            const user = await userRepo.findOne({ where: { email } });
            if (!user) {
                return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
            }

            if (!user.isActive) {
                return res.status(403).json({
                    message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Admin!',
                    isBlocked: true
                });
            }
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
            }


            const accessToken = jwt.sign(
                { userId: user.userId, email: user.email },
                process.env.JWT_ACCESS_SECRET as string,
                { expiresIn: process.env.JWT_ACCESS_EXPIRE as any }
            );


            const refreshToken = jwt.sign(
                { userId: user.userId },
                process.env.JWT_REFRESH_SECRET as string,
                { expiresIn: process.env.JWT_REFRESH_EXPIRE as any }
            );
            const refreshExpire = process.env.JWT_REFRESH_EXPIRE as StringValue;

            if (!refreshExpire) {
                throw new Error("JWT_REFRESH_EXPIRE chưa được cấu hình");
            }

            const refreshEntity = refreshRepo.create({
                token: refreshToken,
                expiredAt: new Date(Date.now() + ms(refreshExpire)),
                user,
            });

            await refreshRepo.save(refreshEntity);

            return res.json({
                message: 'Đăng nhập thành công',
                accessToken,
                refreshToken,
                user: {
                    userId: user.userId,
                    email: user.email,
                    name: user.name,
                    avatar: user.avatar,
                }
            });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Không thể đăng nhập tài khoản vào lúc này. Vui lòng thử lại sau' });
        }
    }


    static async refreshToken(req: Request, res: Response) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken?.trim()) {
                return res.status(400).json({
                    message: "Thiếu Refresh Token"
                });
            }

            const refreshRepo = AppDataSource.getRepository(RefreshToken);


            const savedToken = await refreshRepo.findOne({
                where: { token: refreshToken },
                relations: ['user']
            });

            if (!savedToken || savedToken.expiredAt < new Date()) {
                return res.status(403).json({ message: "Refresh Token không hợp lệ hoặc đã hết hạn" });
            }

            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as any;


            const newAccessToken = jwt.sign(
                { userId: decoded.userId, email: savedToken.user.email },
                process.env.JWT_ACCESS_SECRET as string,
                { expiresIn: process.env.JWT_ACCESS_EXPIRE as any }
            );


            return res.json({ accessToken: newAccessToken });
        } catch (err) {
            return res.status(403).json({ message: "Refresh Token không hợp lệ" });
        }
    }


    static async logout(req: Request, res: Response) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ message: 'Thiếu Refresh Token' });
            }

            const refreshRepo = AppDataSource.getRepository(RefreshToken);
            const tokenInDb = await refreshRepo.findOne({
                where: { token: refreshToken }
            });

            if (!tokenInDb) {
                return res.status(401).json({ message: 'Refresh Token không hợp lệ' });
            }

            await refreshRepo.delete({ token: refreshToken });

            return res.json({ message: 'Đăng xuất thành công' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Đăng xuất thất bại' });
        }
    }

    static async forgotPassword(req: Request, res: Response) {
        try {
            const { email } = req.body;
            const userRepo = AppDataSource.getRepository(User);
            const otpRepo = AppDataSource.getRepository(Otp);

            const user = await userRepo.findOne({ where: { email } });
            if (!user) return res.status(404).json({ message: 'Email không tồn tại' });

            const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

            const otp = otpRepo.create({
                email,
                code: otpCode,
                expiredAt: new Date(Date.now() + 5 * 60 * 1000)
            })

            await otpRepo.save(otp);

            try {
                await sendOtpEmail(email, otpCode);
            } catch (mailErr) {
                console.error("MAIL ERROR:", mailErr);
                return res.status(500).json({ message: "Gửi email thất bại", error: mailErr });
            }

            return res.json({ message: 'Mã OTP đã được gửi' });

        } catch (err) {
            console.error("FORGOT PASSWORD ERROR:", err);
            return res.status(500).json({ message: 'Lỗi yêu cầu OTP', error: err });
        }
    }


    static async resetPassword(req: Request, res: Response) {
        try {
            const { email, otpCode, newPassword } = req.body;

            if (!email || !otpCode || !newPassword) {
                return res.status(400).json({ message: 'Thiếu dữ liệu' });
            }

            if (newPassword.length < 8) {
                return res.status(400).json({
                    message: 'Mật khẩu phải có ít nhất 8 ký tự',
                });
            }

            const userRepo = AppDataSource.getRepository(User);
            const otpRepo = AppDataSource.getRepository(Otp);

            const otpRecord = await otpRepo.findOne({
                where: { email, isUsed: false },
                order: { createdAt: 'DESC' },
            });

            if (!otpRecord) {
                return res.status(400).json({ message: 'OTP không tồn tại' });
            }

            if (otpRecord.expiredAt < new Date()) {
                return res.status(400).json({ message: 'OTP đã hết hạn' });
            }

            if (otpRecord.failedAttempts >= 5) {
                otpRecord.isUsed = true;
                await otpRepo.save(otpRecord);
                return res.status(400).json({
                    message: 'OTP đã bị khóa do nhập sai quá nhiều lần',
                });
            }


            if (otpCode != otpRecord.code) {
                otpRecord.failedAttempts += 1;
                await otpRepo.save(otpRecord);

                return res.status(400).json({
                    message: `OTP không đúng. Còn ${5 - otpRecord.failedAttempts} lần thử`,
                });
            }

            const user = await userRepo.findOne({ where: { email } });
            if (!user) {
                return res.status(404).json({ message: 'Người dùng không tồn tại' });
            }

            user.password = await bcrypt.hash(newPassword, 10);
            await userRepo.save(user);

            otpRecord.isUsed = true;
            await otpRepo.save(otpRecord);

            return res.json({ message: 'Đổi mật khẩu thành công' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Lỗi đặt lại mật khẩu' });
        }
    }
}