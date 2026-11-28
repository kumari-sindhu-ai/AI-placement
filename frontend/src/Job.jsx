
import { useEffect, useState } from 'react'
import './Job.css'

function Job() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/jobs')
      .then(res => res.json())
      .then(data => setJobs(data))
      .catch(error => console.error('Error fetching jobs:', error))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="jobs-page">
      <h1>Explore Job Opportunities</h1>
      <p>Find the right opportunity for your career.</p>

      {loading ? (
        <p>Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <p>No jobs available.</p>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => (
            <div className="job-card" key={job.id}>
              <h2>{job.company_name}</h2>
              <h3>{job.job_title}</h3>
              <p>{job.description}</p>
              <p>📍 {job.location}</p>
              <p>💰 {job.salary}</p>
              <span>{job.job_type}</span>
              <button onClick={() => alert('Apply feature coming soon!')}>
                Apply Now
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Job
