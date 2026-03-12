import Auth from "../models/Auth.js";

export const signUp = async function (req, res) {
  try {
    const auth = new Auth(req.body);
    const insertedId = await auth.signUp();
    res.json({
      status: true,
      message: "Account created successfully!",
      insertedId,
    });
  } catch (e) {
    res.json({
      status: false,
      error: e,
    });
  }
};

export const signIn = async function (req, res) {
  try {
    const auth = new Auth(req.body)
    const data = await auth.signIn()
    res.json({
      status: true,
      message: "Logged In successfully!",
      data
    })
  } catch (e) {
    res.json({
      status: false,
      error: e.message
    })
  }
}
