
import { useEffect, useState } from 'react'
import './Applications.css'

function Applications() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadData = async () => {
    try {
      const [jobsRes, applicationsRes] = await Promise.all([
        fetch('http://127.0.0.1:5000/api/jobs'),
        fetch(`http://127.0.0.1:5000/api/applications/${user.id}`)
      ])

      if (!jobsRes.ok || !applicationsRes.ok) {
        throw new Error('Unable to load data')
      }

      const jobsData = await jobsRes.json()
      const applicationsData = await applicationsRes.json()

      setJobs(jobsData)
      setApplications(applicationsData)
    } catch (error) {
      setMessage('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) loadData()
  }, [])

  const applyJob = async (jobId) => {
    try {
      const response = await fetch(
        'http://127.0.0.1:5000/api/applications',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            user_id: user.id,
            job_id: jobId
          })
        }
      )

      const data = await response.json()
      setMessage(data.message)

      if (response.ok) {
        await loadData()
      }
    } catch (error) {
      setMessage('Application failed. Please try again.')
    }
  }

  const appliedJobIds = applications.map(
    application => Number(application.job_id)
  )

  if (!user) {
    return <div className="applications-page">Please login first.</div>
  }

  return (
    <div className="applications-page">

      <div className="applications-header">
        <h1>My Applications</h1>
        <p>Explore jobs and track your applications.</p>
      </div>

      {message && (
        <div className="application-message">
          {message}
        </div>
      )}

      <section className="application-summary">
        <div className="application-stat">
          <h3>{applications.length}</h3>
          <p>Total Applications</p>
        </div>

        <div className="application-stat">
          <h3>
            {applications.filter(a => a.status === 'Shortlisted').length}
          </h3>
          <p>Shortlisted</p>
        </div>

        <div className="application-stat">
          <h3>
            {applications.filter(a => a.status === 'Selected').length}
          </h3>
          <p>Selected</p>
        </div>
      </section>

      <section className="application-section">
        <h2>Available Jobs</h2>

        {loading ? (
          <p>Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p>No jobs available.</p>
        ) : (
          <div className="application-job-grid">
            {jobs.map(job => {
              const alreadyApplied = appliedJobIds.includes(
                Number(job.id)
              )

              return (
                <div className="application-job-card" key={job.id}>
                  <h3>{job.job_title}</h3>
                  <p>{job.company_name}</p>
                  <p>📍 {job.location}</p>
                  <p>💰 {job.salary}</p>
                  <p>{job.job_type}</p>

                  <button
                    disabled={alreadyApplied}
                    onClick={() => applyJob(job.id)}
                  >
                    {alreadyApplied ? 'Already Applied' : 'Apply Now'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="application-section">
        <h2>Application History</h2>

        {applications.length === 0 ? (
          <p>You have not applied for any jobs yet.</p>
        ) : (
          <div className="application-table-wrapper">
            <table className="application-table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                </tr>
              </thead>

              <tbody>
                {applications.map(application => (
                  <tr key={application.id}>
                    <td>{application.job_title}</td>
                    <td>{application.company_name}</td>
                    <td>
                      <span className={`status ${application.status.toLowerCase()}`}>
                        {application.status}
                      </span>
                    </td>
                    <td>
                      {application.applied_at
                        ? new Date(application.applied_at).toLocaleDateString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  )
}

export default Applications
