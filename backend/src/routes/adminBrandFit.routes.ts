import { Router } from "express";
import { BrandController } from "../controllers/BrandController";
import { FitController } from "../controllers/FitController";
import { verifyAdminToken } from "../middlewares/adminAuth.middleware";

const router = Router();

router.get("/brands", verifyAdminToken, BrandController.adminGetAll);
router.post("/brands", verifyAdminToken, BrandController.create);
router.put("/brands/:id", verifyAdminToken, BrandController.update);
router.patch("/brands/:id/toggle", verifyAdminToken, BrandController.toggle);

router.get("/fits", verifyAdminToken, FitController.adminGetAll);
router.post("/fits", verifyAdminToken, FitController.create);
router.put("/fits/:id", verifyAdminToken, FitController.update);
router.patch("/fits/:id/toggle", verifyAdminToken, FitController.toggle);

export default router;

