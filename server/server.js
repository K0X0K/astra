// import express from 'express'
const express = require("express")
const dbloader = require("better-sqlite3")
const path = require("path")
const fs = require("fs")
//basic app stuff HERE
const app = express()
const port = 3000;

app.use(express.json())

// KEEP THIS HERE FOR NOW
  // JUST PLACEHOLDER
// app.get('/', (req, res) => {
//   res.send('Hello World!');
// });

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

//FROM HERE WE DO API STUFF
  // /api is convention thats why its there
    //  /NAME is also convetion and is like a function name or more like an address
    //this is just my understanding

// req is request
// res is responce

// test to make sure db is linked
app.get('/api/hello', (req, res) => {
  console.log("HELLO")
  res.json({ message: "HELLO" })
})
// test function call with this 
//  fetch('/api/hello').then(r => r.json()).then(console.log)

app.get('/api/all', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders').all();
  res.json(orders);
})

// app.post('/api/submit', (req, res) => {
//   const { order_id } = req.body;
//   try{
//     db.prepare('INSERT INTO orders (order_id) VALUES(?)').run(order_id);
//     console.log(order_id);
//     res.json({order_id, message: 'added'});
//   }
//   catch (err){
//     res.status(404).json({error: "order already exists"})
//   }

//   // res.json();
// })

app.post('/api/submit', (req, res) => {
  const { customer, order_description, delivery_date, driver } = req.body;
  try {
    db.prepare('INSERT INTO orders (customer, order_description, delivery_date, driver) VALUES (?, ?, ?, ?)').run(customer, order_description, delivery_date, driver);
    console.log("ORDER ADDED")
    res.json({ customer, order_description, delivery_date, driver, message: 'added' });
  } catch (err) {
    res.status(409).json({ error: 'order already exists' });
  }
});

app.post('/api/driver', (req, res) => {
  const { driver } = req.body;
  const orders = db.prepare('SELECT * FROM orders WHERE driver = ?').all(driver);
  res.json(orders);
});
