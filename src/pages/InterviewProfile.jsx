import { useContext, useMemo, useState } from 'react'
import { AuthContext } from '../context/AuthContext'
import StudentEvalution from './StudentEvalution'

const GROQ_API_KEY = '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'

function safeJsonParse(raw) {
  try {
    const start = raw.indexOf('{')
    const end = raw.lastIndexOf('}')
    if (start !== -1 && end !== -1) {
      const cleaned = raw.substring(start, end + 1).replace(/\n/g, '\\n').replace(/\r/g, '\\r')
      try { return JSON.parse(cleaned) } catch { return JSON.parse(raw.substring(start, end + 1)) }
    }
    return JSON.parse(raw)
  } catch (err) {
    console.error("JSON Parse Error:", err, raw)
    return null
  }
}

function extractQuestions(text) {
  const maybeJson = safeJsonParse(text)
  if (maybeJson?.questions?.length) return maybeJson.questions
  return []
}

export default function InterviewProfile() {
  const { user } = useContext(AuthContext)

  const [education, setEducation] = useState('')
  const [role, setRole] = useState('')
  const [skills, setSkills] = useState('')
  const [experience, setExperience] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  const [resumeFile, setResumeFile] = useState(null)
  const [resumePreviewName, setResumePreviewName] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [quizQuestions, setQuizQuestions] = useState(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [otherAnswers, setOtherAnswers] = useState({}) 
  
  const [evaluation, setEvaluation] = useState(null)
  const [evaluating, setEvaluating] = useState(false)

  const name = useMemo(() => user?.name || '', [user])

  const onResumeChange = (e) => {
    const f = e.target.files?.[0] || null
    setResumeFile(f)
    setResumePreviewName(f ? f.name : '')
  }

  const readResumeAsText = async () => {
    if (!resumeFile) return { ok: false, text: '' }
    try {
      const buf = await resumeFile.arrayBuffer()
      const bytes = new Uint8Array(buf)
      const str = String.fromCharCode(...bytes.slice(0, Math.min(bytes.length, 200000)))
      const printable = str.replace(/\s/g, '').match(/[ -~]/g)
      const printableRatio = printable ? printable.length / Math.max(1, str.length) : 0
      if (printableRatio > 0.4) return { ok: true, text: str.slice(0, 12000) }
    } catch { }
    return { ok: false, text: '' }
  }

  const buildPrompt = ({ name, role, skills, experience, jobDescription }) => {
    return `You are an expert interview coach.

Generate EXACTLY 20 BRAND NEW interview questions for the candidate to test their knowledge.
Must be split into 3 sections:
1) Technical (12 questions)
2) Aptitude (4 questions)
3) HR (4 questions)

For EACH question, mix Multiple Choice (mcq) and Open-Ended (text) types.
For "mcq" type, provide exactly 4 options and the correctAnswer.
For "text" type, provide a brief sample correctAnswer.

Constraints:
- Tailor difficulty to the candidate's experience level: ${experience}
- Technical questions MUST focus specifically on these skills: ${skills}
- Role being interviewed for: ${role}
- Candidate Name: ${name}
- Job Description Context (if any): ${jobDescription || 'N/A'}

IMPORTANT: 
1. Address the candidate by their name (e.g., "So ${name}, how would you...") in at least 3 of the questions to make the interview conversational.
2. The JSON below is ONLY a format example. DO NOT include these specific questions in your output. Generate entirely new, relevant questions.

Return ONLY valid JSON in this exact format:
{
  "questions": [
    {
      "section": "Technical",
      "type": "mcq",
      "question": "Generate a real question here...",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "Option 1"
    },
    {
      "section": "HR",
      "type": "text",
      "question": "Generate a real question here...",
      "correctAnswer": "Sample correct answer..."
    }
  ]
}
`
  }

  const callGroq = async (prompt, systemMessage = 'You are an API that outputs strictly JSON. Never output markdown around the JSON.') => {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        response_format: { type: "json_object" },
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt },
        ],
        temperature: 0.5,
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Groq API error: ${res.status} ${text}`)
    }

    const data = await res.json()
    return data?.choices?.[0]?.message?.content ?? ''
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setQuizQuestions(null)
    setCurrentQuestionIndex(0)
    setAnswers({})
    setOtherAnswers({})
    setEvaluation(null)
    setLoading(true)

    try {
      if (!name) throw new Error('User name not found. Please login again.')
      if (!role.trim()) throw new Error('Role is required.')
      if (!skills.trim()) throw new Error('Skills are required.')

      const prompt = buildPrompt({ name, education, role, skills, experience, jobDescription })
      const content = await callGroq(prompt)
      const questions = extractQuestions(content)

      if (!questions.length) throw new Error('Failed to parse questions from AI response.')

      const flatQuestions = questions.map((q, i) => ({
        id: `q_${i}`,
        section: q.section || 'General',
        text: q.question || '',
        type: q.type === 'mcq' ? 'mcq' : 'text',
        options: q.options || [],
        correctAnswer: q.correctAnswer || ''
      }))

      setQuizQuestions(flatQuestions)
    } catch (err) {
      setError(err?.message ? String(err.message) : 'Failed to generate questions')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (id, val) => {
    setAnswers((prev) => ({ ...prev, [id]: val }))
  }

  const handleOtherAnswerChange = (id, val) => {
    setOtherAnswers((prev) => ({ ...prev, [id]: val }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const evaluateQuizWithGroq = async () => {
    if (!window.confirm("Are you sure you want to submit your answers?")) return;

    setEvaluating(true)
    setError('')

    try {
      const formattedAnswers = quizQuestions.map((q, i) => {
        const userChoice = answers[q.id] || ''
        const customText = otherAnswers[q.id] || ''
        const finalAns = userChoice === 'Other' ? `Other: ${customText}` : userChoice
        return `Q${i+1} (${q.section}): ${q.text}\nCandidate Answer: ${finalAns}\nCorrect Answer: ${q.correctAnswer}`
      }).join('\n\n')

      const evalPrompt = `Evaluate the following candidates interview responce. Output strictly JSON.
Give feedback in an professional interviwer type
focus on:
Technical Skills
communication
problem solving skills
confidance

also provide:
summery
strength
weakness
rating out of 5
things to improve
final result (Hire/Consider/Reject)

Candidate Name: ${name}
Role: ${role}

Here are the questions and the candidate's answers:
${formattedAnswers}

Return strictly JSON in the following format:
{
  "summary": "Overall summary of performance...",
  "strength": ["strength 1", "strength 2"],
  "weakness": ["weakness 1", "weakness 2"],
  "rating": 4,
  "thingsToImprove": ["area 1", "area 2"],
  "finalResult": "Consider"
}
`
      const content = await callGroq(evalPrompt, 'You are an API that strictly outputs JSON. Do not include markdown blocks.')
      const parsed = safeJsonParse(content)

      if (parsed && parsed.finalResult) {
        setEvaluation(parsed)
      } else {
        throw new Error("Failed to parse evaluation response. Raw output: " + content.slice(0, 50))
      }
    } catch (err) {
      setError("Evaluation failed: " + err.message)
    } finally {
      setEvaluating(false)
    }
  }

  if (loading || evaluating) {
    return (
      <div className="main-content">
        <div className="glass-card text-center">
          <div style={{ marginBottom: '1.5rem' }}>
            <svg className="animate-spin" width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2V6M12 18V22M6 12H2M22 12H18M19.0711 19.0711L16.2426 16.2426M19.0711 4.92893L16.2426 7.75736M4.92893 4.92893L7.75736 7.75736M4.92893 19.0711L7.75736 16.2426" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2>{loading ? 'Generating your personalized interview...' : 'AI is evaluating your answers...'}</h2>
          <p className="subtitle" style={{ marginBottom: 0 }}>This will just take a few moments.</p>
        </div>
      </div>
    )
  }

  if (evaluation) {
    return (
      <div className="main-content">
        <StudentEvalution 
          evaluation={evaluation} 
          candidateName={name} 
          candidateRole={role} 
          onRetry={() => { setQuizQuestions(null); setEvaluation(null); setAnswers({}); setOtherAnswers({}) }}
        />
      </div>
    )
  }

  if (quizQuestions && quizQuestions.length > 0) {
    const q = quizQuestions[currentQuestionIndex]
    const isLastQuestion = currentQuestionIndex === quizQuestions.length - 1
    const ans = answers[q.id] || ''

    return (
      <div className="main-content">
        <div className="glass-card" style={{ maxWidth: 800 }}>
          <div className="flex justify-between items-center mb-6" style={{ color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: 500 }}>Candidate: <span style={{ color: 'var(--text-primary)' }}>{name}</span></span>
            <span style={{ background: 'var(--primary-color)', color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '0.875rem', fontWeight: 600 }}>
              Question {currentQuestionIndex + 1} of {quizQuestions.length}
            </span>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <span style={{ display: 'inline-block', color: 'var(--secondary-color)', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              {q.section} Section
            </span>
            <h2 style={{ fontSize: '1.25rem', lineHeight: 1.4 }}>{q.text}</h2>
          </div>

          <div className="mb-6">
            {q.type === 'mcq' ? (
              <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
                {q.options.map((opt, i) => (
                  <label key={i} className={`quiz-option ${ans === opt ? 'selected' : ''}`}>
                    <input 
                      type="radio" 
                      name={q.id} 
                      value={opt} 
                      checked={ans === opt} 
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
                
                <label className={`quiz-option ${ans === 'Other' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name={q.id} 
                    value="Other" 
                    checked={ans === "Other"} 
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  />
                  <span>Other (Please specify)</span>
                </label>

                {ans === "Other" && (
                  <div style={{ paddingLeft: '1rem', marginTop: '0.5rem' }}>
                    <input 
                      type="text" 
                      placeholder="Type your custom answer..."
                      value={otherAnswers[q.id] || ''}
                      onChange={(e) => handleOtherAnswerChange(q.id, e.target.value)}
                      autoFocus
                    />
                  </div>
                )}
              </div>
            ) : (
              <textarea 
                value={ans} 
                onChange={(e) => handleAnswerChange(q.id, e.target.value)} 
                placeholder="Type your answer here..."
                style={{ height: '150px' }}
              />
            )}
          </div>

          <div className="flex justify-between items-center mt-6" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            {error && <p className="alert alert-error" style={{ margin: 0, padding: '0.5rem 1rem' }}>{error}</p>}
            <div style={{ marginLeft: 'auto' }}>
              {!isLastQuestion ? (
                <button className="btn btn-primary" onClick={handleNext} disabled={!ans} style={{ width: '120px' }}>
                  Next
                </button>
              ) : (
                <button className="btn btn-primary" onClick={evaluateQuizWithGroq} disabled={!ans} style={{ background: 'linear-gradient(135deg, var(--success) 0%, #059669 100%)' }}>
                  Submit Answers
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="main-content">
      <div className="glass-card">
        <h1>Interview Profile Setup</h1>
        <p className="subtitle">Welcome back, <strong>{name}</strong>! Let's get you ready.</p>

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Education</label>
            <input type="text" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="e.g., B.Tech Computer Science" />
          </div>
          <div className="form-group">
            <label>Target Role</label>
            <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Frontend Developer" required />
          </div>
          <div className="form-group">
            <label>Key Skills</label>
            <textarea value={skills} onChange={(e) => setSkills(e.target.value)} required placeholder="e.g., React, Node, Tailwind..."></textarea>
          </div>
          <div className="form-group">
            <label>Experience Background</label>
            <textarea value={experience} onChange={(e) => setExperience(e.target.value)} required placeholder="Describe your past experience..."></textarea>
          </div>
          <div className="form-group">
            <label>Job Description (Optional Context)</label>
            <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the target job description to heavily tailor the questions..."></textarea>
          </div>
          <div className="form-group">
            <label>Resume Upload (Optional)</label>
            <input type="file" accept=".pdf,.doc,.docx" onChange={onResumeChange} />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary mt-4" disabled={loading}>
            Generate My Interview Quiz
          </button>
        </form>
      </div>
    </div>
  )
}
