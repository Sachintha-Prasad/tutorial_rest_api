import RefreshToken from "../models/refreshToken.js"
import generateRefreshToken from "../utils/generateRefreshToken.js"
import User from "../models/User.js"

export const createRefreshTokenForUser = async (userId) => {
    // create refresh token with expiry (7 days)
    const token = generateRefreshToken()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    const record = await RefreshToken.create({ token, user: userId, expiresAt })
    return record
}

export const refresh = async (req, res) => {
    const { refreshToken } = req.body
    if (!refreshToken)
        return res.status(400).json({ message: "Missing refreshToken" })

    const record = await RefreshToken.findOne({
        token: refreshToken,
        revoked: false
    })
    if (!record || record.expiresAt < new Date()) {
        return res
            .status(401)
            .json({ message: "Invalid or expired refresh token" })
    }

    const user = await User.findById(record.user)
    if (!user) return res.status(401).json({ message: "User not found" })

    // Issue new access token
    import("../utils/generateToken.js")
        .then(({ default: generateToken }) => {
            const accessToken = generateToken(user)
            res.json({ token: accessToken })
        })
        .catch((err) => {
            res.status(500).json({ message: "Token generation failed" })
        })
}

export const revoke = async (req, res) => {
    const { refreshToken } = req.body
    if (!refreshToken)
        return res.status(400).json({ message: "Missing refreshToken" })

    const record = await RefreshToken.findOne({ token: refreshToken })
    if (!record) return res.status(200).json({ message: "Already removed" })

    record.revoked = true
    await record.save()
    res.json({ message: "Revoked" })
}
