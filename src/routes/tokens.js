import express from "express"
import { refresh, revoke } from "../controllers/tokenController.js"

const router = express.Router()

/**
 * @swagger
 * tags:
 *   name: Tokens
 *   description: JWT token management endpoints
 */

/**
 * @swagger
 * /api/tokens/refresh:
 *   post:
 *     summary: Refresh JWT token
 *     tags: [Tokens]
 *     requestBody:
 *       description: Refresh token data
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "your-refresh-token"
 *     responses:
 *       200:
 *         description: Returns new access token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       400:
 *         description: Invalid or expired refresh token
 */
router.post("/refresh", refresh)

/**
 * @swagger
 * /api/tokens/revoke:
 *   post:
 *     summary: Revoke a JWT token
 *     tags: [Tokens]
 *     requestBody:
 *       description: Token to revoke
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example: "token-to-revoke"
 *     responses:
 *       200:
 *         description: Token revoked successfully
 *       400:
 *         description: Invalid token
 */
router.post("/revoke", revoke)

export default router
