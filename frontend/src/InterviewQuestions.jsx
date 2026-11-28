
import { useEffect, useState } from 'react'
import './InterviewQuestions.css'

function InterviewQuestions() {
  const [skills, setSkills] = useState([])
  const [questions, setQuestions] = useState([])
  const [selectedSkill, setSelectedSkill] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [visibleAnswers, setVisibleAnswers] = useState([])

  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/skills')
      .then(response => response.json())
      .then(data => setSkills(data))
      .catch(() => setMessage('Unable to load skills.'))
  }, [])

  useEffect(() => {
    loadQuestions()
  }, [selectedSkill, difficulty])

  const loadQuestions = async () => {
    setLoading(true)
    setMessage('')

    try {
      const params = new URLSearchParams()

      if (selectedSkill) {
        params.append('skill_id', selectedSkill)
      }

      if (difficulty) {
        params.append('difficulty', difficulty)
      }

      const response = await fetch(
        `http://127.0.0.1:5000/api/interview-questions?${params.toString()}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load questions')
      }

      setQuestions(data)
      setVisibleAnswers([])
    } catch (error) {
      setMessage(error.message || 'Unable to connect to server.')
      setQuestions([])
    } finally {
      setLoading(false)
    }
  }

  const toggleAnswer = (questionId) => {
    setVisibleAnswers(previous =>
      previous.includes(questionId)
        ? previous.filter(id => id !== questionId)
        : [...previous, questionId]
    )
  }

  const resetFilters = () => {
    setSelectedSkill('')
    setDifficulty('')
  }

  return (
    <div className="interview-page">

      <header className="interview-header">
        <h1>Interview Preparation</h1>
        <p>
          Practice technical and interview questions
          to prepare for your dream job.
        </p>
      </header>

      <section className="interview-stats">
        <div className="interview-stat-card">
          <h2>{questions.length}</h2>
          <p>Available Questions</p>
        </div>

        <div className="interview-stat-card">
          <h2>{skills.length}</h2>
          <p>Available Skills</p>
        </div>
      </section>

      <section className="interview-filter-card">

        <h2>Find Interview Questions</h2>

        <div className="interview-filters">

          <div>
            <label htmlFor="skill-filter">Select Skill</label>

            <select
              id="skill-filter"
              value={selectedSkill}
              onChange={e => setSelectedSkill(e.target.value)}
            >
              <option value="">All Skills</option>

              {skills.map(skill => (
                <option key={skill.id} value={skill.id}>
                  {skill.skill_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="difficulty-filter">Difficulty</label>

            <select
              id="difficulty-filter"
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
            >
              <option value="">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <button
            className="interview-reset-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>
      </section>

      <section className="interview-questions-section">

        <h2>Practice Questions</h2>

        {loading ? (
          <p>Loading questions...</p>
        ) : message ? (
          <div className="interview-empty">{message}</div>
        ) : questions.length === 0 ? (
          <div className="interview-empty">
            <span>📚</span>
            <h3>No Questions Available</h3>
            <p>
              No questions match your selected filters.
              Try another skill or difficulty.
            </p>
          </div>
        ) : (
          <div className="interview-question-list">

            {questions.map((question, index) => (
              <article
                className="interview-question-card"
                key={question.id}
              >

                <div className="question-top">
                  <span className="question-number">
                    Question {index + 1}
                  </span>

                  <span className={`difficulty ${question.difficulty.toLowerCase()}`}>
                    {question.difficulty}
                  </span>
                </div>

                <h3>{question.question}</h3>

                <div className="question-skill">
                  Skill: {question.skill_name || 'General'}
                </div>

                <button
                  className="show-answer-btn"
                  onClick={() => toggleAnswer(question.id)}
                >
                  {visibleAnswers.includes(question.id)
                    ? 'Hide Answer'
                    : 'Show Answer'}
                </button>

                {visibleAnswers.includes(question.id) && (
                  <div className="interview-answer">
                    <h4>Answer</h4>
                    <p>
                      {question.answer || 'Answer is not available yet.'}
                    </p>
                  </div>
                )}

              </article>
            ))}

          </div>
        )}

      </section>

    </div>
  )
}

export default InterviewQuestions
