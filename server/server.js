// import express from 'express'
const express = require("express")
const dbloader = require("better-sqlite3")
const path = require("path")
const fs = require("fs")
//basic app stuff HERE
const app = express()
const port = 3000;

// KEEP THIS HERE FOR NOW
  // JUST PLACEHOLDER
app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

// START OF STUFF HERE

//load schema file this only needs to happen once
const schema = fs.readFileSync(
    path.resolve(__dirname, "./schema.sql"),
    "utf8" //like better ascii and is backwards compatible
)

//initialize db
const db = dbloader( //can use this for stuff
    path.resolve(__dirname, "./database.db")
)

//execute schema
db.exec(schema)

console.log("Database setup!")

console.log(__dirname)

// test to make sure db is linked
app.get('/api/hello', (req, res) => {
  console.log("HELLO")
  res.json({ message: "HELLO" })
})   