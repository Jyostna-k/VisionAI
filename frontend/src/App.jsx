
import { useState, useEffect } from 'react'
import './App.css'
import Auth from './components/Auth'

function App() {
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState('text')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [style, setStyle] = useState('Cinematic')
  const [ratio, setRatio] = useState('16:9')
  const [message, setMessage] = useState('')
  const [showAuth, setShowAuth] = useState(false)
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [promptIdea, setPromptIdea] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  // Light and dark theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('visionai_theme') || 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('visionai_theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme(currentTheme =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('visionai_user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [displayName, setDisplayName] = useState(() => {
    const savedUser = localStorage.getItem('visionai_user')
    if (!savedUser) return ''

    const parsedUser = JSON.parse(savedUser)
    return parsedUser.displayName || parsedUser.name || parsedUser.fullName || ''
  })

  const credits = user?.credits != null ? Number(user.credits) : null
  const creditsUsed = credits !== null
    ? Math.max(0, 10000 - credits)
    : null

  function navigate(page) {
    if (!user) {
      setShowAuth(true)
      setSidebarOpen(false)
      return
    }

    setActivePage(page)
    setSidebarOpen(false)
    setMessage('')
  }

  function handleImageChange(e) {
    const file = e.target.files[0]
    if (!file) return

    setImage(file)

    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  async function handleGenerate() {
    if (!user) {
      setShowAuth(true)
      return
    }

    if (!prompt.trim()) {
      setMessage('Please enter a video description first.')
      return
    }

    if (mode === 'image') {
      setMessage('Image-to-video is not connected yet. We will add it separately.')
      return
    }

    if (isGenerating) return

    setIsGenerating(true)
    setMessage('Connecting to VisionAI backend...')

    try {
      const response = await fetch('http://localhost:8080/api/videos/generate', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          provider: 'VISIONAI_ENGINE',
          style: style,
          mode: 'text'
        })
      })

      const responseText = await response.text()
      let data = {}

      if (responseText) {
        try {
          data = JSON.parse(responseText)
        } catch {
          if (!response.ok) {
            throw new Error(`Request failed (${response.status})`)
          }

          throw new Error('The backend returned an invalid response.')
        }
      }

      if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`)
      }

      setMessage(data.message || 'Your video generation request was accepted.')
    } catch (error) {
      setMessage(`Generation request failed: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  function handleLogin(userData) {
    const name =
      userData.displayName ||
      userData.name ||
      userData.fullName ||
      userData.email?.split('@')[0] ||
      'Creator'

    const updatedUser = { ...userData, displayName: name }

    localStorage.setItem('visionai_user', JSON.stringify(updatedUser))
    setUser(updatedUser)
    setDisplayName(name)
    setShowAuth(false)
    setActivePage('dashboard')
    setMessage('Welcome to VisionAI!')
  }

  async function handleSaveProfile() {
    if (!displayName.trim()) {
      setMessage('Please enter a display name.')
      return
    }

    try {
      const response = await fetch(
        'http://localhost:8080/api/auth/profile',
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            displayName: displayName.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update profile.')
      }

      const updatedUser = {
        ...user,
        ...data,
        displayName: data.displayName
      }

      localStorage.setItem('visionai_user', JSON.stringify(updatedUser))
      setUser(updatedUser)
      setDisplayName(data.displayName)
      setMessage('Your profile name has been saved successfully!')
    } catch (error) {
      setMessage(error.message || 'Unable to connect to the server.')
    }
  }

  function handleLogout() {
    localStorage.removeItem('visionai_user')
    setUser(null)
    setDisplayName('')
    setActivePage('generator')
    setSidebarOpen(false)
    setMessage('You have logged out.')
  }

  function handlePromptDraft() {
    if (!promptIdea.trim()) {
      setMessage('Please describe your video idea first.')
      return
    }

    setPrompt(
      `${promptIdea.trim()}. Create a cinematic, visually detailed video with smooth camera movement, beautiful lighting, realistic details and professional composition.`
    )

    setMode('text')
    setActivePage('generator')
    setMessage('Your prompt draft is ready. You can edit it before generating.')
  }

  const avatarLetter = (
    displayName.trim().charAt(0) ||
    user?.email?.charAt(0) ||
    'U'
  ).toUpperCase()

  const menuItems = [
    { id: 'dashboard', icon: '▦', label: 'Dashboard' },
    { id: 'generator', icon: '▶', label: 'AI Video Creator' },
    { id: 'prompt', icon: '✧', label: 'AI Prompt Generator' },
    { id: 'saved', icon: '▣', label: 'Saved Videos' }
  ]

  return (
    <div className="app">

      <nav className="navbar">
        <button
          className="menu-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle navigation menu"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>

        <div className="logo">✦ VisionAI</div>

        <div className="nav-actions">

          {/* Theme toggle */}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? '☾' : '☀'}
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          {user ? (
            <button
              className="profile-avatar"
              title="Open profile"
              aria-label="Open profile"
              onClick={() => navigate('profile')}
            >
              {avatarLetter}
            </button>
          ) : (
            <>
              <button className="nav-btn" onClick={() => setShowAuth(true)}>
                Login
              </button>

              <button
                className="nav-btn signup-btn"
                onClick={() => setShowAuth(true)}
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-heading">
          <span className="sidebar-label">WORKSPACE</span>
        </div>

        <div className="sidebar-menu">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`sidebar-link ${activePage === item.id ? 'sidebar-link-active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="credits-panel">
            <div className="credits-title">
              <span>✦</span>
              <span>YOUR AI CREDITS</span>
            </div>

            <div className="credit-stat">
              <span>Remaining</span>
              <strong>{credits !== null ? credits.toLocaleString('en-IN') : '—'}</strong>
            </div>

            <div className="credit-stat">
              <span>Used</span>
              <strong>{creditsUsed !== null ? creditsUsed.toLocaleString('en-IN') : '—'}</strong>
            </div>

            {credits === null && (
              <p className="credit-note">
                Credit balance will appear after signing in again.
              </p>
            )}
          </div>

          <button
            className="sidebar-link profile-sidebar-link"
            onClick={() => navigate('profile')}
          >
            <span className="sidebar-icon">◉</span>
            <span>Profile Settings</span>
          </button>

          {user && (
            <button className="sidebar-logout" onClick={handleLogout}>
              <span>↪</span>
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      <div className={`page-content ${sidebarOpen ? 'page-content-shifted' : ''}`}>

        {activePage === 'profile' && user ? (
          <main className="profile-container">
            <button
              className="back-btn"
              onClick={() => {
                setActivePage('dashboard')
                setMessage('')
              }}
            >
              ← Back to Dashboard
            </button>

            <section className="profile-card">
              <div className="profile-avatar-large">{avatarLetter}</div>

              <span className="eyebrow">YOUR ACCOUNT</span>
              <h1>Profile Settings</h1>
              <p>Manage your personal information and creator identity.</p>

              <div className="profile-form">
                <label htmlFor="displayName">Display name</label>
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Enter your preferred name"
                  maxLength={50}
                />

                <label>Email address</label>
                <input
                  type="email"
                  value={user.email || ''}
                  disabled
                />

                <button
                  className="generate-btn save-profile-btn"
                  onClick={handleSaveProfile}
                >
                  Save Changes
                </button>

                {message && <p className="message">{message}</p>}
              </div>
            </section>
          </main>

        ) : activePage === 'dashboard' ? (
          <main className="main-container dashboard-container">
            <section className="dashboard-welcome">
              <span className="eyebrow">✦ YOUR CREATIVE WORKSPACE</span>
              <h1>Welcome back, {displayName || 'Creator'}!</h1>
              <p>What would you like to create today?</p>
            </section>

            <section className="dashboard-stats">
              <div className="dashboard-stat-card">
                <span className="stat-icon">✦</span>
                <p>Available AI Credits</p>
                <h2>{credits !== null ? credits.toLocaleString('en-IN') : '—'}</h2>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">▣</span>
                <p>Saved Videos</p>
                <h2>0</h2>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">◷</span>
                <p>Credits Used</p>
                <h2>{creditsUsed !== null ? creditsUsed.toLocaleString('en-IN') : '—'}</h2>
              </div>
            </section>

            <section className="dashboard-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">CREATE SOMETHING AMAZING</span>
                  <h2>Start creating</h2>
                </div>
              </div>

              <div className="dashboard-actions">
                <button
                  className="dashboard-action-card"
                  onClick={() => navigate('generator')}
                >
                  <span className="action-icon">▶</span>
                  <h3>AI Video Creator</h3>
                  <p>Turn your text or images into video ideas.</p>
                  <span className="action-link">Open creator →</span>
                </button>

                <button
                  className="dashboard-action-card"
                  onClick={() => navigate('prompt')}
                >
                  <span className="action-icon">✧</span>
                  <h3>AI Prompt Generator</h3>
                  <p>Turn simple ideas into detailed prompts.</p>
                  <span className="action-link">Create a prompt →</span>
                </button>
              </div>
            </section>

            <section className="dashboard-section recent-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">YOUR LIBRARY</span>
                  <h2>Recently created videos</h2>
                </div>

                <button className="text-link" onClick={() => navigate('saved')}>
                  View all →
                </button>
              </div>

              <div className="empty-videos">
                <div className="empty-video-icon">▶</div>
                <h3>No videos yet</h3>
                <p>Your saved creations will appear here.</p>
                <button
                  className="generate-btn"
                  onClick={() => navigate('generator')}
                >
                  Create your first video
                </button>
              </div>
            </section>
          </main>

        ) : activePage === 'generator' ? (
          <main className="main-container">
            <section className="hero">
              <span className="eyebrow">✦ CREATE WITHOUT LIMITS</span>
              <h1>
                Turn your imagination<br />
                into <span>video.</span>
              </h1>
              <p>Describe your idea. Let AI bring it to life.</p>
            </section>

            <section className="generator-card">
              <div className="mode-selector">
                <button
                  className={mode === 'text' ? 'mode-btn active' : 'mode-btn'}
                  onClick={() => {
                    setMode('text')
                    setMessage('')
                  }}
                >
                  ✍️ Text to Video
                </button>

                <button
                  className={mode === 'image' ? 'mode-btn active' : 'mode-btn'}
                  onClick={() => {
                    setMode('image')
                    setMessage('')
                  }}
                >
                  🖼️ Image to Video
                </button>
              </div>

              <label>Describe your video</label>

              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="A beautiful cinematic sunset over the ocean..."
              />

              {mode === 'image' && (
                <div className="image-upload">
                  <label>Upload your image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  {image && (
                    <>
                      <p>Selected: {image.name}</p>
                      <img
                        src={imagePreview}
                        alt="Uploaded preview"
                        className="uploaded-preview"
                      />
                    </>
                  )}
                </div>
              )}

              <div className="settings">
                <div className="setting">
                  <label htmlFor="style">Video style</label>
                  <select
                    id="style"
                    value={style}
                    onChange={e => setStyle(e.target.value)}
                  >
                    <option>Cinematic</option>
                    <option>Realistic</option>
                    <option>3D Cartoon</option>
                    <option>Anime</option>
                    <option>Fantasy</option>
                  </select>
                </div>

                <div className="setting">
                  <label htmlFor="ratio">Aspect ratio</label>
                  <select
                    id="ratio"
                    value={ratio}
                    onChange={e => setRatio(e.target.value)}
                  >
                    <option>16:9</option>
                    <option>9:16</option>
                    <option>1:1</option>
                  </select>
                </div>
              </div>

              <button className="generate-btn" onClick={handleGenerate}>
                ✦ Generate Video
              </button>

              {message && <p className="message">{message}</p>}
            </section>

            <section className="preview">
              <div className="preview-icon">▶</div>
              <h2>Your creations will appear here</h2>
              <p>Enter a prompt above to get started.</p>
            </section>
          </main>

        ) : activePage === 'prompt' ? (
          <main className="main-container">
            <section className="hero">
              <span className="eyebrow">✦ PROMPT STUDIO</span>
              <h1>Ideas into <span>prompts.</span></h1>
              <p>Start with a simple idea and prepare a detailed video prompt.</p>
            </section>

            <section className="generator-card">
              <label htmlFor="promptIdea">What video do you want to create?</label>
              <textarea
                id="promptIdea"
                value={promptIdea}
                onChange={e => setPromptIdea(e.target.value)}
                placeholder="Example: A little astronaut exploring a magical planet..."
              />

              <button className="generate-btn" onClick={handlePromptDraft}>
                ✧ Create Prompt Draft
              </button>

              <p className="message">
                This currently creates a prompt draft using a template. AI-powered prompt generation will be connected separately.
              </p>
            </section>
          </main>

        ) : activePage === 'saved' ? (
          <main className="main-container">
            <section className="hero">
              <span className="eyebrow">✦ YOUR CREATIONS</span>
              <h1>Saved <span>Videos.</span></h1>
              <p>Your generated and saved videos will be collected here.</p>
            </section>

            <section className="empty-videos saved-empty">
              <div className="empty-video-icon">▣</div>
              <h2>No saved videos yet</h2>
              <p>Once video generation and saving are connected, your creations will appear here.</p>
              <button
                className="generate-btn"
                onClick={() => navigate('generator')}
              >
                Create a video
              </button>
            </section>
          </main>
        ) : null}

        <footer>Made with ✦ VisionAI</footer>
      </div>

      {showAuth && (
        <Auth
          onLogin={handleLogin}
          onClose={() => setShowAuth(false)}
        />
      )}
    </div>
  )
}

export default App
