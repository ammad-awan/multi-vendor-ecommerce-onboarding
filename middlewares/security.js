import helmet from "helmet"
import xss from "xss-clean"
import rateLimit from "express-rate-limit"

export const securityMiddleware = [
  helmet(),
  xss()
]

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP"
})