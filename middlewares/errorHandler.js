export const errorHandler = (err, req, res, next) => {

  console.error(err)

  const statusCode = err.status || 400

  res.status(statusCode).json({
    success: false,
    message: err.message || "Server Error"
  })
}