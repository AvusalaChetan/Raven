import express from "express"
import morgan from "morgan"
import authRouter from "../routes/auth.route.js"
// import types {Request} from 'express'

const app = express()

app.use(express.json())
app.use(morgan("dev"))
app.use("/api/auth", authRouter)

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

/*
/api/auth/login
*/ 



export default app
