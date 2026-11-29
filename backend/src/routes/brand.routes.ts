import { Router } from "express";
import { BrandController } from "../controllers/BrandController";

const router = Router();
router.get("/", BrandController.getAll);
router.post("/", BrandController.create);

export default router;

