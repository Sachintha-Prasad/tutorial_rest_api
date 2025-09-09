import request from "supertest"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"
import app from "../src/app.js"
import User from "../src/models/User.js"
import Post from "../src/models/Post.js"

let mongoServer
let token
let userId

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create()
    await mongoose.connect(mongoServer.getUri(), {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })

    // create user and login
    await request(app).post("/api/auth/register").send({
        username: "alice",
        email: "alice@example.com",
        password: "pass1234"
    })

    const loginRes = await request(app).post("/api/auth/login").send({
        email: "alice@example.com",
        password: "pass1234"
    })

    token = loginRes.body.token
    const user = await User.findOne({ email: "alice@example.com" })
    userId = user._id.toString()
})

afterAll(async () => {
    await mongoose.disconnect()
    await mongoServer.stop()
})

afterEach(async () => {
    await Post.deleteMany({})
})

describe("Posts flow", () => {
    let postId

    it("creates a post", async () => {
        const res = await request(app)
            .post("/api/posts")
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "First", content: "Hello world" })

        expect(res.statusCode).toBe(201)
        expect(res.body.title).toBe("First")
        postId = res.body._id
    })

    it("updates a post (owner only)", async () => {
        // create
        const createRes = await request(app)
            .post("/api/posts")
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "Old", content: "Old content" })

        const id = createRes.body._id

        const updateRes = await request(app)
            .put(`/api/posts/${id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "New" })

        expect(updateRes.statusCode).toBe(200)
        expect(updateRes.body.title).toBe("New")
    })

    it("deletes a post (soft delete)", async () => {
        const createRes = await request(app)
            .post("/api/posts")
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "ToDelete", content: "bye" })

        const id = createRes.body._id

        const delRes = await request(app)
            .delete(`/api/posts/${id}`)
            .set("Authorization", `Bearer ${token}`)

        expect(delRes.statusCode).toBe(204)

        // check soft delete
        const found = await Post.findById(id)
        expect(found.deleted).toBe(true)
    })

    it("lists posts with pagination", async () => {
        // create 7 posts
        for (let i = 1; i <= 7; i++) {
            await request(app)
                .post("/api/posts")
                .set("Authorization", `Bearer ${token}`)
                .send({ title: `T${i}`, content: `C${i}` })
        }

        const res = await request(app).get(
            "/api/posts?page=1&limit=5&sort=createdAt"
        )

        expect(res.statusCode).toBe(200)
        expect(res.body.meta.total).toBe(7)
        expect(res.body.data.length).toBe(5)
    })
})
