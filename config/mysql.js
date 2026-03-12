import mysql from "mysql2/promise"

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    database: "new_ecommerce",
    password: "",
    waitForConnections: true,
    connectionLimit: 10
})

export default pool