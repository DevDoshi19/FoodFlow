import express from 'express';
import { isAuth, isSeller } from '../middlewares/isAuth.js';
import { addMenuItems, deleteMenuItem, getAllItems, toggleMenuItemAvailability } from '../controllers/menuItems.js';
const router = express.Router();

router.post("/new",isAuth,isSeller,addMenuItems);
router.get("/all/:id",isAuth,getAllItems);
router.delete("/:id",isAuth,isSeller,deleteMenuItem);
router.put("/status/:id",isAuth,isSeller,toggleMenuItemAvailability);

export default router;

