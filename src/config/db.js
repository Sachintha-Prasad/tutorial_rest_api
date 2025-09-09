import mongoose from "mongoose"
import logger from "../utils/logger.js"

const connectDB = async () => {
    const uri = process.env.MONGO_URI
    if (!uri) throw new Error("MONGO_URI not set in .env")
    const conn = await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
    logger.info(`MongoDB connected: ${conn.connection.host}`)
}

export default connectDB
