import { Router } from "express";
import { UserControllers } from "../controllers/UserControllers.js";
import { authorizated } from "../middleware/authorizated.js";

const router = Router()



router.post("/rol", UserControllers.registerOrLogin )

router.post("/verify",authorizated, UserControllers.verifyToken )

router.get("/users",authorizated, UserControllers.getUsers )

router.post("/messages",authorizated, UserControllers.getChatWithMessages )


export  default router