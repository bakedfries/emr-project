import { useState } from 'react'
import { supabase } from '../supabase'
import { useNavigate } from 'react-router-dom'

function Evaluation() {
  const [studentEmail, setStudentEmail] = useState('')
  const [sessionDate, setSessionDate] = useState('')
  const [ratings, setRatings] = useState({
    clinical_skills: '',
    communication: '',
    professionalism: '',
    documentation: '',
    critical_thinking: ''
  })
  const [comments, setComments] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleRating = (field, value) => {
    setRatings(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/')

    const { error } = await supabase.from('evaluations').insert([{
      supervisor_id: user.id,
      student_email: studentEmail,
      session_date: sessionDate,
      ...ratings,
      comments
    }])

    if (error) {
      setMessage('Error saving evaluation: ' + error.message)
    } else {
      setMessage('Evaluation submitted successfully!')
      setStudentEmail('')
      setSessionDate('')
      setRatings({ clinical_skills: '', communication: '', professionalism: '', documentation: '', critical_thinking: '' })
      setComments('')
    }
  }

  const inputStyle = {
    display: 'block', width: '100%',
    marginBottom: '12px', padding: '8px',
    borderRadius: '4px', border: '1px solid #ccc'
  }

  const ratingFields = [
    { key: 'clinical_skills', label: 'Clinical Skills' },
    { key: 'communication', label: 'Communication' },
    { key: 'professionalism', label: 'Professionalism' },
    { key: 'documentation', label: 'Documentation' },
    { key: 'critical_thinking', label: 'Critical Thinking' }
  ]

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>Supervisor Evaluation</h2>

      <label>Student Email</label>
      <input
        type="email"
        value={studentEmail}
        onChange={e => setStudentEmail(e.target.value)}
        style={inputStyle}
        placeholder="student@university.edu"
      />

      <label>Session Date</label>
      <input
        type="date"
        value={sessionDate}
        onChange={e => setSessionDate(e.target.value)}
        style={inputStyle}
      />

      <h3 style={{ marginTop: '20px' }}>Performance Ratings</h3>
      <p style={{ color: '#6b7280', fontSize: '14px' }}>1 = Needs Improvement, 5 = Excellent</p>

      {ratingFields.map(({ key, label }) => (
        <div key={key} style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px' }}>{label}</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[1, 2, 3, 4, 5].map(num => (
              <button
                key={num}
                onClick={() => handleRating(key, num)}
                style={{
                  width: '40px', height: '40px',
                  borderRadius: '6px',
                  border: '1px solid #ccc',
                  backgroundColor: ratings[key] === num ? '#4f46e5' : 'white',
                  color: ratings[key] === num ? 'white' : 'black',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      ))}

      <label style={{ marginTop: '12px', display: 'block' }}>Additional Comments</label>
      <textarea
        value={comments}
        onChange={e => setComments(e.target.value)}
        rows={4}
        placeholder="Overall feedback, areas for improvement..."
        style={inputStyle}
      />

      {message && (
        <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>
      )}

      <button
        onClick={handleSubmit}
        style={{ padding: '10px 20px', backgroundColor: '#d97706', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '10px' }}
      >
        Submit Evaluation
      </button>
      <button onClick={() => navigate('/dashboard')} style={{ padding: '10px 20px' }}>
        Back
      </button>
    </div>
  )
}

export default Evaluation