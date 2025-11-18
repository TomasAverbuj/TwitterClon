import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Explore from './pages/Explore'
import Messages from './pages/Messages'
import Bookmarks from './pages/Bookmarks'
import Communities from './pages/Communities'
import Lists from './pages/Lists'
import More from './pages/More'
import AllTrends from './pages/AllTrends'
import TweetDetail from './pages/TweetDetail'

function PrivateRoute({ children }) {
  const { currentUser } = useAuth()
  return currentUser ? children : <Navigate to="/login" />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="profile/:userId" element={<Profile />} />
        <Route path="explore" element={<Explore />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="messages" element={<Messages />} />
        <Route path="bookmarks" element={<Bookmarks />} />
        <Route path="communities" element={<Communities />} />
        <Route path="lists" element={<Lists />} />
        <Route path="more" element={<More />} />
        <Route path="trends" element={<AllTrends />} />
        <Route path="tweet/:tweetId" element={<TweetDetail />} />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  )
}

export default App

