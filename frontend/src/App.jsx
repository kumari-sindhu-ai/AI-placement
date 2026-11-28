
import React, { useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import Dashboard from './Dashboard'
import Profile from './Profile'
import MySkills from './MySkills'
import Job from './Job'
import Recommendations from './Recommendations'
import SkillGap from './SkillGap'
import Applications from './Applications'
import Resume from './Resume'
import InterviewQuestions from './InterviewQuestions'

// ==========================================
// PROTECTED ROUTE
// ==========================================

function ProtectedRoute({ children }) {
  const user = localStorage.getItem('user')

  return user ? children : <Navigate to="/" />
}

// ==========================================
// LOGIN PAGE
// ==========================================

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const endpoint = isSignup ? 'register' : 'login'

    const body = isSignup
      ? { name, email, password }
      : { email, password }

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Something went wrong')
        return
      }

      if (isSignup) {
        setMessage('Registration successful! Please login.')
        setIsSignup(false)
        setName('')
        setPassword('')
      } else {
        localStorage.setItem('user', JSON.stringify(data.user))
        window.location.href = '/dashboard'
      }

    } catch (error) {
      setMessage('Backend server is not running!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">

        <h1>Career<span>AI</span></h1>

        <p>AI Career & Placement Assistant</p>

        <h2>
          {isSignup ? 'Create Account' : 'Welcome Back!'}
        </h2>

        {message && <p>{message}</p>}

        <form onSubmit={handleSubmit}>

          {isSignup && (
            <input
              type="text"
              placeholder="Enter Full Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isSignup ? 'Sign Up' : 'Login'}
          </button>

        </form>

        <p>
          {isSignup
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup)
              setMessage('')
            }}
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </p>

      </div>
    </div>
  )
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* LOGIN */}
        <Route
          path="/"
          element={<Login />}
        />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* PROFILE */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* MY SKILLS */}
        <Route
          path="/skills"
          element={
            <ProtectedRoute>
              <MySkills />
            </ProtectedRoute>
          }
        />

        {/* EXPLORE JOBS */}
        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <Job />
            </ProtectedRoute>
          }
        />

        {/* RECOMMENDATIONS */}
        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <Recommendations />
            </ProtectedRoute>
          }
        />

        {/* SKILL GAP */}
        <Route
          path="/skill-gap"
          element={
            <ProtectedRoute>
              <SkillGap />
            </ProtectedRoute>
          }
        />

        {/* APPLICATIONS */}
        <Route
          path="/applications"
          element={
            <ProtectedRoute>
              <Applications />
            </ProtectedRoute>
          }
        />

        {/* RESUME */}
        <Route
          path="/resume"
          element={
            <ProtectedRoute>
              <Resume />
            </ProtectedRoute>
          }
        />

        {/* INTERVIEW QUESTIONS */}
        <Route
          path="/interview"
          element={
            <ProtectedRoute>
              <InterviewQuestions />
            </ProtectedRoute>
          }
        />

        {/* INVALID ROUTE */}
        <Route
          path="*"
          element={<Navigate to="/" />}
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App
