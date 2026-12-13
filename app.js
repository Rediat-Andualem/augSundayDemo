// ! step 1: import packages
const express = require("express");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const cors = require("cors");
dotenv.config();

// ! step 2: initialize express
const app = express();

// ! step 9 : middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

// ! step 3: database configuration
const myDbConnection = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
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

// ! step 10: get inserted data
app.get("/getAllUsers", async (req, res) => {
  try {
    let getAllUsersQuery = `
      SELECT * FROM userInfo
    `;

    // ^ for ASC or DSC
    // * SELECT * from userInfo ORDER BY user_id ASC
    // * SELECT * from userInfo ORDER BY user_id DEC

    const [result] = await myDbConnection.query(getAllUsersQuery);
    res.send(result);
  } catch (error) {
    console.log(error);
  }
});

// ! Step 11: update data
app.patch("/user/:user_id", async (req, res) => {
  try {
    const { user_id } = req.params;
    const { user_group } = req.body;

    let updateQuery = `
      UPDATE userInfo
      SET user_group = ?
      WHERE user_id = ?
    `;

    const [result] = await myDbConnection.query(updateQuery, [
      user_group,
      user_id,
    ]);
    console.log(result);
    if (result.affectedRows === 0) {
      res.send("user not found!");
    }
    {
      res.send(`your  group is  updated successfully!`);
    }
  } catch (error) {
    console.log(error);
  }
});

// ! step 12 : to update the whole thing (updating the whole thing)
app.put("/user/:user_id", async (req, res) => {
  try {
    const { user_id } = req.params;

    const { firstName, lastName, email, batch, group, course } = req.body;

    let updateQuery = `
      UPDATE userInfo
      SET
        user_first_name = ?,
        user_last_name = ?,
        user_email = ?,
        user_batch = ?,
        user_group = ?,
        user_course = ?
      WHERE user_id = ?
    `;

    const [result] = await myDbConnection.query(updateQuery, [
      firstName,
      lastName,
      email,
      batch,
      group,
      course,
      user_id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).send("User not found");
    }

    res.send("User updated successfully");
  } catch (err) {
    console.log(err);
    res.status(500).send("Error updating user");
  }
});

app.delete("/user/:user_id", async (req, res) => {
  try {
    const { user_id } = req.params;
    let deleteQuery = `
      DELETE FROM userInfo
      WHERE user_id = ?
    `;

    const [result] = await myDbConnection.query(deleteQuery, [user_id]);
    res.send("user deleted successfully");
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
