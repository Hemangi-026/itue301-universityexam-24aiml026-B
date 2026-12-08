import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter enables all React Router Links and routes app-wide */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
