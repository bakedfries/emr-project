import { useState } from 'react'
import { supabase } from '../supabase'
import { useNavigate } from 'react-router-dom'

function LogSession() {
  const [date, setDate] = useState('')
  const [clientType, setClientType] = useState('')
  const [hours, setHours] = useState('')
  const [category, setCategory] = useState('')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/')

    const { error } = await supabase.from('sessions').insert([{
      user_id: user.id,
      date,
      client_type: clientType,
      hours: parseFloat(hours),
      category,
      notes
    }])

    if (error) {
      setMessage('Error saving session: ' + error.message)
    } else {
      setMessage('Session logged successfully!')
      setDate('')
      setClientType('')
      setHours('')
      setCategory('')
      setNotes('')
    }
  }

  const inputStyle = {
    display: 'block', width: '100%',
    marginBottom: '12px', padding: '8px',
    borderRadius: '4px', border: '1px solid #ccc'
  }

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>Log a Clinical Session</h2>

      <label>Date</label>
      <input type="date" value={date} onChange={e => setDate(e.target.value)} style={inputStyle} />

      <label>Client Type</label>
      <select value={clientType} onChange={e => setClientType(e.target.value)} style={inputStyle}>
        <option value="">Select...</option>
        <option value="pediatric">Pediatric</option>
        <option value="adult">Adult</option>
        <option value="geriatric">Geriatric</option>
      </select>

      <label>Hours</label>
      <input type="number" step="0.25" value={hours} onChange={e => setHours(e.target.value)} style={inputStyle} />

      <label>Competency Category</label>
      <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
        <option value="">Select...</option>
        <option value="articulation">Articulation</option>
        <option value="fluency">Fluency</option>
        <option value="language">Language</option>
        <option value="voice">Voice</option>
        <option value="swallowing">Swallowing</option>
      </select>

      <label>SOAP Notes</label>
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        rows={5}
        placeholder="Subjective, Objective, Assessment, Plan..."
        style={inputStyle}
      />

      {message && <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}

      <button onClick={handleSubmit} style={{ padding: '10px 20px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '10px' }}>
        Save Session
      </button>
      <button onClick={() => navigate('/dashboard')} style={{ padding: '10px 20px' }}>
        Back
      </button>
    </div>
  )
}

export default LogSession