import request from "supertest"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"
import app from "../src/app.js"
import User from "../src/models/User.js"

let mongoServer

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create()
    await mongoose.connect(mongoServer.getUri(), {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
})

afterAll(async () => {
    await mongoose.disconnect()
    await mongoServer.stop()
})

afterEach(async () => {
    await User.deleteMany({})
})

describe("Auth: register & login", () => {
    it("registers a user", async () => {
        const res = await request(app).post("/api/auth/register").send({
            username: "john",
            email: "john@example.com",
            password: "password123"
        })
        expect(res.statusCode).toBe(201)
        expect(res.body.message).toBe("User created")
    })

    it("logs in and returns access + refresh tokens", async () => {
        // create user
        await request(app).post("/api/auth/register").send({
            username: "john",
            email: "john@example.com",
            password: "password123"
        })

        const res = await request(app).post("/api/auth/login").send({
            email: "john@example.com",
            password: "password123"
        })

        expect(res.statusCode).toBe(200)
        expect(res.body.token).toBeDefined()
        expect(res.body.refreshToken).toBeDefined()
    })
})
