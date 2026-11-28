
import { useEffect, useState } from 'react'
import './Recommendations.css'

function Recommendations() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!user?.id) {
      setError('Please login to view recommendations.')
      setLoading(false)
      return
    }

    fetch(`http://127.0.0.1:5000/api/recommendations/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to fetch recommendations')
        }
        return response.json()
      })
      .then(data => setJobs(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="recommendations-page">

      <div className="recommendations-header">
        <div>
          <span className="recommendation-label">AI POWERED CAREER MATCH</span>
          <h1>Recommended Jobs</h1>
          <p>Discover jobs that match your skills and career goals.</p>
        </div>

        <div className="recommendation-icon">✨</div>
      </div>

      <div className="recommendation-stats">
        <div className="recommendation-stat">
          <h2>{jobs.length}</h2>
          <p>Jobs Analyzed</p>
        </div>

        <div className="recommendation-stat">
          <h2>
            {jobs.filter(job => job.match_percentage >= 50).length}
          </h2>
          <p>Relevant Matches (50%+)</p>
        </div>
      </div>

      {loading && <p className="recommendation-status">Finding best jobs...</p>}

      {error && <p className="recommendation-error">{error}</p>}

      {!loading && !error && jobs.length === 0 && (
        <p>No job recommendations found. Add your skills first.</p>
      )}

      <div className="recommendations-grid">
        {jobs.map(job => (
          <div className="recommendation-card" key={job.id}>

            <div className="recommendation-card-top">
              <div className="company-icon">💼</div>

              <div className="match-badge">
                {job.match_percentage}% Match
              </div>
            </div>

            <h2>{job.job_title}</h2>
            <h3>{job.company_name}</h3>

            <p className="recommendation-description">
              {job.description}
            </p>

            <div className="recommendation-details">
              <span>📍 {job.location}</span>
              <span>💰 {job.salary}</span>
              <span>⏱️ {job.job_type}</span>
            </div>

            <div className="match-section">
              <div className="match-text">
                <span>Skill Match</span>
                <strong>
                  {job.matched_skills}/{job.total_required} skills
                </strong>
              </div>

              <div className="match-progress">
                <div
                  className="match-progress-fill"
                  style={{
                    width: `${job.match_percentage}%`
                  }}
                />
              </div>
            </div>

            <button
              className="recommendation-apply-btn"
              onClick={() => alert('Application feature coming soon!')}
            >
              View Opportunity →
            </button>

          </div>
        ))}
      </div>

    </div>
  )
}

export default Recommendations
