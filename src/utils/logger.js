import winston from "winston"

const { combine, timestamp, printf, colorize } = winston.format
const fmt = printf(
    ({ level, message, timestamp }) => `${timestamp} ${level}: ${message}`
)

const logger = winston.createLogger({
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
    format: combine(timestamp(), fmt),
    transports: [
        new winston.transports.Console({
            format: combine(colorize(), timestamp(), fmt)
        }),
        new winston.transports.File({
            filename: "logs/error.log",
            level: "error"
        }),
        new winston.transports.File({ filename: "logs/combined.log" })
    ]
})

export default logger
