
const express = require("express")
const dbloader = require("better-sqlite3")
const path = require("path")
const fs = require("fs")
const crypto = require("crypto")
//basic app stuff HERE
const app = express()
const port = 3000;

// limit is bigger now
app.use(express.json({ limit: '10mb' }))

const schema = fs.readFileSync(
    path.resolve(__dirname, "./schema.sql"),
    "utf8" //like better ascii and is backwards compatible
)

//initialize db
const dbPath = process.env.NODE_ENV === 'test'
    ? "./test_database.db"
    : "./database.db";

const db = dbloader( 
    path.resolve(__dirname, dbPath)
)

//execute schema
db.exec(schema)

console.log("Database setup!")

// turns a password into a hash so we dont save the real password
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex')
}

//add some test users if the db is empty. the manager can add more from the dashboard
const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n
if (count == 0) {
  db.prepare('INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)').run('Manager', 'manager', hashPassword('Manager123!'), 'manager')
  db.prepare('INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)').run('Alex', 'alex', hashPassword('Driver123!'), 'driver')
  db.prepare('INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)').run('Jordan', 'jordan', hashPassword('Driver123!'), 'driver')
  console.log("added test users")
}

//FROM HERE WE DO API STUFF
// req is request
// res is responce

// test to make sure db is linked
app.get('/api/hello', (req, res) => {
  res.json({ message: "HELLO" })
})


const getOrders = `
  SELECT orders.order_id AS id, orders.customer_id AS customer, customers.name AS customerName, customers.address,
    orders.order_description AS description, orders.delivery_date AS date, orders.driver_id AS driver,
    users.name AS driverName, orders.stop_number AS stop, orders.token, orders.status, orders.reason,
    orders.signature, orders.lat, orders.lng, orders.completed_at AS completed
  FROM orders
  JOIN customers ON customers.customer_id = orders.customer_id
  JOIN users ON users.user_id = orders.driver_id`


function addOrder(customer_id, description, date, driver_id, stop) {
  if (!stop) {

    const last = db.prepare('SELECT MAX(stop_number) AS n FROM orders WHERE driver_id = ? AND delivery_date = ?').get(driver_id, date)
    stop = (last.n || 0) + 1
  }
  db.prepare('INSERT INTO orders (customer_id, order_description, delivery_date, driver_id, stop_number, token) VALUES (?, ?, ?, ?, ?, ?)')
    .run(customer_id, description, date, driver_id, stop, crypto.randomUUID())
}



app.get('/api/all', (req, res) => {
  const orders = db.prepare(getOrders).all();
  res.json(orders);
})

app.post('/api/submit', (req, res) => {
  const { customer, order_description, delivery_date, driver } = req.body;
  const d = db.prepare('SELECT * FROM users WHERE name = ? OR username = ?').get(driver, driver)
  if (!d) {
    return res.status(400).json({ error: 'driver not found' })
  }
  // add the store if its not there yet
  let c = db.prepare('SELECT * FROM customers WHERE name = ?').get(customer)
  if (!c) {
    db.prepare('INSERT INTO customers (name, address) VALUES (?, ?)').run(customer, '')
    c = db.prepare('SELECT * FROM customers WHERE name = ?').get(customer)
  }
  addOrder(c.customer_id, order_description, delivery_date, d.user_id)
  console.log("ORDER ADDED")
  res.json({ message: 'added' });
});

// display by driver
app.post('/api/driver', (req, res) => {
  const { driver } = req.body;
  const orders = db.prepare(getOrders + ' WHERE users.name = ? OR users.username = ? ORDER BY orders.stop_number').all(driver, driver);
  // dbtest.html uses these names
  for (const o of orders) {
    o.customer = o.customerName
    o.order_description = o.description
    o.delivery_date = o.date
  }
  res.json(orders);
});

// LOGIN STUFF
// when you log in you get a token and the page sends it back every time
// logins are only saved while the server is running
const logins = {}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user || user.password_hash != hashPassword(password || '')) {
    return res.status(401).json({ error: 'Invalid login' })
  }
  const token = crypto.randomUUID()
  logins[token] = { id: user.user_id, name: user.name, role: user.role }
  res.json({ token, id: user.user_id, name: user.name, role: user.role })
})

// finds who is logged in from the Authorization header
function getUser(req) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  return logins[token]
}

// USERS

app.get('/api/users', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  const users = db.prepare('SELECT user_id AS id, name, username, role FROM users').all()
  res.json(users)
})

app.post('/api/users', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  if (user.role != 'manager') return res.status(403).json({ error: 'Managers only' })
  const { name, username, password, role } = req.body
  try {
    db.prepare('INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)').run(name, username, hashPassword(password), role)
    res.json({ ok: true })
  } catch (err) {
    res.status(409).json({ error: 'Username already exists' })
  }
})

// CUSTOMERS

app.get('/api/customers', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  res.json(db.prepare('SELECT customer_id AS id, name, address FROM customers').all())
})

app.post('/api/customers', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  if (user.role != 'manager') return res.status(403).json({ error: 'Managers only' })
  const { name, address } = req.body
  try {
    db.prepare('INSERT INTO customers (name, address) VALUES (?, ?)').run(name, address)
    res.json({ ok: true })
  } catch (err) {
    res.status(409).json({ error: 'Customer already exists' })
  }
})

// STOPS (the orders on the dashboard)

app.get('/api/stops', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  // sorted by stop so the manifest is in order
  if (user.role == 'manager') {
    res.json(db.prepare(getOrders + ' ORDER BY orders.delivery_date, orders.driver_id, orders.stop_number').all())
  } else {
    // drivers only see their own
    res.json(db.prepare(getOrders + ' WHERE orders.driver_id = ? ORDER BY orders.delivery_date, orders.stop_number').all(user.id))
  }
})

app.post('/api/stops', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  if (user.role != 'manager') return res.status(403).json({ error: 'Managers only' })
  const { customer, description, date, driver, stop } = req.body
  if (!customer || !description || !date || !driver) {
    return res.status(400).json({ error: 'Complete all delivery fields' })
  }
  addOrder(customer, description, date, driver, stop)
  res.json({ ok: true })
})

// driver saves Delivered, Partial or Missed
app.post('/api/stops/:id/status', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  const { status, token, photo, signature, reason, lat, lng } = req.body
  const order = db.prepare('SELECT * FROM orders WHERE order_id = ? AND driver_id = ?').get(req.params.id, user.id)
  if (!order) return res.status(404).json({ error: 'Stop not found' })
  // delivered needs the right QR token plus a photo and signature
  if (status == 'Delivered' && (token != order.token || !photo || !signature)) {
    return res.status(400).json({ error: 'Correct token, photo and signature required' })
  }
  if (status != 'Delivered' && !reason) {
    return res.status(400).json({ error: 'Reason required' })
  }
  db.prepare('UPDATE orders SET status = ?, reason = ?, photo = ?, signature = ?, lat = ?, lng = ?, completed_at = ? WHERE order_id = ?')
    .run(status, reason || null, photo || null, signature || null, lat || null, lng || null, new Date().toISOString(), order.order_id)
  res.json({ ok: true })
})

// photo is big so its only sent when the manager clicks View proof
app.get('/api/stops/:id/photo', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  const order = db.prepare('SELECT photo FROM orders WHERE order_id = ?').get(req.params.id)
  res.json({ photo: order ? order.photo : null })
})

// RETURNS (not really needed for the demo but the dashboard asks for them)

app.get('/api/returns', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  const returns = db.prepare(`SELECT returns.return_id AS id, returns.order_id AS stop, customers.name AS customerName, orders.delivery_date AS date,
      returns.item, returns.quantity, returns.reason, returns.status
    FROM returns
    JOIN orders ON orders.order_id = returns.order_id
    JOIN customers ON customers.customer_id = orders.customer_id`).all()
  res.json(returns)
})

app.post('/api/returns', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  const { stop, item, quantity, reason } = req.body

  const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(stop);

  if (!['Delivered', 'Partial'].includes(order.status)){
    return reason.status(400).json({error: "Returns can only be submitted for delivered orders"})
  }

  db.prepare('INSERT INTO returns (order_id, item, quantity, reason) VALUES (?, ?, ?, ?)').run(stop, item, quantity, reason)
  res.json({ ok: true })
})

app.patch('/api/returns/:id', (req, res) => {
  const user = getUser(req)
  if (!user) return res.status(401).json({ error: 'Please log in' })
  if (user.role != 'manager') return res.status(403).json({ error: 'Managers only' })
  db.prepare('UPDATE returns SET status = ? WHERE return_id = ?').run(req.body.status, req.params.id)
  res.json({ ok: true })
})

//Only start the server when running the application normally
if (require.main === module){
  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
  });
}

//Allow automated test to access the application and Database
module.exports = {app, db};