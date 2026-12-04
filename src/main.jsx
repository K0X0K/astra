import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './home.jsx'

// pretty sure this is just the main logic and how we serve webpages and stuff
// To change what page you want to serve change import App from './PLACEHOLDER
  // This note should be updated if anything else is found out -e
  // TO LINK EXTRA PAGES PUT THEM IN public AND LINK IN home.jsx
// Connect server logic
  // will do this later
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
