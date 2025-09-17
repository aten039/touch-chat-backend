

export type infoJWT = {
    id: number,
    userName:string
}

export type responsesUser = {
    id:number,
    email: string,
    userName:string
}

export type responsesToken = string

export type ResponsesMessages = { Messages: { id: number; date: Date; chatId: number; offset: number; content: string; transmiterId: number; }[]; } & {
    id: number;
    name: string | null;
    endOffset: number;
} | null

export type ResponsesData = {
    data?: responsesUser | responsesToken | infoJWT | responsesUser[] | ResponsesMessages
    success:boolean,
    error?:string
}