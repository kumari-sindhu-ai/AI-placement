
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  const [skills, setSkills] = useState([])
  const [jobs, setJobs] = useState([])
  const [applicationCount, setApplicationCount] = useState(0)

  const navigate = useNavigate()
  const location = useLocation()

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  // Sidebar Menu Items
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { name: 'My Profile', path: '/profile', icon: '👤' },
    { name: 'My Skills', path: '/skills', icon: '💡' },
    { name: 'Explore Jobs', path: '/jobs', icon: '💼' },
    { name: 'Recommended Jobs', path: '/recommendations', icon: '✨' },
    { name: 'Skill Gap Analysis', path: '/skill-gap', icon: '📊' },
    { name: 'Applications', path: '/applications', icon: '📋' },
    { name: 'My Resume', path: '/resume', icon: '📄' },
    { name: 'Interview Questions', path: '/interview', icon: '🎯' }
  ]

  const activePage =
    menuItems.find(item => item.path === location.pathname)?.name
    || 'Dashboard'

  // Fetch Dashboard Data
  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/skills')
      .then(res => res.json())
      .then(data => setSkills(data))
      .catch(err => console.error('Skills error:', err))

    fetch('http://127.0.0.1:5000/api/jobs')
      .then(res => res.json())
      .then(data => setJobs(data))
      .catch(err => console.error('Jobs error:', err))

    if (user?.id) {
      fetch(`http://127.0.0.1:5000/api/applications/${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setApplicationCount(data.length)
          }
        })
        .catch(err => console.error('Applications error:', err))
    }
  }, [])

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2>Career<span>AI</span></h2>

        <p className="menu-title">MENU</p>

        {menuItems.map(item => (
          <button
            key={item.path}
            className={
              location.pathname === item.path
                ? 'menu-item active'
                : 'menu-item'
            }
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span>
            {item.name}
          </button>
        ))}

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <h2>{activePage}</h2>
            <p>AI Career & Placement Assistant</p>
          </div>

          <div className="profile">
            <div className="avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'S'}
            </div>

            <span>{user?.name || 'Student'}</span>
          </div>

        </header>

        {/* WELCOME */}
        <section className="welcome-section">

          <div>
            <h1>
              Welcome back, {user?.name || 'Student'}! 👋
            </h1>

            <p>
              Build your skills and prepare for your dream career.
            </p>
          </div>

        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <h3>Total Skills</h3>
            <h1>{skills.length}</h1>
            <p>Available skills</p>
          </div>

          <div className="stat-card">
            <h3>Job Opportunities</h3>
            <h1>{jobs.length}</h1>
            <p>Available jobs</p>
          </div>

          <div className="stat-card">
            <h3>Applications</h3>
            <h1>{applicationCount}</h1>
            <p>Applications tracked</p>
          </div>

          <div className="stat-card">
            <h3>Profile Status</h3>
            <h1>New</h1>
            <p>Complete your profile</p>
          </div>

        </section>

        {/* CONTENT */}
        <section className="content-grid">

          {/* AVAILABLE SKILLS */}
          <div className="content-card">

            <h2>Available Skills</h2>

            {skills.length === 0 ? (
              <p>Loading skills...</p>
            ) : (
              <div className="skill-list">

                {skills.map(skill => (
                  <span
                    className="skill-tag"
                    key={skill.id}
                  >
                    {skill.skill_name}
                  </span>
                ))}

              </div>
            )}

            <button
              className="menu-item"
              onClick={() => navigate('/skills')}
            >
              Manage My Skills →
            </button>

          </div>

          {/* AVAILABLE JOBS */}
          <div className="content-card">

            <h2>Available Jobs</h2>

            {jobs.length === 0 ? (
              <p>Loading jobs...</p>
            ) : (
              jobs.slice(0, 5).map(job => (
                <div className="job-item" key={job.id}>

                  <h3>{job.job_title}</h3>

                  <p>
                    {job.company_name} · {job.location}
                  </p>

                  <strong>{job.salary}</strong>

                </div>
              ))
            )}

            <button
              className="menu-item"
              onClick={() => navigate('/recommendations')}
            >
              View Recommendations →
            </button>

          </div>

        </section>

        {/* SKILL GAP QUICK ACCESS */}
        <section className="content-card">
          <h2>Skill Gap Analysis 📊</h2>

          <p>
            Find your missing skills and identify what you need
            to learn for your dream job.
          </p>

          <button
            className="menu-item"
            onClick={() => navigate('/skill-gap')}
          >
            Analyze My Skill Gap →
          </button>
        </section>

        {/* APPLICATION QUICK ACCESS */}
        <section className="content-card">
          <h2>My Applications 📋</h2>

          <p>
            Track your job applications and check their status.
          </p>

          <button
            className="menu-item"
            onClick={() => navigate('/applications')}
          >
            View Applications →
          </button>
        </section>

        {/* RESUME QUICK ACCESS */}
        <section className="content-card">
          <h2>My Resume 📄</h2>

          <p>
            Upload and manage your professional resume.
          </p>

          <button
            className="menu-item"
            onClick={() => navigate('/resume')}
          >
            Manage Resume →
          </button>
        </section>

        {/* INTERVIEW QUICK ACCESS */}
        <section className="content-card">
          <h2>Interview Preparation 🎯</h2>

          <p>
            Practice technical interview questions and
            improve your preparation.
          </p>

          <button
            className="menu-item"
            onClick={() => navigate('/interview')}
          >
            Start Interview Practice →
          </button>
        </section>

      </main>

    </div>
  )
}

export default Dashboard
