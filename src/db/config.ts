import { PrismaClient } from '@prisma/client'

export function generatedPrisma(){
    
    return new PrismaClient()

}

