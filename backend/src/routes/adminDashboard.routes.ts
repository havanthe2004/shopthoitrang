import { Router } from "express";
import { AdminDashboardController } from "../controllers/AdminDashboardController";
import { verifyAdminToken, requireRoles } from "../middlewares/adminAuth.middleware";

const router = Router();

router.get("/", verifyAdminToken, requireRoles("admin", "manager"), AdminDashboardController.getDashboardData);

export default router;