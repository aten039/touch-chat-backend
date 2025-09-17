
import jwt from 'jsonwebtoken'
import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import { Repository } from '../db/repository.js';

export function generatedSocket( httpServer: HttpServer){

    const key = process.env.JWT_SECRET_KEY 
    if (!key) process.exit()
        
   const whitelist: string[] = process.env.URLS_WHITELIST ? process.env.URLS_WHITELIST.split(',') : [];

    const io = new Server(httpServer, {
        cors: {
            origin: (origin, callback) => {
            // Si el origen de la conexión está en la whitelist o no existe, se permite.
            if (!origin || whitelist.indexOf(origin) !== -1) {
                const err = null;
                callback(err, true);
            } else {
                const err = new Error('Not allowed by CORS');
                callback(err, false);
            }
            },
            methods: ["GET", "POST"]
        }
        });

    
    io.use((Socket, next) =>{
        if (!Socket.handshake.auth.userToken || !Socket.handshake.auth.receiverId){
    
           return next(new Error('Se requiere el ID del transmisor y del receptor.'))
            
        }
        return next()
        
    })
    
    io.on("connection", async (socket)=>{
    
        
        try {
            const {userToken, receiverId } = socket.handshake.auth
            const result = jwt.verify(userToken, key) as jwt.JwtPayload
            
            const user = {
                id:result.id,
                userName:result.userName
            }
            // buscar el id de la sala 
            
            if( user.id == receiverId) throw new Error()

            const {id} = await Repository.searchIdRoom(parseInt(user.id), parseInt(receiverId))
            
            if (!id) return socket.disconnect(true)
            

            socket.join(id.toString())

            socket.emit("connection-established", id)
            
            socket.on("disconnect", (socket)=>{
                console.log("desconectado")
            })
            
            socket.on("chatSend", async (content, offSet)=>{

                const result = await Repository.getEndOffSet(id)
                if (!result) throw new Error("ha ocurrido un error")

                if (offSet <= result.endOffset){

                    //**********/
                    //pendiente por programar
                    //emitir los mensajes anteriores entre el offset del usuario y el offset del chat
                    //evitar que se pierdan mensajes por conexion.
                    //**********/
                }

                const resultMessages = await Repository.createMessages(id, user.id, content, result.endOffset + 1)

                if( !resultMessages){ 
                    throw new Error("ha ocurrido un error")
                }
        
                io.to(id.toString()).emit("chatReceiver", content, user.userName, resultMessages.offset, resultMessages.id)
            })
        } catch (error) {
            return socket.disconnect(true)
        }
        
        
        
    })
    
    return io
}