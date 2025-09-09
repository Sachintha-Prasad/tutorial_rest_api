import User from "../models/User.js"
import generateToken from "../utils/generateToken.js"
import { createRefreshTokenForUser } from "./tokenController.js"

export const register = async (req, res) => {
    const { username, email, password, role } = req.body
    const existing = await User.findOne({ email })
    if (existing)
        return res.status(409).json({ message: "Email already registered" })

    const user = new User({ username, email, password, role })
    await user.save()
    res.status(201).json({ message: "User created" })
}

export const login = async (req, res) => {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select("+password")
    if (!user) return res.status(400).json({ message: "Invalid credentials" })

    const match = await user.matchPassword(password)
    if (!match) return res.status(400).json({ message: "Invalid credentials" })

    const token = generateToken(user)
    const refreshRecord = await createRefreshTokenForUser(user._id)

    res.json({ token, refreshToken: refreshRecord.token })
}

export const logout = async (req, res) => {
    // client should send refreshToken; revoke it
    // simple controller below:
    const { refreshToken } = req.body
    if (!refreshToken)
        return res.status(400).json({ message: "Missing refreshToken" })
    import("./tokenController.js")
        .then(async ({ revoke }) => {
            await revoke(req, res)
        })
        .catch((err) => res.status(500).json({ message: "Logout failed" }))
}
