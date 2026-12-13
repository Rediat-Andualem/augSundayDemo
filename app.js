// ! step 1: import packages
const express = require("express");
const mysql = require("mysql2/promise");

// ! step 2: initialize express
const app = express();

// ! step 9 : middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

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

// ! step 7 : create table
app.get("/createTable", async (req, res) => {
  try {
    let createTableQuery = `CREATE TABLE IF NOT EXISTS userInfo(
      user_id int auto_increment,
      user_first_name varchar(255) null,
      user_last_name varchar(255) null,
      user_email varchar(255) not null,
      user_batch varchar(255) not null,
      user_group varchar(255) not null,
      user_course varchar(255) not null,
      PRIMARY KEY(user_id)
    )`;

    let [result] = await myDbConnection.query(createTableQuery);
    console.log(result);
    res.send("Table created successfully!");
  } catch (error) {
    console.log(error);
  }
});

// ! step 8 : insert data
app.post("/createUser", async (req, res) => {
  try {
    console.log(req.body);
    const { firstName, lastName, email, batch, group, course } = req.body;
    let insertQuery = `
      INSERT INTO userInfo(
        user_first_name,
        user_last_name,
        user_email,
        user_batch,
        user_group,
        user_course
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await myDbConnection.query(insertQuery, [
      firstName,
      lastName,
      email,
      batch,
      group,
      course,
    ]);

    console.log(result);
    res.send("user inserted successfully!");
  } catch (error) {
    console.log(error);
  }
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
