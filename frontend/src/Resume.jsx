
import { useEffect, useState } from 'react'
import './Resume.css'

function Resume() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const [file, setFile] = useState(null)
  const [resumes, setResumes] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const loadResumes = async () => {
    if (!user?.id) return

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/resume/${user.id}`
      )

      const data = await response.json()

      if (response.ok) {
        setResumes(data)
      } else {
        setMessage(data.message || 'Unable to load resumes')
      }
    } catch (error) {
      setMessage('Backend connection failed.')
    }
  }

  useEffect(() => {
    loadResumes()
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!file) {
      setMessage('Please select a PDF resume.')
      return
    }

    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
      setMessage('Only PDF files are allowed.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('File size must be 5 MB or less.')
      return
    }

    const formData = new FormData()
    formData.append('resume', file)
    formData.append('user_id', user.id)

    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(
        'http://127.0.0.1:5000/api/resume/upload',
        {
          method: 'POST',
          body: formData
        }
      )

      const data = await response.json()
      setMessage(data.message)

      if (response.ok) {
        setFile(null)
        e.target.reset()
        await loadResumes()
      }
    } catch (error) {
      setMessage('Resume upload failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (resumeId) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/resume/delete/${resumeId}`,
        { method: 'DELETE' }
      )

      const data = await response.json()
      setMessage(data.message)

      if (response.ok) {
        await loadResumes()
      }
    } catch (error) {
      setMessage('Unable to delete resume.')
    }
  }

  const handleDownload = (resumeId) => {
    window.open(
      `http://127.0.0.1:5000/api/resume/download/${resumeId}`,
      '_blank'
    )
  }

  if (!user) {
    return <div className="resume-page">Please login first.</div>
  }

  return (
    <div className="resume-page">

      <header className="resume-header">
        <h1>My Resume</h1>
        <p>Upload and manage your professional resume.</p>
      </header>

      {message && (
        <div className="resume-message">
          {message}
        </div>
      )}

      <section className="resume-upload-card">
        <div className="resume-upload-icon">📄</div>

        <h2>Upload Your Resume</h2>

        <p>
          Upload your latest resume in PDF format.
          Maximum file size: 5 MB.
        </p>

        <form onSubmit={handleUpload}>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />

          {file && (
            <p className="selected-file">
              Selected: {file.name}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </form>
      </section>

      <section className="resume-list-section">
        <h2>Uploaded Resumes</h2>

        {resumes.length === 0 ? (
          <div className="resume-empty">
            <span>📁</span>
            <p>No resume uploaded yet.</p>
          </div>
        ) : (
          <div className="resume-list">
            {resumes.map(resume => (
              <div className="resume-item" key={resume.id}>

                <div className="resume-file-info">
                  <span className="resume-pdf-icon">📕</span>

                  <div>
                    <h3>{resume.file_name}</h3>
                    <p>
                      Uploaded: {new Date(
                        resume.uploaded_at
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="resume-actions">
                  <button
                    className="resume-download-btn"
                    onClick={() => handleDownload(resume.id)}
                  >
                    Download
                  </button>

                  <button
                    className="resume-delete-btn"
                    onClick={() => handleDelete(resume.id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

export default Resume
