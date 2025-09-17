import type {  Chat, User } from "@prisma/client";
import { PrismaClient } from "@prisma/client";

export class Repository{

    static prisma: PrismaClient

    static async findUserByEmail(email: User['email']){
        try{
            
            const user = await this.prisma.user.findFirst({where:{
                email:email
            }})
            return user
        }catch (e) {
           
        }
    }
    static async findUserByUsername(userName: User['userName']){
        try{
            
            const user = await this.prisma.user.findFirst({where:{
                userName:userName
            }})
            return user
        }catch (e) {
           
        }
    }

    static async addUser(data:{email:string , password:string , userName: string}){
        try{
            const user = await this.prisma.user.create({data:data})
            return user
        }catch (e){

        }
    }
    
    static async searchIdRoom(userId1:number, userId2: number){
            try {
            // 1. Buscar un chat que tenga a AMBOS usuarios
            let chat = await this.prisma.chat.findFirst({
                where: {
                    AND: [
                        { Users: { some: { id: userId1 } } },
                        { Users: { some: { id: userId2 } } },
                    ],
                },
            });
            // 2. Si no se encuentra ningún chat, se crea uno nuevo
            if (!chat) {
                
                
                chat = await this.prisma.chat.create({
                    data: {
                        Users: {
                            connect: [
                                { id: userId1 },
                                { id: userId2 }
                            ]
                        }
                    }
                });
            }
            
            return chat;

        } catch (error) {
            throw new Error("No se pudo buscar o crear el chat. Revisa la consola para más detalles.");
        }
    }

    static async getUsers(myUserId:User['id']){
        const users = await this.prisma.user.findMany({
            select:{
                id:true,
                email:true,
                userName:true
            },
            where:{
                NOT:{
                    id:myUserId
                }
            }
        })
        return users
    }

    static async getMessagesChatId(chatId:Chat['id']){
        const chat = await this.prisma.chat.findUnique({
            where:{
                id:chatId
            },
            include:{
                Messages:{
                    orderBy:{
                        date: 'asc'
                    },take:40,
                    include:{
                        user:{
                            select:{
                                userName:true
                            }
                        }
                    }
                },
                
            },
            
            
        })
        return chat
    }

    static async getEndOffSet(id:Chat['id']){
        try {
            const chat = await this.prisma.chat.findFirst({
                where:{
                    id:id
                },
                select:{
                    endOffset:true
                }
            })

            return chat
        } catch (error) {
            return null
        }    
    }

    static async createMessages(chatId:Chat['id'], transmiterId:User['id'], content:string, offSet:number){
        try {
            const newMessage = await this.prisma.messages.create({
                data: {
                    chat: {
                    connect: {
                        id: chatId,
                    },
                    },
                    user: {
                    connect: {
                        id: transmiterId,
                    },
                    },
                    content: content,
                    offset: 0, // Debes calcular este valor de forma dinámica según el último mensaje del chat
                },})
            if(!newMessage) throw new Error
            return newMessage
        } catch (error) {
            return false
        }
    }
}


