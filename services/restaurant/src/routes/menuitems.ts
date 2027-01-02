import express from 'express';
import { isAuth, isSeller } from '../middlewares/isAuth.js';
import { addMenuItems, deleteMenuItem, getAllItems, toggleMenuItemAvailability } from '../controllers/menuItems.js';
import uploadFile from "../middlewares/multer.js";

const router = express.Router();

router.post("/new",isAuth,isSeller,uploadFile,addMenuItems);
router.get("/all/:id",isAuth,getAllItems);
router.delete("/:itemId",isAuth,isSeller,deleteMenuItem);
router.put("/status/:itemId",isAuth,isSeller,toggleMenuItemAvailability);

export default router;

