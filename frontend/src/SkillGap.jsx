
import { useEffect, useState } from 'react'
import './SkillGap.css'

function SkillGap() {
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/jobs')
      .then(res => {
        if (!res.ok) throw new Error('Unable to load jobs')
        return res.json()
      })
      .then(data => setJobs(data))
      .catch(() => setError('Unable to load jobs. Check backend.'))
      .finally(() => setLoading(false))
  }, [])

  const analyzeSkills = async () => {
    if (!user?.id) {
      setError('Please login again.')
      return
    }

    if (!selectedJob) {
      setError('Please select a job first.')
      return
    }

    setAnalyzing(true)
    setError('')
    setAnalysis(null)

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/skill-gap/${user.id}/${selectedJob}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Analysis failed')
      }

      setAnalysis(data)

    } catch (err) {
      setError(err.message)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="skillgap-page">

      <div className="skillgap-header">
        <span className="skillgap-label">CAREER DEVELOPMENT</span>
        <h1>Skill Gap Analysis</h1>
        <p>
          Identify missing skills and discover what you need
          to learn for your dream job.
        </p>
      </div>

      <div className="skillgap-selector">
        <h2>Select Your Target Job</h2>

        <select
          value={selectedJob}
          onChange={e => {
            setSelectedJob(e.target.value)
            setAnalysis(null)
            setError('')
          }}
          disabled={loading}
        >
          <option value="">Choose a job</option>

          {jobs.map(job => (
            <option key={job.id} value={job.id}>
              {job.job_title} - {job.company_name}
            </option>
          ))}
        </select>

        <button
          onClick={analyzeSkills}
          disabled={loading || analyzing || !selectedJob}
        >
          {analyzing ? 'Analyzing...' : 'Analyze My Skills'}
        </button>
      </div>

      {loading && <p>Loading jobs...</p>}

      {error && (
        <p className="skillgap-error">{error}</p>
      )}

      {analysis && (
        <div className="skillgap-results">

          <div className="skillgap-score-card">
            <h2>Skill Match Score</h2>

            <div className="skillgap-score">
              {analysis.match_percentage}%
            </div>

            <p>
              {analysis.matched_skills.length} skills matched out of{' '}
              {analysis.total_required}
            </p>

            <div className="skillgap-progress">
              <div
                className="skillgap-progress-fill"
                style={{
                  width: `${analysis.match_percentage}%`
                }}
              />
            </div>
          </div>

          <div className="skillgap-columns">

            <div className="skillgap-card">
              <h2>✓ Your Matching Skills</h2>

              {analysis.matched_skills.length > 0 ? (
                analysis.matched_skills.map(skill => (
                  <div className="gap-skill matched" key={skill.id}>
                    {skill.skill_name}
                    <span>✓ Matched</span>
                  </div>
                ))
              ) : (
                <p>No matching skills found.</p>
              )}
            </div>

            <div className="skillgap-card">
              <h2>⚠ Missing Skills</h2>

              {analysis.missing_skills.length > 0 ? (
                analysis.missing_skills.map(skill => (
                  <div className="gap-skill missing" key={skill.id}>
                    {skill.skill_name}
                    <span>Learn</span>
                  </div>
                ))
              ) : (
                <p>Excellent! No missing skills.</p>
              )}
            </div>

          </div>

          <div className="skillgap-learning">
            <h2>Recommended Learning Path</h2>

            {analysis.missing_skills.length > 0 ? (
              analysis.missing_skills.map((skill, index) => (
                <div className="learning-item" key={skill.id}>
                  <span>{index + 1}</span>
                  <div>
                    <h3>Learn {skill.skill_name}</h3>
                    <p>
                      Improve your knowledge of {skill.skill_name}
                      to meet this job's requirements.
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p>You have all the required skills for this job!</p>
            )}
          </div>

        </div>
      )}

    </div>
  )
}

export default SkillGap
