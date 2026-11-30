import express from 'express';
import { isAuth, isSeller } from '../middlewares/isAuth.js';
import { addMenuItems, getAllItems } from '../controllers/menuItems.js';
const router = express.Router();

router.post("/new",isAuth,isSeller,addMenuItems);
router.get("/all/:id",isAuth,getAllItems);
    
export default router;