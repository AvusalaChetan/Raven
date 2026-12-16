import { Router } from "express"
import {
    getMeController,
    postLoginController,
    postRefreshController,
    postRegisterController
} from "../controllers/auth.controller.js"
import { requireAuth } from "../middlewares/auth.middleware.js"

const authRouter = Router()

authRouter.post("/register", postRegisterController)
authRouter.post("/login", postLoginController)
authRouter.post("/refresh", postRefreshController)
authRouter.get("/me", requireAuth, getMeController)

export default authRouter