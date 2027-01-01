import {Response, Request, NextFunction, RequestHandler} from 'express';

const tryCatch = (handler: RequestHandler ) : RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try{
            await handler(req,res,next);
        }catch (error: unknown) {
        console.error("Controller error:", error);

            res.status(500).json({
                message: "Internal server error"
            });
        }
    }

};

export default tryCatch;