import type { NextFunction, Request, Response } from 'express';
import type { infoJWT, ResponsesData } from '../types/schemaJWT.js';
import jwt from 'jsonwebtoken'

declare module 'express' {
  // Extiende la interfaz de Request
  interface Request {
    user?: {
      id: number;
      userName: string;
    };
  }
}
export const authorizated = (req:Request,res:Response, next:NextFunction)=>{

    try {
        const token = (req.headers.authorization)?.split(' ')[1] as string
                    
        const result = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as jwt.JwtPayload
        const data:infoJWT = {
            id: result.id,
            userName:result.userName
        }

        req.user = data

        next()

    } catch (error) {
        const response: ResponsesData = {
            success:false,

        }
        return res.status(401).json(response)
    }

}