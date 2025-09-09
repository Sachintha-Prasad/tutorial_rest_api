import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"

let mongoServer

export default async function globalSetup() {
    mongoServer = await MongoMemoryServer.create()
    process.env.MONGO_URI = mongoServer.getUri()
    // connect mongoose
    await mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
    // Save server instance for teardown accessible via global
    global.__MONGOSERVER__ = mongoServer
}

export async function globalTeardown() {
    await mongoose.disconnect()
    if (global.__MONGOSERVER__) await global.__MONGOSERVER__.stop()
}
