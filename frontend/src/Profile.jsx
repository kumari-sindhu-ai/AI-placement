
import { useState } from 'react'
import './Profile.css'

function Profile() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const [profile, setProfile] = useState({
    name: user.name || '',
    email: user.email || '',
    college: '',
    degree: 'B.Tech',
    branch: 'CSE - AI & ML',
    graduation_year: '2028',
    cgpa: ''
  })

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('studentProfile', JSON.stringify(profile))
    alert('Profile saved successfully!')
  }

  return (
    <div className="profile-page">
      <h1>My Profile</h1>
      <p>Manage your academic and personal information.</p>

      <form className="profile-form" onSubmit={handleSubmit}>
        {Object.entries(profile).map(([key, value]) => (
          <div className="profile-field" key={key}>
            <label>{key.replace('_', ' ').toUpperCase()}</label>
            <input
              name={key}
              value={value}
              onChange={handleChange}
              required={key !== 'cgpa'}
              readOnly={key === 'email'}
            />
          </div>
        ))}
        <button type="submit">Save Profile</button>
      </form>
    </div>
  )
}

export default Profile

