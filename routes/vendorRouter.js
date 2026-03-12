import { Router } from "express"
import authMiddleware from "../middlewares/authMiddleware.js"
import authRole from "../middlewares/authRole.js"
import { vendorBasics, vendorBank, vendorDocuments, vendorId, vendorProfile } from "../controllers/vendorController.js"

const vendor = Router()

vendor.post("/basics", authMiddleware, authRole("vendor"), vendorId, vendorBasics)
vendor.post("/bank", authMiddleware, authRole("vendor"), vendorId, vendorBank)
vendor.post("/documents", authMiddleware, authRole("vendor"), vendorId, vendorDocuments)

vendor.get("/profile", authMiddleware, authRole("vendor"), vendorProfile)

export default vendor