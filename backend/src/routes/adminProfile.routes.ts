import { Router } from "express";
import { AdminProfileController } from "../controllers/AdminProfileController";
import { verifyAdminToken } from "../middlewares/adminAuth.middleware";
import { uploadAdminAvatar } from "../config/uploaders"; 

const router = Router();

router.get("/me", verifyAdminToken, AdminProfileController.getMyProfile);

router.put(
    "/update", 
    verifyAdminToken, 
    uploadAdminAvatar.single('avatar'), 
    AdminProfileController.updateProfile
);

export default router;