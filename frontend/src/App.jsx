import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import LogSession from './pages/LogSession'
import ViewHours from './pages/ViewHours'
import Progress from './pages/Progress'
import Evaluation from './pages/Evaluation'
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/log-session" element={<LogSession />} />
        <Route path="/view-hours" element={<ViewHours />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/evaluation" element={<Evaluation />} />
      </Routes>
    </Router>
  )
}

export default App