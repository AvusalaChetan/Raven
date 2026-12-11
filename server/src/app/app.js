import express from "express"
import morgan from "morgan"

const app = express()

app.use(express.json())
app.use(morgan("dev"))

app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" })
})

/*
/api/auth/login
*/ 



export default app
