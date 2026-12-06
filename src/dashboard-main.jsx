import { createRoot } from 'react-dom/client'
import Dashboard from './dashboard.jsx'

// No StrictMode here because it runs effects twice and the QR scanner opens two cameras.
createRoot(document.getElementById('root')).render(<Dashboard />)
