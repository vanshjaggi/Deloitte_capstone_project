import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { FlashProvider } from './context/FlashContext.jsx'
import { NotificationProvider } from './context/NotificationContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FlashProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </FlashProvider>
  </StrictMode>,
)
