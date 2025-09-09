import jwt from "jsonwebtoken"
import User from "../models/User.js"

export default async function auth(req, res, next) {
    const header = (req.headers.authorization || "").split(" ")
    if (header.length !== 2 || header[0] !== "Bearer") {
        return res.status(401).json({ message: "No token provided" })
    }
    const token = header[1]
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.id).select("-password")
        if (!user) return res.status(401).json({ message: "User not found" })
        req.user = user
        next()
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired token" })
    }
}
