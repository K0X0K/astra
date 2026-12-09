-- WILL BE UPDATED JUST FOR TESTING
DROP TABLE IF EXISTS orders;
CREATE TABLE orders
(
    order_id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT,
    order_description TEXT,
    delivery_date TEXT NOT NULL,
    driver TEXT NOT NULL
);