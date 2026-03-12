import jwt from "jsonwebtoken"

export default function authMiddleware(req, res, next) {
    try {
        const token = req.headers.authorization?.split(" ")[1]
        if (!token) {
            return res.json({ message: "Token not found" })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (error) {
        res.json({
            error: error
        })
    }
}