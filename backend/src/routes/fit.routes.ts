import { Router } from "express";
import { FitController } from "../controllers/FitController";

const router = Router();
router.get("/", FitController.getAll);
router.post("/", FitController.create);

export default router;

