import axios from "axios";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authService ,restaurantService } from "../main";
import type { AppContextType, LocationData, User } from "../types";
import { Toaster } from "react-hot-toast";

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps{
    children : ReactNode
}

export const AppProvider = ({children}:AppProviderProps)=>{
    const [user,setUser] = useState<User | null >(null);
    const [isAuth,setIsAuth] = useState(false);
    const [loading,setLoading] = useState(true);

    const [location, setLocation] = useState<LocationData | null>(null);
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [city,setCity] = useState("Fecthing location...");

    async function fetchUser(){
        try{
            const token = localStorage.getItem("token");
            const {data} = await axios.get(`${authService}/api/auth/profile`,{
                headers : {
                    Authorization : `Bearer ${token}`,
                },
            });
            setUser(data.user);
            setIsAuth(true);

        } catch (error) {
            console.log(error);

        }finally{
            setLoading(false);
        }  
    }
    // perform side effect to fetch user data when the component mounts
    useEffect(()=>{
        fetchUser();
    },[]);  

    
    useEffect(() => {
        if (!navigator.geolocation) {
            setCity("Geolocation not supported");
            setLoadingLocation(false);
            return;
        }

        let isMounted = true;

        setLoadingLocation(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                if (!isMounted) return;

                const { latitude, longitude } = position.coords;

                try {
                    const { data } = await axios.get(
                        `${restaurantService}/api/location/reverse`,
                        {
                            params: {
                                lat: latitude,
                                lon: longitude
                            }
                        }
                    );

                    if (!isMounted) return;

                    setLocation({
                        latitude,
                        longitude,
                        formattedAddress:
                            data.display_name || "Current location"
                    });

                    const address = data.address || {};

                    setCity(
                        address.city ||
                        address.town ||
                        address.village ||
                        address.suburb ||
                        "Current location"
                    );

                } catch (error) {
                    console.error("Location lookup failed:", error);

                    if (!isMounted) return;

                    // Keep coordinates even if address lookup fails
                    setLocation({
                        latitude,
                        longitude,
                        formattedAddress: "Current location"
                    });

                    setCity("Unable to fetch address");

                } finally {
                    if (isMounted) {
                        setLoadingLocation(false);
                    }
                }
            },
            (error) => {
                if (!isMounted) return;

                console.error("Geolocation error:", error);

                setCity(
                    error.code === error.PERMISSION_DENIED
                        ? "Location permission denied"
                        : "Unable to get location"
                );

                setLoadingLocation(false);
            },
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 60000
            }
        );

        return () => {
            isMounted = false;
        };
    }, []);


    return <AppContext.Provider 
            value={
                    {
                        isAuth,loading,setIsAuth,setLoading,setUser,user,location,loadingLocation,setLocation,setLoadingLocation,city,setCity
                    }
                }>{children}
                <Toaster />
            </AppContext.Provider>
}


export const useAppData = ():AppContextType =>{
    // access the shared state from the context
    const context = useContext(AppContext);
    if(!context){
        throw new Error("useAppData must be used within AppProvider");
    }
    return context;
}