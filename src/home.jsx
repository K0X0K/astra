// Imports the CSS file that controls the homepage design
import './home.css'
// Imports the delivery picture
import deliveryImage from './assets/delivery.webp'
// Imports icons for the main features
import { Truck, ClipboardList, MapPinned } from 'lucide-react'

// Main component that displays the Astra OS homepage
function App() {
    return (
        // Main container that holds the entire homepage
        <div className="home-page">

            {/* Displays the application name and purpose */}
            <header className="home-header">
                <h2>Astra OS</h2>
                <span>Delivery Management System</span>
            </header>

            {/* Navigation menu for accessing different pages */}
            <nav className="home-nav">

                {/* Returns the user to the homepage */}
                <a href="/" className="active">Home</a>

                {/* Opens the existing manager and driver login page */}
                <a href="/dashboard.html">Dashboard</a>

                {/* Existing link kept for backend database testing */}
                <a href="/dbtest.html">Database Test</a>

            </nav>

            {/* Contains the main information on the homepage */}
            <main className="home-content">

                {/* Brief introduction to the application */}
                <section className="welcome-section">

                    {/* Left side: Heading and description */}
                    <div className="welcome-text">

                        <h1>
                            Delivery<br />
                            Management
                        </h1>

                        <p>
                            Manage orders, drivers and daily deliveries.
                        </p>

                        {/* Opens the existing dashboard */}
                        <a
                            href="/dashboard.html"
                            className="dashboard-button"
                        >
                            Open Dashboard
                        </a>

                    </div>

                    {/* Right side: Delivery picture */}
                    <div className="delivery-image">

                        <img
                            src={deliveryImage}
                            alt="Delivery tracking illustration"
                        />

                    </div>

                </section>

                {/* Displays the main features of Astra OS.
                    These sections are informational only. */}
                {/* About Us section */}
                <section className="about-section" id="about">
                    <h2>About Us</h2>

                     <p>
                        Astra OS is a delivery management system designed
                        to simplify daily delivery operations for managers
                        and drivers.
                    </p>
                </section>

                {/* Displays the main features of Astra OS */}
                <section className="features-section">

                    {/* Introduction to the features */}
                    <div className="features-heading">
                        <h2>Simplify Your Deliveries</h2>
                        <p>
                            Manage your daily delivery operations,
                            all in one place.
                        </p>
                    </div>

                    {/* Contains the three feature cards */}
                    <div className="home-features">

                        {/* Delivery management card */}
                        <article className="feature-card">

                            <div className="feature-icon">
                                <Truck size={48} />
                            </div>

                            <h2>Delivery Management</h2>

                            <p>
                                Create and track customer deliveries.
                            </p>

                        </article>

                        {/* Daily manifests card */}
                        <article className="feature-card">

                            <div className="feature-icon">
                                <ClipboardList size={48} />
                            </div>

                            <h2>Daily Manifests</h2>

                            <p>
                                Organize stops and assign drivers.
                            </p>

                        </article>

                        {/* Delivery tracking card */}
                        <article className="feature-card">

                            <div className="feature-icon">
                                <MapPinned size={48} />
                            </div>

                            <h2>Delivery Tracking</h2>

                            <p>
                                Monitor delivery statuses and returns.
                            </p>

                        </article>

                    </div>

                </section>

            </main>

            {/* Displays the application name at the bottom */}
            <footer className="home-footer">
                Astra OS | Delivery Management System
            </footer>

        </div>
    )
}

// Makes this component available to main.jsx
export default App