import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './home.jsx'

// pretty sure this is just the main logic and how we serve webpages and stuff
// App.jsx and css are currently just reference files and maybe can be moved to a different folder
// To change what page you want to serve change import App from './PLACEHOLDER
  // This note should be updated if anything else is found out -e
  // By the time you read this hopefully its updated and the extra webpages are linked but its not if you just read this

// Connect server logic
  // will do this later
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
