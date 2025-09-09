import "dotenv/config.js"
import connectDB from "./config/db.js"
import app from "./app.js"
import logger from "./utils/logger.js"

const PORT = process.env.PORT || 8000

async function start() {
    await connectDB()
    app.listen(PORT, () => {
        logger.info(`Server running in ${process.env.NODE_ENV} on port ${PORT}`)
    })
}

start().catch((err) => {
    logger.error("Failed to start app", err)
    process.exit(1)
})
