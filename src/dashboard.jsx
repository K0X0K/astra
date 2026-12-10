import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import './dashboard.css';
/* global __WIFI_ADDRESS__ */

// Manager dashboard, manifest and driver screen for Astra OS.
function Dashboard() {
    // These variables keep track of what is on the screen.
    // The login is saved in the browser
    const [session, setSession] = useState(() => {
        try { return JSON.parse(localStorage.getItem('astraSession')); }
        catch { return null; }
    });
    const [page, setPage] = useState('Dashboard');
    const [stops, setStops] = useState([]);
    const [users, setUsers] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [returns, setReturns] = useState([]);
    const [msg, setMessage] = useState('');
    const [filter, setFilter] = useState('All');
    const [driverFilter, setDriverFilter] = useState('All'); // show one driver or all
    // The dashboard and manifest share one date
    const today = new Date().toLocaleDateString('en-CA');
    const [date, setDate] = useState(today);
    const [selected, setSelected] = useState(null);
    // proof holds the stop id and the photo so the photo shows under the right stop.
    const [proof, setProof] = useState(null);
    const [updated, setUpdated] = useState('');
    // If the page was opened from a manifest QR code, the link looks like
    // dashboard.html?stop=3&token=abc. Save it so we can open that stop after login.
    const params = new URLSearchParams(window.location.search);
    const [linkStop, setLinkStop] = useState(params.get('stop') ? { id: Number(params.get('stop')), token: params.get('token') || '' } : null);

    const manager = session?.role === 'manager';
    // Keep the saved login up to date (removed when logging out).
    useEffect(() => {
        try {
            if (session) localStorage.setItem('astraSession', JSON.stringify(session));
            else localStorage.removeItem('astraSession');
        }
        catch { /* storage blocked, the user just logs in again */ }
    }, [session]);
    // This sends information to the backend and gets an answer back.
    async function api(path, method = 'GET', body) { const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (session?.token || '') }, ...(body ? { body: JSON.stringify(body) } : {}) }); const data = await r.json(); if (!r.ok) {
        // A saved login stops working when the server restarts, so send the user back to login.
        if (r.status === 401 && path !== '/login') setSession(null);
        throw Error(data.error); } return data; }
    // Open the stop from the QR link: show its date and open the delivery form with the token filled in.
    function openLinkedStop(list) {
        if (!linkStop) return;
        const s = list.find(x => x.id === linkStop.id);
        setLinkStop(null);
        // Remove ?stop=..&token=.. from the address so a refresh does not open it again.
        window.history.replaceState(null, '', window.location.pathname);
        if (manager) return setMessage('Scanned stop #' + linkStop.id + '. The driver needs to log in to confirm it.');
        if (!s) return setMessage('Stop #' + linkStop.id + ' is not on your list.');
        if (s.status === 'Delivered') return setMessage('Stop #' + s.id + ' is already delivered.');
        setPage('Dashboard');
        setFilter('All');
        setDate(s.date);
        setSelected({ id: s.id, status: 'Delivered', token: linkStop.token });
        setMessage('Scanned stop #' + s.id + '. Add a photo and signature to finish.');
        
        setTimeout(() => document.getElementById('stop-' + s.id)?.scrollIntoView({ block: 'start' }), 200);
    }
    // Get the latest deliveries and returns. Managers also need the user and customer lists.
    async function load() { try {
        const list = await api('/stops');
        setStops(list);
        openLinkedStop(list);
        setReturns(await api('/returns'));
        if (manager) {
            setUsers(await api('/users'));
            setCustomers(await api('/customers'));
        }
        // Save the time so the manager knows how fresh the numbers are.
        setUpdated(new Date().toLocaleTimeString());
    }
    catch (e) {
        setMessage(e.message);
    } }
    // Load the information after someone logs in.
    useEffect(() => { if (session)
        load(); }, [session]);
    // The manager screen checks for driver updates every 15 seconds,
    // so a delivery shows up without clicking Refresh.
    useEffect(() => {
        if (!manager) return;
        const timer = setInterval(async () => {
            try {
                setStops(await api('/stops'));
                setUpdated(new Date().toLocaleTimeString());
            }
            catch { /* try again next time */ }
        }, 15000);
        return () => clearInterval(timer);
    }, [session]);
    // The start of the address a QR code opens. "localhost" only works on this computer,
    // so if the manager opened the page on localhost we use the computer's Wi-Fi address
    // instead (found in vite.config.js). Then a phone on the same Wi-Fi can open it.
    const host = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? __WIFI_ADDRESS__ : window.location.hostname;
    const siteAddress = window.location.protocol + '//' + host + (window.location.port ? ':' + window.location.port : '');
    function deliveryLink(s) {
        return siteAddress + '/dashboard.html?stop=' + s.id + '&token=' + encodeURIComponent(s.token);
    }
    // Use this when a form needs to save something.
    async function submit(e, path, method = 'POST', extra = {}) { 
        e.preventDefault(); 
        const form = e.currentTarget;
        try {
            await api(path, method, { ...Object.fromEntries(new FormData(e.currentTarget)), ...extra });

            form.reset();
            setMessage('Saved successfully');
            setSelected(null);
            await load();
        }
        catch (e) {
            setMessage(e.message);
    } }
    // Make an input box so I do not have to repeat the same code.
    function field(name, label, type = 'text', props = {}) {
        return <label>
        {label}
        <input name={name} type={type} required {...props}/>
        </label>;
    }
    
    function choices(name, label, items) {
        return <label>
        {label}
        <select name={name} required>
        <option value="">Select...</option>
            {items.map(i => <option key={i.id} value={i.id}>
            {i.name}
            </option>)}
        </select>
        </label>;
    }
    // Show the login page if nobody is logged in.
    if (!session)
        return <main className="login">
        <h1>Astra OS</h1>
        <p>Delivery management system</p>
        <form onSubmit={async (e) => { e.preventDefault(); try {
                setSession(await api('/login', 'POST', Object.fromEntries(new FormData(e.currentTarget))));
                setMessage('');
            }
            catch (e) {
                setMessage(e.message);
            } }}>
        {field('username', 'Username')}{field('password', 'Password', 'password')}
        <button>Log in</button>
        </form>
        <p>
        {msg}
        </p>
        </main>;

    const dayStops = stops.filter(s => !date || s.date === date);
    // The list on the dashboard also uses the status filter.
    let shown = dayStops.filter(s => filter === 'All' || s.status === filter);
    if (driverFilter !== 'All') shown = shown.filter(s => s.driver == driverFilter);

   
    function groupByStore(list) {
        const groups = [];
        list.forEach(s => {
            let group = groups.find(g => g.customer === s.customer);
            if (!group) {
                group = { customer: s.customer, customerName: s.customerName, address: s.address, stop: s.stop, orders: [] };
                groups.push(group);
            }
            group.orders.push(s);
        });
        return groups;
    }
    // Only print drivers who have deliveries on the chosen day.
    const driversToday = users.filter(u => u.role === 'driver' && dayStops.some(s => s.driver === u.id));
    const driverManifest = groupByStore(dayStops.filter(s => s.driver === session.id));
    return <>
    <header>
    <h2>Astra OS</h2>
    <span>
    {session.name} · {session.role}
    </span>
    <button onClick={() => { setSession(null); setPage('Dashboard'); setStops([]); setReturns([]); setUsers([]); setCustomers([]); setSelected(null); setProof(null); setDate(today); setFilter('All'); setMessage(''); }}>Log out</button>
    </header>
    {/* The class lets the CSS make the driver screen bigger for phones. */}
    <main className={manager ? 'manager' : 'driver'}>
    <nav>
        {(manager ? ['Dashboard', 'Create Delivery', 'Customers', 'Accounts', 'Manifest', 'Returns'] : ['Dashboard', 'Manifest', 'Returns']).map(p => <button className={page === p ? 'active' : ''} key={p} onClick={() => { setPage(p); setMessage(''); setSelected(null); }}>
        {p}
        </button>)}
    </nav>
        {msg && <p className="notice">
        {msg}
        </p>}
    {/* Show delivery information and let drivers update their stops. */}
        {page === 'Dashboard' && <>
        <h1>
        {manager ? 'Delivery overview' : 'My assigned stops'} · {date || 'All dates'}
        </h1>
        {/* The boxes only count the chosen day so they match the list below. */}
        <div className="stats">
            {['All', 'Delivered', 'Pending', 'Partial', 'Missed'].map(k => <article key={k}>
            {k === 'All' ? 'Total' : k}
            <strong>
            {dayStops.filter(s => k === 'All' || s.status === k).length}
            </strong>
            </article>)}
        </div>
        <div className="filters">
        <select value={filter} onChange={e => setFilter(e.target.value)}>
            {['All', 'Pending', 'Delivered', 'Partial', 'Missed'].map(x => <option key={x}>
            {x}
            </option>)}
        </select>
        {manager && <select value={driverFilter} onChange={e => setDriverFilter(e.target.value)}>
        <option value="All">All drivers</option>
        {users.filter(u => u.role === 'driver').map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>}
        <input type="date" value={date} onChange={e => setDate(e.target.value)}/>
        <button onClick={() => { setDate(today); setFilter('All'); }}>Back to today</button>
        <button onClick={() => load()}>Refresh</button>
        {updated && <small>Last updated {updated}</small>}
        </div>
            {shown.map(s => <article key={s.id} id={'stop-' + s.id}>
            <div className="line">
            <b>Stop {s.stop} · #{s.id} · {s.customerName}
            </b>
            <span className={'status ' + s.status}>
            {s.status}
            </span>
            </div>
            <p>
            {s.address} · {s.description}
            </p>
            <small>
            {s.date} · {s.driverName} {s.completed && ' · ' + new Date(s.completed).toLocaleString()}
            </small>
                {s.reason && <p>Reason: {s.reason}
                </p>}{manager && s.lat && <p>
                Location: <a href={'https://www.google.com/maps?q=' + s.lat + ',' + s.lng} target="_blank" rel="noreferrer">View on map</a>
                </p>}{manager && s.signature && <>
                <p>Signed by: {s.signature}
                </p>
                <button onClick={async () => { try {
                        setProof({ id: s.id, photo: (await api('/stops/' + s.id + '/photo')).photo });
                    }
                    catch (e) {
                        setMessage(e.message);
                    } }}>View proof</button>
                </>}{proof?.id === s.id && <div>
                <button onClick={() => setProof(null)}>Close photo</button>
                {proof.photo ? <img className="proof" src={proof.photo}/> : <p>No photo saved.</p>}
                </div>}{!manager && s.status !== 'Delivered' && <div className="actions">
                    {['Delivered', 'Partial', 'Missed'].map(x => <button key={x} onClick={() => setSelected({ id: s.id, status: x })}>
                    {x === 'Delivered' ? 'Confirm delivery' : x}
                    </button>)}
                </div>}{selected?.id === s.id && <Confirmation key={s.id + selected.status} status={selected.status} startToken={selected.token} save={(e, extra) => submit(e, '/stops/' + s.id + '/status', 'POST', { status: selected.status, ...extra })}/>}
            </article>)}{!shown.length && <p>No matching deliveries.</p>}
        </>}
    {/* The manager fills out this form to assign a delivery. */}
        {page === 'Create Delivery' && manager && <article>
        <h1>Create delivery</h1>
        <form onSubmit={e => submit(e, '/stops')}>
        {choices('customer', 'Customer', customers)}{field('description', 'Order description')}{field('date', 'Delivery date', 'date')}{choices('driver', 'Assigned driver', users.filter(u => u.role === 'driver'))}
        <label>Stop number (leave empty to put it last)<input name="stop" type="number" min="1"/></label>
        <button>Create delivery</button>
        </form>
        </article>}
    {/* Add customers and show the existing customer list. */}
        {page === 'Customers' && manager && <article>
        <h1>Customers</h1>
        <form onSubmit={e => submit(e, '/customers')}>
        {field('name', 'Customer name')}{field('address', 'Address')}
        <button>Add customer</button>
        </form>
            {customers.map(c => <p key={c.id}>
            {c.name} · {c.address}
            </p>)}
        </article>}
    {/* Let the manager request a new user account. */}
        {page === 'Accounts' && manager && <article>
        <h1>User accounts</h1>
        <form onSubmit={e => submit(e, '/users')}>
        {field('name', 'Full name')}{field('username', 'Username')}{field('password', 'Password', 'password', { minLength: 8 })}
        <label>Role<select name="role">
        <option>driver</option>
        <option>manager</option>
        </select>
        </label>
        <button>Create account</button>
        </form>
            {users.map(u => <p key={u.id}>
            {u.name} · {u.username} · {u.role}
            </p>)}
        </article>}
    {/* One sheet per driver for the selected date. Orders for the same store are grouped into one stop. */}
        {page === 'Manifest' && manager && <>
        <h1>Daily manifest</h1>
        <label>Delivery date<input type="date" value={date} onChange={e => setDate(e.target.value)}/>
        </label>
        <button onClick={() => window.print()}>Print manifest</button>
        <p className="hint qr-note">QR codes open <b>{siteAddress}</b>. The driver's phone must be on the same Wi-Fi as this computer.</p>
            {!date && <p>Select a date to generate the manifest.</p>}
            {date && !driversToday.length && <p>No deliveries for this date.</p>}
            {date && driversToday.map(u => {
                const groups = groupByStore(dayStops.filter(s => s.driver === u.id));
                const orderCount = groups.reduce((total, g) => total + g.orders.length, 0);
                return <article className="driver-sheet" key={u.id}>
                <h2>
                {u.name} · {date}
                </h2>
                <p>{groups.length} stops · {orderCount} orders</p>
                    {groups.map((g, i) => <div className="manifest" key={g.customer}>
                    <b>Stop {g.stop}: {g.customerName}
                    </b>
                    <p>
                    {g.address}
                    </p>
                        {g.orders.map(s => <div className="order" key={s.id}>
                        <QRCodeSVG value={deliveryLink(s)} size={110}/>
                        <div>
                        <b>Order #{s.id}
                        </b>
                        <p>
                        {s.description}
                        </p>
                        <small className="token">
                        {s.token}
                        </small>
                        </div>
                        </div>)}
                    </div>)}
                </article>;
            })}
        </>}
    {/* Driver's personal Manifest*/}
        {page === 'Manifest' && !manager && <>
            <h1>Daily manifest</h1>

            <label>
                Delivery date
                <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                />
            </label>

            <button onClick={() => window.print()}>Print manifest</button>

            <p className="hint qr-note">
                QR codes open <b>{siteAddress}</b>. The driver's phone must be on the same Wi-Fi as this computer.
            </p>

            {!date && <p>Select a date to generate the manifest.</p>}

            {date && !driverManifest.length &&
                <p>No deliveries for this date.</p>
            }

            {date && driverManifest.length > 0 && (
                <article className="driver-sheet">
                    <h2>{session.name} · {date}</h2>

                    <p>
                        {driverManifest.length} stops · {
                            driverManifest.reduce((total, g) => total + g.orders.length, 0)
                        } orders
                    </p>

                    {driverManifest.map((g, i) => (
                        <div className="manifest" key={g.customer}>
                            <b>Stop {g.orders[0].stop}: {g.customerName}</b>

                            <p>{g.address}</p>

                            {g.orders.map(s => (
                                <div className="order" key={s.id}>
                                    <QRCodeSVG
                                        value={deliveryLink(s)}
                                        size={110}
                                    />

                                    <div>
                                        <b>Order #{s.id}</b>
                                        <p>{s.description}</p>
                                        <small className="token">{s.token}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                </article>
            )}
        </>}
    
    {/* Drivers submit returns and managers review them. */}
        {page === 'Returns' && <>
        <h1>Returns</h1>
            {!manager && <article>
            <form onSubmit={e => submit(e, '/returns')}>
            {choices('stop', 'Delivery', stops.filter(s => s.status === 'Delivered' || s.status === 'Partial').map(s => ({ id: s.id, name: s.customerName + ' #' + s.id })))}{field('item', 'Returned item')}{field('quantity', 'Quantity', 'number', { min: 1, step: 1 })}{field('reason', 'Reason')}
            <button>Submit return</button>
            </form>
            </article>}{returns.map(r => <article key={r.id}>
            <b>
            {r.item} × {r.quantity}
            </b>
            <p>
            {r.customerName} · Delivery Date: {r.date} · {r.reason} · {r.status}
            </p>
                {manager && r.status === 'Pending' && ['Approved', 'Rejected'].map(status => <button key={status} onClick={async () => { try {
                        await api('/returns/' + r.id, 'PATCH', { status });
                        load();
                    }
                    catch (e) {
                        setMessage(e.message);
                    } }}>
                {status}
                </button>)}
            </article>)}
        </>}
    </main>
    </>;
}
// This form is used when a driver updates a delivery.
// The QR code now holds a link. Take the token out of it.
// Older QR codes only had the token, so if it is not a link just use the text.
function tokenFromScan(text) {
    try { return new URL(text).searchParams.get('token') || text; }
    catch { return text; }
}
// startToken is filled in when the driver opened this stop from a QR link.
function Confirmation({ status, save, startToken }) {
    const [token, setToken] = useState(startToken || '');
    const [photo, setPhoto] = useState('');
    const [scan, setScan] = useState(false);
    const [error, setError] = useState('');
    // If the driver came from the manifest QR link, the QR is already scanned.
    const fromLink = !!startToken;
   
    const cameraOk = window.isSecureContext && !!navigator.mediaDevices;
    const [location, setLocation] = useState(null);
    const [locationNote, setLocationNote] = useState('Getting location...');
 
    useEffect(() => {
        if (!navigator.geolocation) {
            setLocationNote('Location is not supported on this device');
            return;
        }
        navigator.geolocation.getCurrentPosition(pos => {
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            setLocationNote('Location found');
        }, () => setLocationNote('Location not available, saving without it'), { enableHighAccuracy: true, timeout: 10000 });
    }, []);
    useEffect(() => {
        if (!scan)
            return;
        const scanner = new Html5QrcodeScanner('scanner', { fps: 10, qrbox: 200 }, false);
        scanner.render(text => { setToken(tokenFromScan(text)); setScan(false); }, () => { });
        return () => {
            scanner.clear().catch(() => { });
        };
    }, [scan]);
    return <form onSubmit={e => { e.preventDefault(); if (status === 'Delivered' && !photo) {
            setError('Choose a photo');
            return;
        } save(e, { token, photo, ...location }); }}>
        {status === 'Delivered' ? <>
        {fromLink ? <p className="scanned">QR code scanned ({token})</p> : <>
            {cameraOk ? <button type="button" onClick={() => setScan(!scan)}>Scan QR code</button>
                : <p className="hint">The camera can't open on this page. Scan the QR code on the manifest with your phone's Camera app, or type the code printed under it.</p>}
            {scan && <div id="scanner"/>}
            <label>QR token<input required value={token} onChange={e => setToken(e.target.value)}/>
            </label>
        </>}
        <label>Delivery photo<input type="file" accept="image/jpeg,image/png,image/webp" required onChange={e => {
                const f = e.target.files[0];
                setPhoto('');
                if (!f)
                    return;
                if (f.size > 4 * 1024 * 1024) {
                    setError('Photo must be under 4 MB');
                    return;
                }
                const reader = new FileReader();
                reader.onload = () => { setPhoto(reader.result); setError(''); };
                reader.readAsDataURL(f);
            }}/>
        </label>
        <label>Customer signature (typed)<input name="signature" required/>
        </label>
        </> : <label>Reason<input name="reason" required/>
        </label>}
        <p><small>{locationNote}</small></p>
        {error && <p>
        {error}
        </p>}
    <button>Save {status.toLowerCase()}
    </button>
    </form>;
}
export default Dashboard
