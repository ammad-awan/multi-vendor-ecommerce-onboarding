export default function authRole(...roles) {
    return (req, res, next) => {
        const role = roles.includes(req.user.role)
        if (!role) {
            return res.json({ message: "Invalid role" })
        }
        next()
    }
}