import logger from "../utils/logger.js"

export default (err, req, res, next) => {
    logger.error(err.stack || err.message || err)
    const statusCode = err.status || 500
    res.status(statusCode).json({
        message: err.message || "Server Error",
        ...(process.env.NODE_ENV !== "production" && { stack: err.stack })
    })
}
