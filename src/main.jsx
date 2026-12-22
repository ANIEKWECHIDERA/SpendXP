import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { Chart } from 'chart.js'
import './index.css'
import App from './App.jsx'

Chart.defaults.animation.duration = 500

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig transition={{ duration: 0.15 }} reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
