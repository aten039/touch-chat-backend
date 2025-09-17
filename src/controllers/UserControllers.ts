import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken'
import argon2 from 'argon2';
import type { infoJWT, ResponsesData } from "../types/schemaJWT.js";
import { Repository } from "../db/repository.js";
import { error } from 'node:console';

const key = process.env.JWT_SECRET_KEY as string
if (!key) process.exit()

export class UserControllers {

    static registerOrLogin = async (req: Request, res:Response)=>{
    // evaluar si existe el usuario con ese email y contrase;a 

        try {
            const user = await Repository.findUserByEmail(req.body.email)

            if(user){
            
                //validar clave
                const result = await argon2.verify(user.password, req.body.password)
                if (!result) {
                    const response: ResponsesData = {
                        success:false,
                        error:"Usuario o contraseña erroneos"
                    }
                    
                    return res.status(400).json(response)
                }
            

                const payload:infoJWT = {
                    id:user.id,
                    userName:user.userName
                }
                //crear token
                const token = jwt.sign(payload, key, {
                expiresIn:'180d'
                })

                const response: ResponsesData = {
                    success:true,
                    data:token
                }
                //responder
                return res.status(200).json(response)

            }else{

                const {userName } = req.body
                if (!userName || userName.length > 10) {
                    const response: ResponsesData = {
                        success:false,
                        error:"nombre de usuario incorrecto"
                    }
                    return res.status(400).json(response)
                }

                const user = await Repository.findUserByUsername(req.body.userName)
                if (user) { 
                    const response: ResponsesData = {
                        success:false,
                        error:"nombre de usuario ya existe"
                    }
                    return res.status(400).json(response)
                }
                //hashear clave
                const hash = await argon2.hash(req.body.password);
            
                const usercreate  =  await Repository.addUser({email: req.body.email, password:hash, userName: req.body.userName})

                if (!usercreate) throw new Error("error al crear usuario")

                //generar token
                const token = jwt.sign({id:usercreate?.id, userName: usercreate?.userName}, key, {
                expiresIn:'180d'
                })
                const response: ResponsesData = {
                    success:true,
                    data:token
                }
                return res.status(200).json(response)
            }
        } catch (error) {
            const response: ResponsesData = {
                    success:false
                }
            return res.status(500).json(response)
        }
    }
    static verifyToken = async(req: Request, res:Response) =>{

        try {
            const response: ResponsesData = {
                    success:true,
                    data:req.user!
                }
            return res.status(200).json(response)
        } catch (error) {
            const response: ResponsesData = {
                    success:false,
                    error:'ocurrio un error en el servidor'
                }
            return res.status(500).json(response)
        }


    }

    static getUsers = async (req: Request, res:Response) =>{
        try {
            const users = await Repository.getUsers(req.user?.id!)
            
            const response: ResponsesData = {
                    success:true,
                    data:users
                }
            return res.status(200).json(response)

        } catch (error) {
            const response: ResponsesData = {
                    success:false,
                    error:'ocurrio un error en el servidor'
                }
            return res.status(500).json(response)
        }
    }
    static getChatWithMessages = async (req: Request, res:Response) =>{
        try {

            const chat = await Repository.getMessagesChatId(req.body.chatId)
            if(!chat) res.status(400).json(
                {
                    success:false,
                    error:"ocurrio un error buscando los mensajes"
                }
            )
            const response: ResponsesData = {
                    success:true,
                    data:chat
                }
            return res.status(200).json(response)

        } catch (error) {
            const response: ResponsesData = {
                    success:false,
                    error:'ocurrio un error en el servidor'
                }
            return res.status(500).json(response)
        }
    }

}