// import express from 'express'
const express = require("express")
const dbloader = require("better-sqlite3")
const path = require("path")
const fs = require("fs")
// const express = require("express");
const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});