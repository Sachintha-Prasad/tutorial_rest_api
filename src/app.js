import express from "express"
import helmet from "helmet"
import cors from "cors"
import morgan from "morgan"
import rateLimit from "express-rate-limit"
import "express-async-errors"

import authRoutes from "./routes/auth.js"
import postsRoutes from "./routes/posts.js"
import tokenRoutes from "./routes/tokens.js"
import errorHandler from "./middlewares/errorHandler.js"

import swaggerJSDoc from "swagger-jsdoc"
import swaggerUi from "swagger-ui-express"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Swagger setup
const swaggerSpec = swaggerJSDoc({
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Tutorial REST API",
            version: "1.0.0",
            description: "API docs"
        },
        servers: [{ url: "http://localhost:8000" }]
    },
    apis: [
        path.join(__dirname, "routes/*.js"),
        path.join(__dirname, "models/*.js")
    ]
})

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Middlewares
app.use(helmet())
app.use(cors())
app.use(express.json())
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"))

const limiter = rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100
})
app.use(limiter)

// API routes
app.use("/api/auth", authRoutes)
app.use("/api/posts", postsRoutes)
app.use("/api/tokens", tokenRoutes)

// Health check
app.get("/health", (req, res) => res.json({ ok: true }))

// 404
app.use((req, res) => res.status(404).json({ message: "Not Found" }))

// Centralized error handler
app.use(errorHandler)

export default app
