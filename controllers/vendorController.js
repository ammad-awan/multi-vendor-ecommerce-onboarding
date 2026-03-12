import Vendor from "../models/Vendor.js"

export const vendorBasics = async function (req, res) {
    try {
        const vendor = new Vendor(req.body, req.id)
        const response = await vendor.basicInfo()
        res.json({
            status: true,
            message: "Basics information submitted successfully",
            response,
        })
    } catch (e) {
        res.json({
            status: false,
            error: e.message
        })
    }
}

export const vendorId = async function (req, res, next) {
    try {
        const vendor = new Vendor(null, req.user.id)
        const id = await vendor.vendorId()
        if (!id) {
            return res.json({ message: "Vendor not exists" })
        }
        req.id = id
        next()
    } catch (e) {
        res.json({
            error: e.message
        })
    }
}

export const vendorBank = async function (req, res) {
    try {
        const vendor = new Vendor(req.body, req.id)
        const step = await vendor.bankDetails()
        res.json({
            status: true,
            message: "Bank details submitted successfully",
            step,
        })
    } catch (e) {
        res.json({
            status: false,
            error: e.message
        })
    }
}

export const vendorDocuments = async function (req, res) {
    try {
        const vendor = new Vendor(req.body, req.id)
        const response = await vendor.docDetails()
        res.json({
            status: true,
            message: "Documents details submitted successfully",
            response
        })
    } catch (e) {
        res.json({
            status: false,
            error: e.message
        })
    }
}

export const vendorProfile = async function (req, res) {
    try {
        const vendor = new Vendor(null, req.user)
        const response = await vendor.profile()
        res.json({
            status: true,
            message: "Vendor Profile",
            response
        })
    } catch (e) {
        res.json({
            status: false,
            error: e
        })
    }
}