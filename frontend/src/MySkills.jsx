
import { useEffect, useState } from 'react'
import './MySkills.css'

function MySkills() {
  const [skills, setSkills] = useState([])
  const [selected, setSelected] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  // Load available skills
  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/skills')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load skills')
        return res.json()
      })
      .then(data => setSkills(data))
      .catch(() => setMessage('Unable to load skills. Check backend.'))
      .finally(() => setLoading(false))
  }, [])

  // Select proficiency level
  const handleLevel = (id, level) => {
    setSelected(prev => {
      const updated = { ...prev }

      if (level === '') {
        delete updated[id]
      } else {
        updated[id] = level
      }

      return updated
    })

    setMessage('')
  }

  // Save skills to MySQL
  const handleSave = async () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!user || !user.id) {
      setMessage('Please login again.')
      return
    }

    const selectedSkills = Object.entries(selected).map(
      ([id, proficiency]) => ({
        skill_id: Number(id),
        proficiency
      })
    )

    if (selectedSkills.length === 0) {
      setMessage('Please select at least one skill.')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(
        'http://127.0.0.1:5000/api/student-skills',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            user_id: user.id,
            skills: selectedSkills
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save skills')
      }

      setMessage('Skills saved successfully!')

    } catch (error) {
      setMessage(error.message || 'Backend connection failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="myskills-page">

      <div className="skills-header">
        <h1>My Skills</h1>
        <p>Manage your technical skills and proficiency levels.</p>
      </div>

      <div className="skills-summary">
        <div>
          <h2>{skills.length}</h2>
          <p>Available Skills</p>
        </div>

        <div>
          <h2>{Object.keys(selected).length}</h2>
          <p>Skills Selected</p>
        </div>
      </div>

      {loading && <p>Loading skills...</p>}

      <div className="skills-grid">
        {skills.map(skill => (
          <div className="skill-card" key={skill.id}>

            <h3>{skill.skill_name}</h3>
            <p>{skill.category}</p>

            <label>Proficiency Level</label>

            <select
              value={selected[skill.id] || ''}
              onChange={e => handleLevel(skill.id, e.target.value)}
            >
              <option value="">Select Level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

          </div>
        ))}
      </div>

      <p className="skills-note">
        Your selected skills: {Object.keys(selected).length}
      </p>

      <button
        className="save-skills-btn"
        onClick={handleSave}
        disabled={saving || loading}
      >
        {saving ? 'Saving...' : 'Save My Skills'}
      </button>

      {message && (
        <p className="skills-message">{message}</p>
      )}

    </div>
  )
}

export default MySkills
