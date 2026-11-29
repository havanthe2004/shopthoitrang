import { Router } from "express";
import { UserManagementController } from "../controllers/AdminUserManagementController";
import { verifyAdminToken, requireRoles } from "../middlewares/adminAuth.middleware";

const router = Router();

router.get("/", verifyAdminToken, requireRoles("admin", "manager"), UserManagementController.getUsers);

router.get("/:id", verifyAdminToken, requireRoles("admin", "manager"), UserManagementController.getUserDetail);

router.patch("/toggle-status/:id", verifyAdminToken, requireRoles("admin", "manager"), UserManagementController.toggleUserStatus);

export default router;