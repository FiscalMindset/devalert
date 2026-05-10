import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar'
import Home from './pages/Home'
import Sources from './pages/Sources'
import Preferences from './pages/Preferences'
import KestraControl from './pages/KestraControl'
import NotificationFeed from './components/NotificationFeed/NotificationFeed'
import { useNotificationStore } from './stores/notificationStore'
import { useKestraStore } from './stores/kestraStore'
import { useState, useEffect } from 'react'
import './styles/global.css'
import './styles/theme.css'
import './styles/animations.css'

export default function App() {
  const [showNotifications, setShowNotifications] = useState(false)
  const { notifications, markRead, markAllRead, startPolling: startNotifPolling } = useNotificationStore()
  const { startPolling: startKestraPolling } = useKestraStore()

  useEffect(() => {
    startNotifPolling()
    startKestraPolling()
  }, [])

  return (
    <div className="app">
      <Navbar onNotificationClick={() => setShowNotifications(true)} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home onViewFeed={() => setShowNotifications(true)} />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/preferences" element={<Preferences />} />
          <Route path="/kestra/*" element={<KestraControl />} />
        </Routes>
      </main>
      {showNotifications && (
        <NotificationFeed
          notifications={notifications}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
          onClose={() => setShowNotifications(false)}
        />
      )}
    </div>
  )
}
