import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import '@knadh/oat/oat.min.css';
import '@knadh/oat/oat.min.js';
import "./index.css"
import { WebSocketProvider } from './hooks/use-websocket.tsx'



createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WebSocketProvider>
      <App />
    </WebSocketProvider>
  </StrictMode>
)
