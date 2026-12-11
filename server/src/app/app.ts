import express from "express"
import morgan from "morgan"
import types {Request} from 'express'

const app = express()

app.use(express.json())
app.use(morgan("dev"))

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

/*
/api/auth/login
*/ 



export default app
