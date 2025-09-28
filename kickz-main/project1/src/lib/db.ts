import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "", // ถ้า MySQL มี password ใส่ตรงนี้
  database: "kickz_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
