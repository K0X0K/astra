//To run tests from inside the astra folder, use the command: npm run test-server
//Full Commnd: npx jest Documentation/Testing/Server_Testing.test.js --runInBand

const {TextEncoder, TextDecoder} = require('util');

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

const fs = require('fs');
const path = require('path');

//Tell server to use the testing database
process.env.NODE_ENV = 'test';

//Remove previous database so data is reset
const testDatabase = path.resolve(__dirname, './../../server/test_database.db');
if (fs.existsSync(testDatabase)) {
    fs.unlinkSync(testDatabase);
}

//Import Server
const request = require('supertest');
const {app, db} = require('./../../server/server');

describe('Astra OS - Backend Testing', () => {
    test('API responds with Hello', async() => {
        const response = await request(app).get('/api/hello');

        expect(response.status).toBe(200);
        expect(response.body).toEqual({message: 'HELLO'});
    });

    test('Manager - Correct Login', async () => {
        const response = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('token');
        expect(response.body.name).toBe('Manager');
        expect(response.body.role).toBe('manager');
    });

    test('Driver - Correct Login', async () => {
        const response = await request(app).post('/api/login').send({
            username: 'alex',
            password: 'Driver123!'
        });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('token');
        expect(response.body.name).toBe('Alex');
        expect(response.body.role).toBe('driver');
    });

    test('Incorrect Login - Password', async () => {
        const response = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'WrongPassword123!'
        });

        expect(response.status).toBe(401);
        expect(response.body).toEqual({error: 'Invalid login'});
    });

    test('Incorrect Login - Nonexistent username', async () => {
        const response = await request(app).post('/api/login').send({
            username: 'fakeuser',
            password: 'Password123!'
        });

        expect(response.status).toBe(401);
        expect(response.body).toEqual({error: 'Invalid login'});
    });

    test('Cannot access users without logging in', async () => {
        const response = await request(app).get('/api/users');

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Please log in');
    });

    test('Cannot access customers without logging in', async () => {
        const response = await request(app).get('/api/customers');

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Please log in');
    });

    test('Cannot access deliveries without logging in', async () => {
        const response = await request(app).get('/api/stops');

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Please log in');
    });

    test('Manager can view all users', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const ManagerToken = login.body.token;

        const response = await request(app).get('/api/users')
                        .set('Authorization', `Bearer ${ManagerToken}`);
    
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test('Manager can create new users', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const ManagerToken = login.body.token;

        const response = await request(app).post('/api/users')
                        .set('Authorization', `Bearer ${ManagerToken}`)
                        .send({
                            name: 'Test Driver',
                            username: 'testdriver',
                            password: 'Password123!',
                            role: 'driver'
                        });
    
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ok: true});
    });

    test('Driver cannot create new users', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'alex',
            password: 'Driver123!'
        });

        const DriverToken = login.body.token;

        const response = await request(app).post('/api/users')
                        .set('Authorization', `Bearer ${DriverToken}`)
                        .send({
                            name: 'Unauthorized User',
                            username: 'unauthorized',
                            password: 'Password123!',
                            role: 'driver'
                        });
    
        expect(response.status).toBe(403);
    });

    test('Reject Duplicate Usernames', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const ManagerToken = login.body.token;

        const response = await request(app).post('/api/users')
                        .set('Authorization', `Bearer ${ManagerToken}`)
                        .send({
                            name: 'Another Test Driver',
                            username: 'testdriver',
                            password: 'Password123!',
                            role: 'driver'
                        });
    
        expect(response.status).toBe(409);
        expect(response.body.error).toBe('Username already exists');
    });

    test('Manager can view all customers', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const ManagerToken = login.body.token;

        const response = await request(app).get('/api/customers').set('Authorization', `Bearer ${ManagerToken}`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test('Manager can create new customers', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const ManagerToken = login.body.token;

        const response = await request(app).post('/api/customers').set('Authorization', `Bearer ${ManagerToken}`).send({
            name: 'Test Customer',
            address: '123 Testing Street'
        });
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ok: true});
    });

    test('Driver cannot create new customers', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'alex',
            password: 'Driver123!'
        });

        const DriverToken = login.body.token;

        const response = await request(app).post('/api/customers').set('Authorization', `Bearer ${DriverToken}`).send({
            name: 'Unauthorized Customer',
            address: '456 Testing Street'
        });
        expect(response.status).toBe(403);
    });

    test('Reject Duplicate Customers', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const ManagerToken = login.body.token;

        const response = await request(app).post('/api/customers').set('Authorization', `Bearer ${ManagerToken}`).send({
            name: 'Test Customer',
            address: '789 Different Street'
        });
        expect(response.status).toBe(409);
        expect(response.body.error).toBe('Customer already exists');
    });

    test('Manager can view all deliveries', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });
        
        const ManagerToken = login.body.token;

        const response = await request(app).get('/api/stops').set('Authorization', `Bearer ${ManagerToken}`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test('Driver can see assigned deliveries', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'alex',
            password: 'Driver123!'
        });

        const DriverToken = login.body.token;
        
        const response = await request(app).get('/api/stops').set('Authorization', `Bearer ${DriverToken}`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test('Driver cannot see another drivers deliveries', async () => {
        const managerlogin = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });

        const driverlogin = await request(app).post('/api/login').send({
            username: 'alex',
            password: 'Driver123!'
        });

        const DriverToken = driverlogin.body.token;
        const ManagerToken = managerlogin.body.token;

        const customer = db.prepare('INSERT INTO customers (name, address) VALUES (?, ?)').run('Jordan Test Customer', 'Test Address');
        await request(app).post('/api/stops').set('Authorization', `Bearer ${ManagerToken}`).send({
            customer: customer.lastInsertRowid,
            description: 'Jordan delivery',
            date: '2030-01-15',
            driver: 3
        });

        const response = await request(app).get('/api/stops').set('Authorization', `Bearer ${DriverToken}`);
        expect(response.status).toBe(200);
        expect(response.body.every(stop => stop.driver === 2)).toBe(true);
    });

    test('Manager can create a delivery', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });
        
        const ManagerToken = login.body.token;
        const customer = db.prepare('INSERT INTO customers (name, address) VALUES (?, ?)')
                                .run('Create Delivery Customer', 'Test Address');
        
        const response = await request(app).post('/api/stops').set('Authorization', `Bearer ${ManagerToken}`).send({
            customer: customer.lastInsertRowid,
            description: 'Test delivery',
            date: '2030-02-01',
            driver: 2
        });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ok: true});

        const saved = db.prepare('SELECT * FROM orders WHERE customer_id = ?').get(customer.lastInsertRowid);

        expect(saved).toBeDefined();
        expect(saved.order_description).toBe('Test delivery');
    });

    test('Drivers cannot create a delivery', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'alex',
            password: 'Driver123!'
        });
        
        const DriverToken = login.body.token;
        
        const response = await request(app).post('/api/stops').set('Authorization', `Bearer ${DriverToken}`).send({
            customer: 1,
            description: 'Unauthorized delivery',
            date: '2030-02-01',
            driver: 2
        });

        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Managers only');
    });

    test('Cannot create a delivery without logging in', async() => {
        const response = await request(app).post('/api/stops').send({
            customer: 1,
            description: 'Unauthorized delivery',
            date: '2030-02-01',
            driver: 2
        });

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Please log in');
    });

    test('Cannot create a delivery with missing information', async() => {
        const login = await request(app).post('/api/login').send({
            username: 'manager',
            password: 'Manager123!'
        });
        
        const ManagerToken = login.body.token;
        
        const response = await request(app).post('/api/stops').set('Authorization', `Bearer ${ManagerToken}`).send({
            description: 'Incomplete delivery',
            date: '2030-02-01',
            driver: 2
        });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Complete all delivery fields');
    });

});