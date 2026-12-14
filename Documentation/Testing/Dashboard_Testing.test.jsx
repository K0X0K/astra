/** @jest-environment jsdom */

//To run tests from inside the astra folder, use the command: npm run test-frontend
//Full Commnd: npx jest Documentation/Testing/Dashboard_Testing.test.jsx --runInBand

//import the react tools
import React from 'react';
import {render, screen, waitFor, fireEvent, within} from '@testing-library/react';
import '@testing-library/jest-dom';

import Dashboard from './../../src/dashboard';

//Mock QR code generation
jest.mock('qrcode.react', () => ({QRCodeSVG: () => <div data-testid="qr-code" />}));

global.fetch = jest.fn();

describe('Astra OS - Frontend Testing', () => {
    //For testing use
    const today = new Date().toLocaleDateString('en-CA');

    const manager = {
        id: 1,
        name: 'Test Manager',
        role: 'manager',
        token: 'manager-token'
    };

    const driver = {
        id: 2,
        name: 'Test Driver',
        role: 'driver',
        token: 'driver-token'
    };

    const mockStops = [
        {
            id: 1,
            stop: 1,
            customer: 1,
            customerName: 'Customer A',
            address: '123 Main Street',
            description: 'Order A',
            date: today,
            driver: 2,
            driverName: 'Test Driver',
            status: 'Pending'
        },
        {
            id: 2,
            stop: 2,
            customer: 2,
            customerName: 'Customer B',
            address: '456 Oak Street',
            description: 'Order B',
            date: today,
            driver: 2,
            driverName: 'Test Driver',
            status: 'Delivered'
        },
        {
            id: 3,
            stop: 3,
            customer: 3,
            customerName: 'Customer C',
            address: '789 Pine Street',
            description: 'Order C',
            date: today,
            driver: 3,
            driverName: 'Other Driver',
            status: 'Missed'
        }
    ];

    const mockUsers = [
        { id: 2, name: 'Test Driver', role: 'driver' },
        { id: 3, name: 'Other Driver', role: 'driver' }
    ];

    beforeEach(() => {
        localStorage.clear();
        fetch.mockReset();

        fetch.mockImplementation(async (url) => {
            if (url.includes('/api/stops')) {
                return {
                    ok: true,
                    json: async () => mockStops
                };
            }

            if (url.includes('/api/returns')) {
                return {
                    ok: true,
                    json: async () => []
                };
            }

            if (url.includes('/api/users')) {
                return {
                    ok: true,
                    json: async () => mockUsers
                };
            }

            if (url.includes('/api/customers')) {
                return {
                    ok: true,
                    json: async () => []
                };
            }

            return {
                ok: true,
                json: async () => ({})
            };
        });
    });


    test('Dashboard displays login when no one is logged in', () => {
        render(<Dashboard />);

        expect(screen.getByText('Astra OS')).toBeInTheDocument();
        expect(screen.getByText('Delivery management system')).toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'Log in'})).toBeInTheDocument();
    });

    test('Manager can log in', async () => {
        fetch.mockResolvedValueOnce({ok: true,json: async () => ({
                token: 'manager-token',
                id: 1,
                name: 'Manager',
                role: 'manager'
            })
        });

        render(<Dashboard />);

        fireEvent.change(screen.getByLabelText('Username'), {target: { value: 'manager' }});
        fireEvent.change(screen.getByLabelText('Password'), {target: { value: 'Manager123!' }});
        fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

        await waitFor(() => {expect(screen.getByText('Manager · manager')).toBeInTheDocument();});
    });

    test('Driver can log in', async () => {
        fetch.mockResolvedValueOnce({ok: true,json: async () => ({
                token: 'driver-token',
                id: 2,
                name: 'Alex',
                role: 'driver'
            })
        });

        fetch.mockResolvedValue({ok: true,json: async () => []});

        render(<Dashboard />);

        fireEvent.change(screen.getByLabelText('Username'), {target: { value: 'alex' }});
        fireEvent.change(screen.getByLabelText('Password'), {target: { value: 'Driver123!' }});
        fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

        await waitFor(() => {expect(screen.getByText('Alex · driver')).toBeInTheDocument();});
    });

    test('Incorrect login displays an error', async () => {
        fetch.mockResolvedValueOnce({ok: false, status: 401, json: async () => ({ error: 'Invalid login' })});

        render(<Dashboard />);

        fireEvent.change(screen.getByLabelText('Username'), {target: { value: 'manager' }});
        fireEvent.change(screen.getByLabelText('Password'), {target: { value: 'WrongPassword' }});
        fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

        expect(await screen.findByText('Invalid login')).toBeInTheDocument();
    });

    test('Login with nonexistent username displays an error', async () => {
        fetch.mockResolvedValueOnce({ok: false, status: 401, json: async () => ({ error: 'Invalid login' })});

        render(<Dashboard />);

        fireEvent.change(screen.getByLabelText('Username'), {target: { value: 'fakeuser' }});
        fireEvent.change(screen.getByLabelText('Password'), {target: { value: 'Password123!' }});
        fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

        expect(await screen.findByText('Invalid login')).toBeInTheDocument();
    });

    test('Manager dashboard displays delivery overview', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));

        render(<Dashboard />);

        expect(await screen.findByText(/Delivery overview/)).toBeInTheDocument();
    });

    test('Driver dashboard displays assigned stops', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));

        render(<Dashboard />);

        expect(await screen.findByText(/My assigned stops/)).toBeInTheDocument();
    });

    test('Dashboard displays delivery statuses', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        expect(await screen.findByText('Total')).toBeInTheDocument();
        expect(screen.getByText('Delivered', {selector: 'article'})).toBeInTheDocument();
        expect(screen.getByText('Pending', {selector: 'article'})).toBeInTheDocument();
        expect(screen.getByText('Partial', {selector: 'article'})).toBeInTheDocument();
        expect(screen.getByText('Missed', {selector: 'article'})).toBeInTheDocument();
    });

    test('Dashboard displays delivery information', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        expect(await screen.findByText(/Customer A/)).toBeInTheDocument();

        expect(screen.getByText('123 Main Street · Order A')).toBeInTheDocument();
    });

    test('Deliveries filter by Status', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        await screen.findByText(/Customer A/);

        fireEvent.change(screen.getAllByRole('combobox')[0], {target: { value: 'Pending' }});

        expect(screen.getByText(/Customer A/)).toBeInTheDocument();
        expect(screen.queryByText(/Customer B/)).not.toBeInTheDocument();
    });

    test('Deliveries filter by Date', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        await screen.findByText(/Customer A/);

        fireEvent.change(screen.getByDisplayValue(today), {target: { value: '2000-01-01' }});

        expect(screen.getByText('No matching deliveries.')).toBeInTheDocument();
    });

    test('Manager can filter deliveries by Driver', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        await screen.findByText(/Customer A/);

        fireEvent.change(screen.getAllByRole('combobox')[1], {target: { value: '3' }});

        expect(screen.getByText(/Customer C/)).toBeInTheDocument();
        expect(screen.queryByText(/Customer A/)).not.toBeInTheDocument();
    });

    test('Refresh button reloads dashboard', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        await screen.findByText(/Customer A/);

        fireEvent.click(screen.getByRole('button', {name: 'Refresh'}));

        await waitFor(() => {expect(fetch).toHaveBeenCalledWith('/api/stops',expect.any(Object));});
    });

    test('Back to Today - resets date and status filters', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        await screen.findByText(/Customer A/);

        fireEvent.change(screen.getAllByRole('combobox')[0], {target: { value: 'Pending' }});
        fireEvent.click(screen.getByRole('button', {name: 'Back to today'}));

        expect(screen.getAllByRole('combobox')[0]).toHaveValue('All');
    });

    test('Manager can open the Manifest page', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(screen.getByText('Daily manifest')).toBeInTheDocument();
    });

    test('Manager manifest displays drivers with deliveries', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(await screen.findByText('Test Driver · ' + today)).toBeInTheDocument();
        expect(screen.getByText('Other Driver · ' + today)).toBeInTheDocument();
    });

    test('Manager manifest displays delivery addresses and orders', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(await screen.findByText('123 Main Street')).toBeInTheDocument();
        expect(screen.getByText('456 Oak Street')).toBeInTheDocument();
        expect(screen.getByText('Order A')).toBeInTheDocument();
        expect(screen.getByText('Order B')).toBeInTheDocument();
    });

    test('Manager manifest generates QR codes for orders', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));
        await screen.findByText('Order A');

        expect(screen.getAllByTestId('qr-code')).toHaveLength(3);
    });

    test('Manager can change the manifest delivery date', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        const dateInput = screen.getByDisplayValue(today);

        fireEvent.change(dateInput, {target: { value: '2000-01-01' }});

        expect(screen.getByText('No deliveries for this date.')).toBeInTheDocument();
    });

    test('Manager manifest groups orders by customer', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));

        const groupedStops = [...mockStops,
            {
                ...mockStops[0],
                id: 4,
                stop: 1,
                description: 'Second Order',
                status: 'Pending'
            }
        ];

        fetch.mockImplementation(async (url) => {
            if (url.includes('/api/stops')) {
                return { ok: true, json: async () => groupedStops };
            }

            if (url.includes('/api/returns')) {
                return { ok: true, json: async () => [] };
            }

            if (url.includes('/api/users')) {
                return { ok: true, json: async () => mockUsers };
            }

            if (url.includes('/api/customers')) {
                return { ok: true, json: async () => [] };
            }

            return { ok: true, json: async () => ({}) };
        });

        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(await screen.findByText('2 stops · 3 orders')).toBeInTheDocument();
        expect(screen.getByText('Second Order')).toBeInTheDocument();
    });

    test('Driver can open personal Manifest', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(screen.getByText('Daily manifest')).toBeInTheDocument();
        expect(await screen.findByText('Test Driver · ' + today)).toBeInTheDocument();
    });

    test('Driver manifest only displays assigned deliveries', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(await screen.findByText(/Customer A/)).toBeInTheDocument();
        expect(screen.getByText(/Customer B/)).toBeInTheDocument();
        expect(screen.queryByText(/Customer C/)).not.toBeInTheDocument();
    });

    test('Driver manifest displays QR codes for assigned orders', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));
        await screen.findByText('Order A');

        expect(screen.getAllByTestId('qr-code')).toHaveLength(2);
    });

    test('Driver manifest displays no deliveries message when empty', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));

        fetch.mockImplementation(async (url) => {
            if (url.includes('/api/stops')) {
                return { ok: true, json: async () => [] };
            }

            return { ok: true, json: async () => [] };
        });

        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));

        expect(await screen.findByText('No deliveries for this date.')).toBeInTheDocument();
    });

    test('Print button calls window.print', async () => {
        localStorage.setItem('astraSession', JSON.stringify(manager));
        window.print = jest.fn();
        render(<Dashboard />);

        fireEvent.click(await screen.findByRole('button', { name: 'Manifest' }));
        fireEvent.click(screen.getByRole('button', { name: 'Print manifest' }));

        expect(window.print).toHaveBeenCalledTimes(1);
    });


    test('Driver can open delivery confirmation form', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        const customerA = await screen.findByText(/Customer A/);
        const stop = customerA.closest('article');

        fireEvent.click(within(stop).getByRole('button', { name: 'Confirm delivery' }));

        expect(screen.getByLabelText('QR token')).toBeInTheDocument();
        expect(screen.getByLabelText('Delivery photo')).toBeInTheDocument();
        expect(screen.getByLabelText('Customer signature (typed)')).toBeInTheDocument();
    });

    test('Delivery confirmation requires a photo', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        const customerA = await screen.findByText(/Customer A/);
        const stop = customerA.closest('article');

        fireEvent.click(within(stop).getByRole('button', { name: 'Confirm delivery' }));
        fireEvent.change(screen.getByLabelText('QR token'), {target: { value: 'test-token' }});
        fireEvent.change(screen.getByLabelText('Customer signature (typed)'), {target: { value: 'John Smith' }});

        const form = screen.getByRole('button', { name: 'Save delivered' }).closest('form');

        fireEvent.submit(form);

        expect(await screen.findByText('Choose a photo')).toBeInTheDocument();
    });

    test('Oversized delivery photos are rejected', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        const customerA = await screen.findByText(/Customer A/);
        const stop = customerA.closest('article');

        fireEvent.click(within(stop).getByRole('button', { name: 'Confirm delivery' }));

        const oversizedPhoto = new File(
            [new Uint8Array(4 * 1024 * 1024 + 1)],
            'large-photo.jpg',
            { type: 'image/jpeg' }
        );

        fireEvent.change(screen.getByLabelText('Delivery photo'), {target: { files: [oversizedPhoto] }});

        expect(await screen.findByText('Photo must be under 4 MB')).toBeInTheDocument();
    });

    test('Driver can mark a delivery as Partial', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        const customerA = await screen.findByText(/Customer A/);
        const stop = customerA.closest('article');

        fireEvent.click(within(stop).getByRole('button', { name: 'Partial' }));
        expect(screen.getByLabelText('Reason')).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText('Reason'), {target: { value: 'One item was unavailable' }});
        fireEvent.click(screen.getByRole('button', { name: 'Save partial' }));

        await waitFor(() => {
            const request = fetch.mock.calls.find(
                call => call[0] === '/api/stops/1/status'
            );

            expect(request).toBeDefined();

            const body = JSON.parse(request[1].body);

            expect(body.status).toBe('Partial');
            expect(body.reason).toBe('One item was unavailable');
        });
    });

    test('Driver can mark a delivery as Missed', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);
            
        const customerA = await screen.findByText(/Customer A/);
        const stop = customerA.closest('article');

        fireEvent.click(within(stop).getByRole('button', {name: 'Missed'}));
        fireEvent.change(screen.getByLabelText('Reason'), {target: { value: 'Customer was unavailable' }});
        fireEvent.click(screen.getByRole('button', { name: 'Save missed' }));

        await waitFor(() => {
            const request = fetch.mock.calls.find(
                call => call[0] === '/api/stops/1/status'
            );

            expect(request).toBeDefined();

            const body = JSON.parse(request[1].body);

            expect(body.status).toBe('Missed');
            expect(body.reason).toBe('Customer was unavailable');
        });
    });

    test('Driver can enter a QR token manually', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));
        render(<Dashboard />);

        const buttons = await screen.findAllByRole('button', {name: 'Confirm delivery'});
        fireEvent.click(buttons[0]);

        const tokenInput = screen.getByLabelText('QR token');

        fireEvent.change(tokenInput, {target: { value: 'manual-test-token' }});

        expect(tokenInput).toHaveValue('manual-test-token');
    });

    test('Driver cannot confirm an already delivered stop', async () => {
        localStorage.setItem('astraSession', JSON.stringify(driver));

        fetch.mockImplementation(async (url) => {
            if (url.includes('/api/stops')) {
                return {
                    ok: true,
                    json: async () => [
                        { ...mockStops[1], driver: 2 }
                    ]
                };
            }

            return {
                ok: true,
                json: async () => []
            };
        });

        render(<Dashboard />);

        expect(await screen.findByText(/Customer B/)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Confirm delivery' })).not.toBeInTheDocument();
    });
});