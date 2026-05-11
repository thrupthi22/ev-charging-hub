import { useState, useEffect } from 'react'

function App() {
  const [activeTab, setActiveTab] = useState('finder')
  const [currentUser, setCurrentUser] = useState(null)
  const [authMode, setAuthMode] = useState('login') 
  const [authForm, setAuthForm] = useState({ username: '', password: '' })
  
  // Added a success state!
  const [authError, setAuthError] = useState('')
  const [authSuccess, setAuthSuccess] = useState('')

  // --- AUTHENTICATION HANDLER ---
  const handleAuth = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSuccess('') // Clear old success messages

    // PASSWORD VALIDATION FOR SIGNUP
    if (authMode === 'signup') {
      const p = authForm.password;
      const hasLetters = /[a-zA-Z]/.test(p);
      const hasNumbers = /\d/.test(p);
      
      if (p.length < 8 || !hasLetters || !hasNumbers) {
        setAuthError("Password must be at least 8 characters long and contain both letters and numbers.");
        return;
      }
    }

    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup'

    try {
      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      })
      const data = await response.json()

      if (!response.ok) {
        setAuthError(data.detail || "Authentication failed")
        return
      }

      // --- THE NEW SIGNUP FLOW ---
      if (authMode === 'signup') {
        // 1. Show success message
        setAuthSuccess("Account created successfully! Please log in.")
        // 2. Switch to login mode
        setAuthMode('login')
        // 3. Clear the password field for security
        setAuthForm({ ...authForm, password: '' })
      } else {
        // If they were logging in, let them in!
        setCurrentUser(data) 
      }
      
    } catch (error) {
      setAuthError("Backend server is not running.")
    }
  }

  // --- RENDER LOGIN/SIGNUP SCREEN ---
  if (!currentUser) {
    return (
      <div style={{ padding: '4rem 2rem', fontFamily: 'sans-serif', maxWidth: '500px', margin: '0 auto' }}>
        <div style={cardStyle}>
          <h2 style={{ textAlign: 'center', color: '#333', fontSize: '28px', marginBottom: '20px' }}>⚡ EV Hub {authMode === 'login' ? 'Login' : 'Signup'}</h2>
          
          {/* New Success Message Box */}
          {authSuccess && <div style={{ color: '#0f5132', background: '#d1e7dd', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontSize: '15px', textAlign: 'center' }}>{authSuccess}</div>}
          
          {/* Error Message Box */}
          {authError && <div style={{ color: '#721c24', background: '#f8d7da', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontSize: '15px', textAlign: 'center' }}>{authError}</div>}
          
          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <input 
              type="text" placeholder="Username" required
              value={authForm.username} onChange={e => setAuthForm({...authForm, username: e.target.value})}
              style={inputStyle}
            />
            <input 
              type="password" placeholder="Password" required
              value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})}
              style={inputStyle}
            />
            {authMode === 'signup' && <small style={{ color: '#666', marginTop: '-10px' }}>* Minimum 8 characters, must include letters & numbers.</small>}
            <button type="submit" style={primaryButtonStyle}>
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '25px', color: '#666', fontSize: '16px' }}>
            {authMode === 'login' ? "New here?" : "Already have an account?"} 
            <span onClick={() => {setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(''); setAuthSuccess('');}} style={{ color: '#2563eb', cursor: 'pointer', marginLeft: '8px', fontWeight: 'bold' }}>
              {authMode === 'login' ? "Sign up now" : "Log in"}
            </span>
          </p>
        </div>
      </div>
    )
  }

  // --- RENDER MAIN DASHBOARD ---
  // ... (Leave the rest of your file exactly as it is from here down!)

  // --- RENDER MAIN DASHBOARD ---
 // --- RENDER MAIN DASHBOARD ---
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto', color: '#111827' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', borderBottom: '2px solid #eee', paddingBottom: '20px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '32px' }}>⚡ EV Charging Hub</h1>
          <span style={{ fontSize: '16px', color: '#666' }}>Active User: <strong style={{ color: '#333' }}>{currentUser.username}</strong></span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: '#059669', fontWeight: 'bold', fontSize: '24px' }}>${currentUser.wallet_balance.toFixed(2)}</div>
          <button onClick={() => setCurrentUser(null)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '14px', padding: '5px 0', fontWeight: 'bold' }}>Logout</button>
        </div>
      </header>
      
      <nav style={{ display: 'flex', gap: '15px', marginBottom: '30px', justifyContent: 'center' }}>
        <button onClick={() => setActiveTab('finder')} style={tabStyle(activeTab === 'finder')}>📍 Find Stations</button>
        <button onClick={() => setActiveTab('simulator')} style={tabStyle(activeTab === 'simulator')}>🔋 Simulator</button>
        <button onClick={() => setActiveTab('calculator')} style={tabStyle(activeTab === 'calculator')}>🧮 Calculator</button>
      </nav>

      <main style={{ marginTop: '20px' }}>
        {activeTab === 'finder' && <StationFinder />}
        {activeTab === 'simulator' && <ChargingSimulator currentUser={currentUser} />}
        {activeTab === 'calculator' && <Calculator />}
      </main>
    </div>
  )
}

// --- SUB-COMPONENT: STATION FINDER ---
function StationFinder() {
  const [placeName, setPlaceName] = useState("Bengaluru") 
  const [stations, setStations] = useState([])
  const [loading, setLoading] = useState(false)

  const findStations = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:8000/api/chargers/nearby', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ place_name: placeName })
      })
      const data = await response.json()
      setStations(data)
    } catch (error) { console.error(error) }
    setLoading(false)
  }

  return (
    <div style={cardStyle}>
      <h2 style={{ marginBottom: '20px' }}>Find Nearby Chargers</h2>
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
        <input 
          type="text" value={placeName} onChange={e => setPlaceName(e.target.value)} 
          placeholder="Try Bengaluru, Mysuru, or Chennai"
          style={{ ...inputStyle, flex: 1 }}
        />
        <button onClick={findStations} disabled={loading} style={{ ...primaryButtonStyle, width: '150px' }}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <div style={{ display: 'grid', gap: '15px' }}>
        {stations.map(station => (
          <div key={station.id} style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '18px', color: '#111827' }}>{station.name}</div>
              <div style={{ fontSize: '15px', color: '#6b7280', marginTop: '5px' }}>{station.distance_km} km away • {station.charge_rate_kw}kW Capacity</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#059669' }}>${station.cost_per_kwh}/kWh</div>
              <div style={{ fontSize: '14px', color: station.status === 'Available' ? '#059669' : '#dc2626', fontWeight: 'bold', marginTop: '5px' }}>● {station.status}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- SUB-COMPONENT: CHARGING SIMULATOR ---
function ChargingSimulator({ currentUser }) {
  const [sessionId, setSessionId] = useState(null)
  const [sessionData, setSessionData] = useState(null)

  useEffect(() => {
    let interval;
    if (sessionId) {
      interval = setInterval(async () => {
        const res = await fetch(`http://localhost:8000/api/sessions/${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          setSessionData(data)
          if (data.status !== "ACTIVE") clearInterval(interval)
        }
      }, 2000)
    }
    return () => clearInterval(interval)
  }, [sessionId])

  const startSession = async () => {
    const res = await fetch(`http://localhost:8000/api/sessions/start?user_id=${currentUser.user_id}&station_id=s1`, { method: 'POST' })
    const data = await res.json()
    setSessionId(data.session.id)
    setSessionData(data.session)
  }

  const stopSession = async () => {
    if (!sessionId) return; // Prevent double clicks
    await fetch(`http://localhost:8000/api/sessions/stop/${sessionId}`, { method: 'POST' })
    
    // FIX: Clear the ID to stop polling, but update the local data so the UI switches to 'COMPLETED'
    setSessionId(null)
    setSessionData(prev => ({ ...prev, status: "COMPLETED" }))
  }

  return (
    <div style={cardStyle}>
      <h2 style={{ marginBottom: '20px' }}>Live Session Simulator</h2>
      {!sessionData || sessionData.status !== "ACTIVE" ? (
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ color: '#6b7280', fontSize: '18px', marginBottom: '30px' }}>
            {sessionData?.status === "COMPLETED" ? "Session finished! Ready for another charge?" : "No active session. Ready to charge at Downtown Fast Charger?"}
          </p>
          <button onClick={startSession} style={{ ...primaryButtonStyle, background: '#059669', width: 'auto', padding: '15px 40px', fontSize: '18px' }}>
            Start Charging Session
          </button>
        </div>
      ) : (
        <div style={{ background: '#f0fdf4', padding: '30px', borderRadius: '16px', border: '2px solid #34d399' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <span style={{ fontSize: '20px' }}>Status: <strong style={{ color: '#059669', letterSpacing: '1px' }}>{sessionData.status}</strong></span>
            <button onClick={stopSession} style={{ color: '#dc2626', background: '#fee2e2', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
              Stop Session
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
            <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #d1fae5', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <div style={{ color: '#6b7280', fontSize: '16px', marginBottom: '10px' }}>Energy Delivered</div>
              <div style={{ fontSize: '42px', fontWeight: 'bold', color: '#111827' }}>{sessionData.kwh_delivered.toFixed(3)} <span style={{ fontSize: '20px', color: '#6b7280' }}>kWh</span></div>
            </div>
            <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #d1fae5', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <div style={{ color: '#6b7280', fontSize: '16px', marginBottom: '10px' }}>Total Cost</div>
              <div style={{ fontSize: '42px', fontWeight: 'bold', color: '#111827' }}>${sessionData.cost_incurred.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// --- SUB-COMPONENT: CALCULATOR ---
function Calculator() {
  const [calc, setCalc] = useState({ battery_capacity_kwh: 60, current_percentage: 20, target_percentage: 80, charge_rate_kw: 50, cost_per_kwh: 0.45 })
  const [result, setResult] = useState(null)

  const handleCalculate = async () => {
    const res = await fetch('http://localhost:8000/api/chargers/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(calc)
    })
    setResult(await res.json())
  }

  return (
    <div style={cardStyle}>
      <h2 style={{ marginBottom: '30px' }}>Charging Calculator</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '30px' }}>
        <label style={labelStyle}>Battery Capacity (kWh) <input type="number" value={calc.battery_capacity_kwh} onChange={e => setCalc({...calc, battery_capacity_kwh: parseFloat(e.target.value)})} style={inputStyle} /></label>
        <label style={labelStyle}>Current Battery % <input type="number" value={calc.current_percentage} onChange={e => setCalc({...calc, current_percentage: parseFloat(e.target.value)})} style={inputStyle} /></label>
        <label style={labelStyle}>Target Battery % <input type="number" value={calc.target_percentage} onChange={e => setCalc({...calc, target_percentage: parseFloat(e.target.value)})} style={inputStyle} /></label>
        <label style={labelStyle}>Station Charge Rate (kW) <input type="number" value={calc.charge_rate_kw} onChange={e => setCalc({...calc, charge_rate_kw: parseFloat(e.target.value)})} style={inputStyle} /></label>
      </div>
      <button onClick={handleCalculate} style={{ ...primaryButtonStyle, fontSize: '18px' }}>Calculate Estimate</button>
      
      {result && (
        <div style={{ marginTop: '30px', padding: '25px', background: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe', display: 'flex', justifyContent: 'space-around' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#3b82f6', fontSize: '16px', marginBottom: '5px' }}>Estimated Time</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{result.estimated_time_hours} hours</div>
          </div>
          <div style={{ width: '1px', background: '#bfdbfe' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#3b82f6', fontSize: '16px', marginBottom: '5px' }}>Total Cost</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold' }}>${result.total_cost}</div>
          </div>
        </div>
      )}
    </div>
  )
}

// --- SHARED STYLES ---
const tabStyle = (isActive) => ({
  padding: '12px 30px',
  cursor: 'pointer',
  background: isActive ? '#111827' : '#fff',
  color: isActive ? '#fff' : '#4b5563',
  border: '1px solid #d1d5db',
  borderRadius: '30px',
  fontSize: '16px',
  fontWeight: isActive ? 'bold' : 'normal',
  transition: 'all 0.2s ease',
  boxShadow: isActive ? '0 4px 6px rgba(0,0,0,0.1)' : 'none'
})

const cardStyle = {
  background: '#fff',
  padding: '40px',
  borderRadius: '16px',
  boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
  border: '1px solid #f3f4f6'
}

const inputStyle = {
  padding: '14px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '16px',
  width: '100%',
  boxSizing: 'border-box'
}

const primaryButtonStyle = {
  padding: '14px',
  background: '#2563eb',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: '16px',
  width: '100%',
  transition: 'background 0.2s ease'
}

const labelStyle = {
  display: 'flex',
  flexDirection: 'column',
  fontSize: '15px',
  color: '#4b5563',
  fontWeight: 'bold',
  gap: '8px'
}

export default App