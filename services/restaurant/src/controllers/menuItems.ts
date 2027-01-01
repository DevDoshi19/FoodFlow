import axios from "axios";
import getBuffer from "../config/datauri.js";
import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import tryCatch from "../middlewares/tryCatch.js";
import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItems.js";

export const addMenuItems = tryCatch(async(req:AuthenticatedRequest,res)=>{

    if(!req.user){
        return res.status(401).json(
            {
                message:"Unauthorized, Please login !"
            });
    }

    const restaurant = await Restaurant.findOne({ownerId:req.user._id});

    if (!restaurant) {
        return res.status(404).json(
            {
                message:"Restaurant not found for this user"
            });
    }

    const {name,description,price} = req.body;
    
    const numericPrice = Number(price);

    if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        !Number.isFinite(numericPrice) ||
        numericPrice < 0
    ) {
        return res.status(400).json({
            message: "Invalid menu item details"
        });
    }

    const file = req.file;
    if (!file){
        return res.status(400).json({
            message: "Missing file (Image) !"
        });
    }

    const fileBuffer = getBuffer(file!);

    if (!fileBuffer?.content) {
        return res.status(500).json({
            message: "Failed to create file buffer !!"
        });
    }
   
    const {data:uploadResult} = await axios.post(`${process.env.UTILS_SERVICE_URL}/api/upload`,
                                {
                                    buffer:fileBuffer.content,
                                }                          
                            )
                    
    const item = await MenuItem.create({
        name: name.trim(),
        description: description.trim(),
        price: numericPrice,
        restaurantId: restaurant._id,
        image: uploadResult.url,
    });

    res.status(201).json(
        {
            message:"Menu item added successfully",
            item
        }
    );
  
})

export const getAllItems = tryCatch(async(req:AuthenticatedRequest,res)=>{

    const {id} = req.params;
    if (!id){
        return res.status(400).json(
            {
                message:"Missing restaurant id"
            });
    }

    // const restaurant = await Restaurant.findOne({ownerId:id});

    // if (!restaurant) {
    //     return res.status(404).json(
    //         {
    //             message:"Restaurant not found for this user"
    //         });
    // }

    const items = await MenuItem.find({restaurantId:id});
    res.json(
        {
            message:"Menu items fetched successfully",
            items
        }
    );
})

export const deleteMenuItem = tryCatch(async(req:AuthenticatedRequest,res)=>{

    if (!req.user){
        return res.status(401).json(
            {
                message:"Unauthorized, Cann't be deleted !"
            });
    }

    const {itemId} = req.params;
    if (!itemId){
        return res.status(400).json(
            {
                message:"Missing item id"
            });
    }

    const item = await MenuItem.findById(itemId);
    if (!item){
        return res.status(404).json(
            {
                message:"Menu item not found"
            });
    }

    const restaurant = await Restaurant.findOne({
        _id:item.restaurantId,
        ownerId:req.user._id
    });
    
    if (!restaurant){
        return res.status(404).json(
            {
                message:"Restaurant not found for this user"
            });
    }

    await item.deleteOne();

    res.status(200).json(
        {
            message:"Menu item deleted successfully"
        }
    );

})

export const toggleMenuItemAvailability = tryCatch(async(req:AuthenticatedRequest,res)=>{
    if (!req.user){
        return res.status(401).json(
            {
                message:"Unauthorized, Cann't be updated !"
            });
    }
    const {itemId} = req.params;
    if (!itemId){
        return res.status(400).json(
            {
                message:"Missing item id"
            });
    }

    const item = await MenuItem.findById(itemId);
    if (!item){
        return res.status(404).json(
            {
                message:"Menu item not found"
            });
    }

    const restaurant = await Restaurant.findOne({
        _id:item.restaurantId,
        ownerId:req.user._id
    });
    
    if (!restaurant){
        return res.status(404).json(
            {
                message:"Restaurant not found for this user"
            });
    }
    item.isAvailable = !item.isAvailable;
    await item.save();

    res.status(200).json(
        {
            message:`Item marked as ${item.isAvailable ? "available" : "unavailable"} successfully`,
            item
        }
    );
})