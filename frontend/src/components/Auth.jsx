import { useState } from 'react'
import './Auth.css'

function Auth({ onLogin, onClose }) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (isRegister && !name.trim()) {
      setError('Please enter your name.')
      return
    }

    setLoading(true)

    try {
      const endpoint = isRegister ? 'register' : 'login'

      const response = await fetch(
        `http://localhost:8080/api/auth/${endpoint}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName: name.trim(),
            email: email.trim(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed.')
      }

      if (isRegister) {
        setIsRegister(false)
        setName('')
        setPassword('')
        setError('Account created! Please sign in.')
        return
      }

      onLogin(data)
    } catch (err) {
      setError(err.message || 'Unable to connect to VisionAI backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <button className="auth-close" onClick={onClose}>×</button>

        <h1>✦ VisionAI</h1>
        <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p>Enter your details to continue.</p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={8}
          />

          {error && <p className="message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <span onClick={() => {
            setIsRegister(!isRegister)
            setError('')
          }}>
            {isRegister ? ' Sign In' : ' Register'}
          </span>
        </p>
      </div>
    </div>
  )
}

export default Auth
