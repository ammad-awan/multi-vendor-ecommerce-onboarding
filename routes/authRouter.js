import { Router } from "express"
import { signUp, signIn } from "../controllers/authController.js"

const auth = Router()

auth.post("/signUp", signUp)
auth.post("/signIn", signIn)

export default auth