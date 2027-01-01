
import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/reverse", async (req, res) => {
    try {
        // 1. Extract coordinates from query parameters
        const lat = Number(req.query.lat);
        const lon = Number(req.query.lon);

        // 2. Validate coordinates
        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 ||
            lat > 90 ||
            lon < -180 ||
            lon > 180
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        // 3. Call Nominatim from our backend
        const { data } = await axios.get(
            "https://nominatim.openstreetmap.org/reverse",
            {
                params: {
                    format: "jsonv2",
                    lat,
                    lon,
                    addressdetails: 1
                },
                headers: {
                    "User-Agent": "FoodFlow/1.0 (YOUR_CONTACT_EMAIL)"
                },
                timeout: 10000
            }
        );

        // 4. Return address information to frontend
        return res.status(200).json(data);

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Nominatim API error:", {
                status: error.response?.status,
                response: error.response?.data,
                message: error.message
            });
        } else {
            console.error("Reverse geocoding error:", error);
        }

        return res.status(502).json({
            message: "Unable to fetch address from location"
        });
    }
});

export default router;
