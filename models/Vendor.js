import pool from "../config/mysql.js"
import validator from "validator"
import { parsePhoneNumberFromString } from "libphonenumber-js"

const Vendor = function (body, reqData) {
  this.body = body
  this.reqData = reqData
}

Vendor.prototype.validateBasicInfo = function () {

  const { shopName, phone, address, city, description } = this.body

  if (!shopName || shopName.trim().length < 3) {
    throw new Error("Shop name must be at least 3 characters")
  }

  if (!phone) {
    throw new Error("Phone number required")
  }

  const phoneCheck = parsePhoneNumberFromString(phone, "PK")
  if (!phoneCheck || !phoneCheck.isValid()) {
    throw new Error("Invalid phone number")
  }

  if (!address || address.trim().length < 5) {
    throw new Error("Address is required")
  }

  if (!city) {
    throw new Error("City is required")
  }

  if (description && description.length > 500) {
    throw new Error("Description too long")
  }
}

Vendor.prototype.validateBankDetails = function () {

  const { accountTitle, accountNumber, bankName, iban } = this.body

  if (!accountTitle || accountTitle.trim().length < 3) {
    throw new Error("Account title required")
  }

  if (!accountNumber) {
    throw new Error("Account number required")
  }

  if (!validator.isNumeric(accountNumber)) {
    throw new Error("Account number must be numeric")
  }

  if (!bankName || bankName.trim().length < 3) {
    throw new Error("Bank name required")
  }

  if (iban && !validator.isIBAN(iban)) {
    throw new Error("Invalid IBAN")
  }
}

Vendor.prototype.validateDocuments = function () {

  const { cnicFront, cnicBack, logo } = this.body

  if (!cnicFront) {
    throw new Error("CNIC front required")
  }

  if (!cnicBack) {
    throw new Error("CNIC back required")
  }

  if (!logo) {
    throw new Error("Logo required")
  }

  const allowedTypes = ["jpg", "jpeg", "png"]

  const checkFile = (file) => {
    const ext = file.split(".").pop().toLowerCase()
    if (!allowedTypes.includes(ext)) {
      throw new Error("Invalid file type")
    }
  }

  checkFile(cnicFront)
  checkFile(cnicBack)
  checkFile(logo)
}

Vendor.prototype.basicInfo = async function () {

  this.validateBasicInfo()

  const [verifyStep] = await pool.execute(
    "SELECT step FROM vendors WHERE id=?",
    [this.reqData]
  )

  if (verifyStep[0]?.step !== 1) {
    throw new Error("Invalid step flow")
  }

  const updateQuery = `
  UPDATE vendors 
  SET shop_name=?, phone=?, address=?, city=?, description=?, status=?, step=? 
  WHERE id=?`

  const [rows] = await pool.execute(updateQuery, [
    this.body.shopName.trim(),
    this.body.phone,
    this.body.address.trim(),
    this.body.city.trim(),
    this.body.description || null,
    "incomplete",
    2,
    this.reqData
  ])

  if (rows.affectedRows === 0) {
    throw new Error("Basic info submission failed")
  }

  return { status: "incomplete", step: 2 }
}

Vendor.prototype.vendorId = async function () {

  const [rows] = await pool.execute(
    "SELECT id FROM vendors WHERE mongo_id=?",
    [this.reqData]
  )

  if (rows.length === 0) return null

  return rows[0].id
}

Vendor.prototype.bankDetails = async function () {

  this.validateBankDetails()

  const connection = await pool.getConnection()

  try {

    await connection.beginTransaction()

    const [verifyStep] = await connection.execute(
      "SELECT step FROM vendors WHERE id=?",
      [this.reqData]
    )

    if (verifyStep[0]?.step !== 2) {
      throw new Error("Invalid step flow")
    }

    const bankQuery = `
    INSERT INTO vendor_bank 
    (vendor_id, account_title, account_number, bank_name, iban) 
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    account_title = VALUES(account_title),
    account_number = VALUES(account_number),
    bank_name = VALUES(bank_name),
    iban = VALUES(iban)`

    await connection.execute(bankQuery, [
      this.reqData,
      this.body.accountTitle.trim(),
      this.body.accountNumber,
      this.body.bankName.trim(),
      this.body.iban || null
    ])

    const [rows] = await connection.execute(
      "UPDATE vendors SET step=? WHERE id=?",
      [3, this.reqData]
    )

    if (rows.affectedRows === 0) {
      throw new Error("Bank step update failed")
    }

    await connection.commit()

    return { step: 3 }

  } catch (error) {

    await connection.rollback()
    throw error

  } finally {

    connection.release()

  }
}

Vendor.prototype.docDetails = async function () {

  this.validateDocuments()

  const connection = await pool.getConnection()

  try {

    await connection.beginTransaction()

    const [verifyStep] = await connection.execute(
      "SELECT step FROM vendors WHERE id=?",
      [this.reqData]
    )

    if (verifyStep[0]?.step !== 3) {
      throw new Error("Invalid step flow")
    }

    const insertQuery = `
    INSERT INTO vendor_documents 
    (vendor_id, cnic_front, cnic_back, logo)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    cnic_front = VALUES(cnic_front),
    cnic_back = VALUES(cnic_back),
    logo = VALUES(logo)`

    await connection.execute(insertQuery, [
      this.reqData,
      this.body.cnicFront,
      this.body.cnicBack,
      this.body.logo
    ])

    const [rows] = await connection.execute(
      "UPDATE vendors SET status=?, step=? WHERE id=?",
      ["pending", 4, this.reqData]
    )

    if (rows.affectedRows === 0) {
      throw new Error("Status update failed")
    }

    await connection.commit()

    return { status: "pending", step: 4 }

  } catch (error) {

    await connection.rollback()
    throw error

  } finally {

    connection.release()

  }
}

Vendor.prototype.profile = async function () {

  if (!validator.isEmail(this.reqData.email)) {
    throw new Error("Invalid email")
  }

  const [rows] = await pool.execute(
    "SELECT id, status, step FROM vendors WHERE mongo_id=?",
    [this.reqData.id]
  )

  if (rows[0]?.id) {

    return {
      id: rows[0].id,
      status: rows[0].status,
      step: rows[0].step
    }

  } else {

    const [insert] = await pool.execute(
      "INSERT INTO vendors (mongo_id,email,status,step) VALUES (?,?,?,?)",
      [this.reqData.id, this.reqData.email, "incomplete", 1]
    )

    if (insert.affectedRows === 0) {
      throw new Error("Profile not created")
    }

    return {
      id: insert.insertId,
      status: "incomplete",
      step: 1
    }
  }
}

export default Vendor