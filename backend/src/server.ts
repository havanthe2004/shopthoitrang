import "dotenv/config";
import express from "express";
import path from 'path';
import http from 'http';
import { Server } from 'socket.io';
import { seedAdmin } from "./seeds/admin.seed";
import productRoutes from "./routes/product.routes";
import { AppDataSource } from "./config/data-source";
import authRoute from './routes/auth.route';
import categoryRoute from "./routes/category.routes";
import userRoutes from "./routes/user.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import bannerRoutes from "./routes/banner.routes"
import postRotes from "./routes/post.routes"
import chatRoutes from "./routes/chat.routes";
import brandRoutes from "./routes/brand.routes";
import fitRoutes from "./routes/fit.routes";
import { initializeSocket } from "./socket/chat.socket";
import { OrderController } from "./controllers/OrderController";


import adminAuthRoutes from './routes/adminAuth.routes';
import adminDashboardRoutes from './routes/adminDashboard.routes';
import adminCategoryRoutes from './routes/adminCategory.routes';
import adminProductRoutes from './routes/adminProduct.routes'
import adminManagementRoutes from "./routes/adminManagement.routes";
import adminStockRoutes from "./routes/adminStock.routes";
import adminOrderRoutes from "./routes/adminOrder.routes";
import adminUserRoutes from "./routes/adminUser.routes";
import adminProfileRoutes from "./routes/adminProfile.routes";
import systemConfig from "./routes/systemConfig.routes";
import adminPostRoutes from './routes/adminPost.routes'
import adminBrandFitRoutes from './routes/adminBrandFit.routes';

import cors from 'cors';
const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
    cors: { origin: "*" }
});
initializeSocket(io);

app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoute);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoute)
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/banners",bannerRoutes );
app.use("/api/posts",postRotes );
app.use("/api/chat", chatRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/fits", fitRoutes);

app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/categories', adminCategoryRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/admin-management", adminManagementRoutes);
app.use("/api/admin/stock", adminStockRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/profile", adminProfileRoutes)
app.use("/api/admin/system", systemConfig)
app.use('/api/admin/posts',adminPostRoutes)
app.use('/api/admin', adminBrandFitRoutes)
AppDataSource.initialize()
    .then(async () => {
        console.log("✅ Kết nối databse thành công!");
        await seedAdmin();
        setInterval(() => {
            OrderController.cleanupExpiredVnpayTransactions();
        }, 60 * 1000);
        httpServer.listen(process.env.PORT, () => {
            console.log(` Server đang chạy ở ${process.env.PORT} `);
        });
    })
    .catch((err) => {
        console.error("❌ DB error", err);
    });
