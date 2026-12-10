-- -- WILL BE UPDATED JUST FOR TESTING
-- DROP TABLE IF EXISTS orders;
-- CREATE TABLE orders
-- (
--     order_id INTEGER PRIMARY KEY, --AUTOINCREMENT, --AUTOINCREMNET MIGHT NOT BE NEEDED
--     customer TEXT,
--     order_description TEXT,
--     delivery_date TEXT NOT NULL,
--     driver TEXT NOT NULL
-- );

-- i used this 


-- Everyone who can log in. role is either 'manager' or 'driver'.
CREATE TABLE IF NOT EXISTS users
(
    user_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('manager', 'driver'))
);

CREATE TABLE IF NOT EXISTS customers
(
    customer_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    address TEXT
);


CREATE TABLE IF NOT EXISTS orders
(
    order_id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
    order_description TEXT,
    delivery_date TEXT NOT NULL,  -- YYYY-MM-DD
    driver_id INTEGER NOT NULL REFERENCES users(user_id),
    stop_number INTEGER,         
    token TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'Pending',
    reason TEXT,                  -- needed for Partial and Missed
    signature TEXT,               -- typed name of who signed
    photo TEXT,                   -- the delivery photo saved as text
    lat REAL,
    lng REAL,
    completed_at TEXT
);

-- Items a driver picks up from a store. The manager approves or rejects them.
CREATE TABLE IF NOT EXISTS returns
(
    return_id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(order_id),
    item TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending'
);
