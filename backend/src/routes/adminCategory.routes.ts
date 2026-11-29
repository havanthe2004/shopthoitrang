import { Router } from "express";
import { AdminCategoryController } from "../controllers/AdminCategoryController";
import { verifyAdminToken, requireRoles } from "../middlewares/adminAuth.middleware";

const router = Router();

router.use(verifyAdminToken);

router.get("/level1", AdminCategoryController.getLevel1Categories);
router.get("/level2", AdminCategoryController.getLevel2Categories);

router.get("/", requireRoles("admin", "manager"), AdminCategoryController.getAllCategories);
router.post("/", requireRoles("admin", "manager"), AdminCategoryController.createCategory);
router.put("/:id", requireRoles("admin", "manager"), AdminCategoryController.updateCategory);
router.patch("/:id/soft-delete", requireRoles("admin", "manager"), AdminCategoryController.softDeleteCategory);
router.patch("/:id/restore", requireRoles("admin", "manager"), AdminCategoryController.restoreCategory);

export default router;