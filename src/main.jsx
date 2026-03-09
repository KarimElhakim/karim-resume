import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { componentCoordinator } from './utils/componentCoordinator'

if (import.meta.env.DEV && typeof window !== 'undefined') {
  import('./utils/performanceTest')
  window.componentCoordinator = componentCoordinator
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
