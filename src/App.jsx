import Home from './pages/Home'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import PostJob from './pages/PostJob'
import JobList from './pages/JobList'
import JobDetail from './pages/JobDetail'
import Admin from './pages/Admin'
import PaymentStatus from './pages/PaymentStatus'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/post-job" element={<PostJob />} />
        <Route path="/jobs" element={<JobList />} />
        <Route path="/job/:id" element={<JobDetail />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/payment/:id" element={<PaymentStatus />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App