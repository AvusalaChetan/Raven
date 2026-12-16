import mongoose from "mongoose"
import config from "./config.js"

const connectDB = async () => {

    try {
        await mongoose.connect(config.MONGO_URI)
        console.log("MongoDB connected successfully!")

    } catch (error) {
        console.error(
            "Failed to connect to MongoDB: ",
            error instanceof Error ? error.message : error
        )
        throw error
    }
}

export default connectDB
