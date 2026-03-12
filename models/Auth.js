import { db } from "../db.js";
import validator from "validator";
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
const authCollection = (await db).collection("auth");

const Auth = function (data) {
  this.data = data;
  this.errors = [];
};

Auth.prototype.validate = function () {
  /* ---------- NAME ---------- */
  if (typeof this.data.name !== "string") {
    this.errors.push("Name must be a string");
  } else if (validator.isEmpty(this.data.name.trim())) {
    this.errors.push("Name is required");
  } else if (!validator.isLength(this.data.name.trim(), { min: 3 })) {
    this.errors.push("Name must be at least 3 characters long");
  }

  /* ---------- EMAIL ---------- */
  if (typeof this.data.email !== "string") {
    this.errors.push("Email must be a string");
  } else if (validator.isEmpty(this.data.email.trim())) {
    this.errors.push("Email is required");
  } else if (!validator.isEmail(this.data.email)) {
    this.errors.push("Invalid email format");
  }

  /* ---------- PASSWORD ---------- */
  if (typeof this.data.password !== "string") {
    this.errors.push("Password must be a string");
  } else if (validator.isEmpty(this.data.password)) {
    this.errors.push("Password is required");
  } else if (!validator.isLength(this.data.password, { min: 8 })) {
    this.errors.push("Password must be at least 8 characters long");
  } else if (!/[A-Z]/.test(this.data.password)) {
    this.errors.push("Password must contain at least one uppercase letter");
  } else if (!/[a-z]/.test(this.data.password)) {
    this.errors.push("Password must contain at least one lowercase letter");
  } else if (!/[0-9]/.test(this.data.password)) {
    this.errors.push("Password must contain at least one number");
  }

  /* ---------- ROLE ---------- */

  if (!["user", "vendor"].includes(this.data.role)) {
    this.errors.push("Invalid role");
  }
};

Auth.prototype.cleanUp = async function () {
  const verifyEmail = await authCollection.findOne({ email: this.data.email });
  if (verifyEmail) {
    this.errors.push("Email already exists");
  }

  const hashed = await bcrypt.hash(this.data.password, 12)

  this.data = {
    name: this.data.name.trim(),
    email: this.data.email.trim(),
    role: this.data.role,
    password: hashed,
  };
};


Auth.prototype.signUp = async function () {
  this.validate()
  if (this.errors.length) {
    throw this.errors
  }
  await this.cleanUp()
  if (this.errors.length) {
    throw this.errors
  }
  const response = await authCollection.insertOne(this.data)
  return response.insertedId
}

Auth.prototype.signIn = async function () {
  const findUser = await authCollection.findOne({ email: this.data.email })

  if (!findUser) {
    throw new Error("Invalid Email")
  }

  const verify = await bcrypt.compare(this.data.password, findUser.password)
  if (!verify) {
    throw new Error("Invalid Password")
  }

  const token = jwt.sign({ id: findUser._id, email: findUser.email, role: findUser.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" })

  const userData = {
    email: findUser.email,
    role: findUser.role,
    token: token
  }
  return userData

}

export default Auth;
