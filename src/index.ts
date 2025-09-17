import 'dotenv/config'
import express from "express";
import {createServer} from "node:http"
import cors from 'cors';
import { generatedPrisma } from './db/config.js';
import { generatedSocket } from './socket/socket.js';
import router from './routes/routes.js';
import { Repository } from './db/repository.js';


const key = process.env.JWT_SECRET_KEY 
if (!key) process.exit()
        

const prisma = generatedPrisma()
Repository.prisma = prisma
const app = express()

const whitelist:string[] = process.env.URLS_WHITELIST ? process.env.URLS_WHITELIST.split(',') : [];

const corsOptions = {
  origin: function (origin:string | undefined, callback: (err: Error | null, allow?: boolean) => void ) {
    if (!origin || whitelist.indexOf(origin) !== -1 ) {
      // El dominio está en la whitelist o la petición no tiene un origen (por ejemplo, desde Postman)
      callback(null, true);
    } else {
      // El dominio no está permitido
      callback(new Error('Not allowed by CORS'));
    }
  }
};
app.use(cors(corsOptions))
app.use(express.json())
app.use(router)

const port = process.env.PORT ?? 4000

const server = createServer(app)

generatedSocket(server)

server.listen( port, ()=>{
    console.log(`aplicacion inicializada y corriendo en el puerto ${port}`)
})