// Imports the CSS file that controls the homepage design
import './home.css'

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

                    <h1>Delivery Management</h1>

                    <p>
                        Manage orders, drivers and daily deliveries.
                    </p>

                    {/* Opens the existing dashboard without
                        changing the login or backend functions */}
                    <a
                        href="/dashboard.html"
                        className="dashboard-button"
                    >
                        Open Dashboard
                    </a>

                </section>

                {/* Displays the main features of Astra OS.
                    These sections are informational only. */}
                <section className="home-features">

                    {/* Explains the delivery management feature */}
                    <article>
                        <h2>Delivery Management</h2>
                        <p>Create and track customer deliveries.</p>
                    </article>

                    {/* Explains the purpose of daily manifests */}
                    <article>
                        <h2>Daily Manifests</h2>
                        <p>Organize stops and assign drivers.</p>
                    </article>

                    {/* Explains the delivery tracking feature */}
                    <article>
                        <h2>Delivery Tracking</h2>
                        <p>Monitor delivery statuses and returns.</p>
                    </article>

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