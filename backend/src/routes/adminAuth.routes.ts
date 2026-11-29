import { Router } from "express";
import { AdminAuthController } from "../controllers/AdminAuthController";

const router = Router();

router.post("/login", AdminAuthController.adminLogin);

router.post("/refresh-token", AdminAuthController.refreshAdminToken);

router.post("/logout", AdminAuthController.adminLogout);

export default router;