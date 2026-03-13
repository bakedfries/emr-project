import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { useNavigate } from 'react-router-dom'

const REQUIREMENTS = {
  articulation: 20,
  fluency: 15,
  language: 25,
  voice: 10,
  swallowing: 15
}

function Progress() {
  const [totals, setTotals] = useState({})
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchSessions = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return navigate('/')

      const { data, error } = await supabase
        .from('sessions')
        .select('hours, category')
        .eq('user_id', user.id)

      if (!error) {
        const totalsMap = {}
        data.forEach(session => {
          if (!totalsMap[session.category]) totalsMap[session.category] = 0
          totalsMap[session.category] += session.hours
        })
        setTotals(totalsMap)
      }
      setLoading(false)
    }
    fetchSessions()
  }, [])

  const totalRequired = Object.values(REQUIREMENTS).reduce((a, b) => a + b, 0)
  const totalCompleted = Object.values(totals).reduce((a, b) => a + b, 0)

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>Graduation Progress</h2>
      <p style={{ color: '#6b7280' }}>
        Total: {totalCompleted} / {totalRequired} hrs required
      </p>

      {/* Overall progress bar */}
      <div style={{ backgroundColor: '#e5e7eb', borderRadius: '999px', height: '12px', marginBottom: '32px' }}>
        <div style={{
          width: `${Math.min((totalCompleted / totalRequired) * 100, 100)}%`,
          backgroundColor: '#4f46e5',
          height: '12px',
          borderRadius: '999px',
          transition: 'width 0.5s ease'
        }} />
      </div>

      {loading ? <p>Loading...</p> : (
        Object.entries(REQUIREMENTS).map(([category, required]) => {
          const completed = totals[category] || 0
          const percent = Math.min((completed / required) * 100, 100)
          const isComplete = completed >= required

          return (
            <div key={category} style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                  {category}
                  {isComplete && <span style={{ color: '#16a34a', marginLeft: '8px' }}>✓</span>}
                </span>
                <span style={{ color: '#6b7280', fontSize: '14px' }}>
                  {completed} / {required} hrs
                </span>
              </div>
              <div style={{ backgroundColor: '#e5e7eb', borderRadius: '999px', height: '8px' }}>
                <div style={{
                  width: `${percent}%`,
                  backgroundColor: isComplete ? '#16a34a' : '#4f46e5',
                  height: '8px',
                  borderRadius: '999px',
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>
          )
        })
      )}

      <button
        onClick={() => navigate('/dashboard')}
        style={{ marginTop: '24px', padding: '10px 20px' }}
      >
        Back to Dashboard
      </button>
    </div>
  )
}

export default Progress