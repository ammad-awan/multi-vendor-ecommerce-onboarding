import express from "express"
import { db } from "./db.js"
import authRouter from "./routes/authRouter.js"
import vendorRouter from "./routes/vendorRouter.js"
import { securityMiddleware, apiLimiter } from "./middlewares/security.js"
import { sanitizeBody } from "./middlewares/sanitize.js"
import { errorHandler } from "./middlewares/errorHandler.js"

const app = express()

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.use(securityMiddleware)
app.use(apiLimiter)
app.use(sanitizeBody)

app.use("/api/auth", authRouter)
app.use("/api/vendor", vendorRouter)

app.use(errorHandler)

db.then(() => {
   app.listen(process.env.PORT, () => console.log(`Server is running on port ${process.env.PORT}`))
})
