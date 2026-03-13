import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { useNavigate } from 'react-router-dom'

function ViewHours() {
  const [sessions, setSessions] = useState([])
  const [totals, setTotals] = useState({})
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editedNote, setEditedNote] = useState('')
  const [historySessionId, setHistorySessionId] = useState(null)
  const [history, setHistory] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/')

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })

    if (!error) {
      setSessions(data)
      const totalsMap = {}
      data.forEach(session => {
        if (!totalsMap[session.category]) totalsMap[session.category] = 0
        totalsMap[session.category] += session.hours
      })
      setTotals(totalsMap)
    }
    setLoading(false)
  }

  const handleEdit = (session) => {
    setEditingId(session.id)
    setEditedNote(session.notes)
    setHistorySessionId(null)
  }

  const handleSaveEdit = async (session) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/')

    // Save edit history first
    await supabase.from('soap_history').insert([{
      session_id: session.id,
      user_id: user.id,
      old_notes: session.notes,
      new_notes: editedNote
    }])

    // Update the session
    await supabase
      .from('sessions')
      .update({ notes: editedNote })
      .eq('id', session.id)

    setEditingId(null)
    fetchSessions()
  }

  const handleViewHistory = async (sessionId) => {
    if (historySessionId === sessionId) {
      setHistorySessionId(null)
      setHistory([])
      return
    }

    const { data, error } = await supabase
      .from('soap_history')
      .select('*')
      .eq('session_id', sessionId)
      .order('edited_at', { ascending: false })

    if (!error) {
      setHistory(data)
      setHistorySessionId(sessionId)
    }
  }

  const totalAll = Object.values(totals).reduce((a, b) => a + b, 0)

  return (
    <div style={{ maxWidth: '700px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>My Clinical Hours</h2>

      {loading ? <p>Loading...</p> : (
        <>
          <div style={{ backgroundColor: '#f3f4f6', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
            <h3 style={{ marginTop: 0 }}>Hours by Category</h3>
            {Object.entries(totals).map(([category, hours]) => (
              <div key={category} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ textTransform: 'capitalize' }}>{category}</span>
                <strong>{hours} hrs</strong>
              </div>
            ))}
            <hr />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>Total</strong>
              <strong>{totalAll} hrs</strong>
            </div>
          </div>

          <h3>Session Log</h3>
          {sessions.length === 0 ? (
            <p>No sessions logged yet.</p>
          ) : (
            sessions.map(session => (
              <div key={session.id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{session.date}</strong>
                  <span>{session.hours} hrs</span>
                </div>
                <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '4px' }}>
                  <span style={{ textTransform: 'capitalize' }}>{session.client_type}</span> ·{' '}
                  <span style={{ textTransform: 'capitalize' }}>{session.category}</span>
                </div>

                {editingId === session.id ? (
                  <div style={{ marginTop: '8px' }}>
                    <textarea
                      value={editedNote}
                      onChange={e => setEditedNote(e.target.value)}
                      rows={4}
                      style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <button
                      onClick={() => handleSaveEdit(session)}
                      style={{ marginTop: '6px', marginRight: '8px', padding: '6px 14px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      style={{ padding: '6px 14px', cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div>
                    {session.notes && (
                      <p style={{ marginTop: '8px', fontSize: '14px', borderTop: '1px solid #f3f4f6', paddingTop: '8px' }}>
                        {session.notes}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <button
                        onClick={() => handleEdit(session)}
                        style={{ padding: '4px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc' }}
                      >
                        Edit Note
                      </button>
                      <button
                        onClick={() => handleViewHistory(session.id)}
                        style={{ padding: '4px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc' }}
                      >
                        {historySessionId === session.id ? 'Hide History' : 'View Edit History'}
                      </button>
                    </div>
                  </div>
                )}

                {historySessionId === session.id && (
                  <div style={{ marginTop: '12px', backgroundColor: '#f9fafb', borderRadius: '6px', padding: '10px' }}>
                    <strong style={{ fontSize: '13px' }}>Edit History</strong>
                    {history.length === 0 ? (
                      <p style={{ fontSize: '13px', color: '#6b7280' }}>No edits yet.</p>
                    ) : (
                      history.map((entry, i) => (
                        <div key={i} style={{ marginTop: '8px', fontSize: '13px', borderTop: '1px solid #e5e7eb', paddingTop: '8px' }}>
                          <div style={{ color: '#6b7280', marginBottom: '4px' }}>
                            {new Date(entry.edited_at).toLocaleString()}
                          </div>
                          <div><strong>Before:</strong> {entry.old_notes || 'empty'}</div>
                          <div style={{ marginTop: '4px' }}><strong>After:</strong> {entry.new_notes}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}

      <button onClick={() => navigate('/dashboard')} style={{ marginTop: '16px', padding: '10px 20px' }}>
        Back to Dashboard
      </button>
    </div>
  )
}

export default ViewHours