// ! step 1: import packages
const express = require("express");
const mysql = require("mysql2/promise");

// ! step 2: initialize express
const app = express();
// ! step 3: database configuration
const myDbConnection = mysql.createPool({
  host: "localhost",
  user: "augUser",
  password: "augUserPassword",
  database: "augDatabase",
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
});

//! step 5: going and crating the database and user
// ! step 6: test route
app.get("/test", (req, res) => {
  res.send("backend is working!");
});

//! step 4 : sever and db connection setup
async function startServer() {
  try {
    const connection = await myDbConnection.getConnection();
    console.log("Database connected successfully!");
    connection.release();
    const PORT = 4700;
    app.listen(PORT, () => {
      console.log(`server is listening on port ${PORT}`);
    });
  } catch (error) {
    console.log(error);
  }
}

startServer();
