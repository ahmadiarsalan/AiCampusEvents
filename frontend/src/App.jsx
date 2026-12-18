import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { CalendarDays, Bell, Search, User, LayoutDashboard, LogOut, Plus, MapPin, Clock, Users, Moon, Sun, CheckCircle2 } from 'lucide-react'
import './App.css'

axios.defaults.baseURL = 'http://localhost:5000'
axios.defaults.withCredentials = true

function Shell({ user, setUser, children }) {
  const [dark, setDark] = useState(false)
  const [count, setCount] = useState(0)
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    if (user) axios.get('/api/notifications/unread-count').then(r => setCount(r.data.count)).catch(() => {})
  }, [user])
  const logout = async () => { await axios.post('/api/auth/logout'); setUser(null) }
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/"><span className="brand-mark"><CalendarDays size={20}/></span>Campus Events</Link>
        <nav>
          <Link to="/events">Events</Link>
          {user && <Link to="/dashboard">Dashboard</Link>}
          {user?.role === 'administrator' && <Link to="/admin">Admin</Link>}
        </nav>
        <div className="top-actions">
          <button className="icon-button" onClick={() => setDark(v => !v)} aria-label="Toggle theme">{dark ? <Sun/> : <Moon/>}</button>
          {user ? <>
            <Link className="icon-button notification" to="/notifications"><Bell/><span>{count}</span></Link>
            <button className="avatar" title={user.name}>{user.name[0]}</button>
            <button className="icon-button" onClick={logout} aria-label="Log out"><LogOut/></button>
          </> : <><Link className="button ghost" to="/login">Log in</Link><Link className="button" to="/register">Get started</Link></>}
        </div>
      </header>
      <main>{children}</main>
    </div>
  )
}

function Landing() {
  return <section className="hero-section">
    <div className="hero-copy">
      <span className="eyebrow">Your campus, connected</span>
      <h1>Discover experiences that make campus life memorable.</h1>
      <p>Find events, meet people and secure your place in the moments that matter.</p>
      <div className="hero-actions"><Link className="button large" to="/events">Explore events</Link><Link className="button ghost large" to="/register">Create account</Link></div>
    </div>
    <div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="event-float"><CalendarDays/><div><b>Next on campus</b><span>Discover what's happening</span></div></div></div>
  </section>
}

function Auth({ mode, setUser }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const r = await axios.post(endpoint, form)
      setUser(r.data.user)
      navigate('/dashboard')
    } catch (e) { setError(e.response?.data?.message || 'Unable to continue') }
  }
  return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
    <span className="brand-mark"><CalendarDays/></span>
    <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
    <p>{mode === 'login' ? 'Sign in to manage your events.' : 'Join the campus community.'}</p>
    {mode === 'register' && <label>Full name<input required value={form.name} onChange={e => setForm({...form,name:e.target.value})}/></label>}
    <label>Email address<input type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label>
    <label>Password<input type="password" required minLength={mode === 'register' ? 8 : 1} value={form.password} onChange={e => setForm({...form,password:e.target.value})}/></label>
    {error && <div className="alert-error">{error}</div>}
    <button className="button full" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
    <small>{mode === 'login' ? 'New here?' : 'Already have an account?' } <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create account' : 'Sign in'}</Link></small>
  </form></div>
}

function Events({ user, setUser }) {
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [toast, setToast] = useState('')
  const load = () => axios.get('/api/events', { params: { search, category } }).then(r => setEvents(r.data))
  useEffect(load, [category])
  const register = async id => {
    if (!user) { setToast('Please sign in to register'); return }
    try { await axios.post(`/api/events/${id}/register`); setToast('Registration updated'); load() }
    catch (e) { setToast(e.response?.data?.message || 'Unable to register') }
  }
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">Explore</span><h1>Campus events</h1></div></div>
    <div className="filter-row"><div className="search-box"><Search/><input placeholder="Search events" value={search} onChange={e => setSearch(e.target.value)} onKeyUp={e => e.key === 'Enter' && load()}/></div>
      <select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option><option>Academic</option><option>Sports</option><option>Social</option><option>Arts</option><option>Career</option></select></div>
    {toast && <div className="toast" onClick={() => setToast('')}>{toast}</div>}
    <div className="event-grid">{events.map(event => <article className="event-card" key={event.id}>
      <div className="event-image"><span>{event.category}</span><CalendarDays/></div>
      <div className="event-body"><h3>{event.title}</h3><p>{event.description || 'Join the campus community for this event.'}</p>
        <div className="event-meta"><span><Clock/> {new Date(event.start_at).toLocaleString()}</span><span><MapPin/> {event.location || 'Campus'}</span></div>
        <div className="capacity"><span><Users/> {event.confirmed_count}/{event.capacity} seats</span>{event.waitlist_count > 0 && <span>{event.waitlist_count} waitlisted</span>}</div>
        <button className="button full" onClick={() => register(event.id)}>{event.confirmed_count >= event.capacity ? 'Join waitlist' : 'Register'}</button>
      </div>
    </article>)}</div>
  </div>
}

function Dashboard({ user }) {
  const [registrations, setRegistrations] = useState([])
  useEffect(() => { axios.get('/api/events/mine/registrations').then(r => setRegistrations(r.data)).catch(() => {}) }, [])
  const cancel = async id => { await axios.delete(`/api/events/${id}/register`); setRegistrations(v => v.map(r => r.event_id === id ? {...r,status:'cancelled'} : r)) }
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">Student dashboard</span><h1>Welcome, {user?.name}</h1></div><Link className="button" to="/events">Browse events</Link></div>
    <div className="stats-grid"><Stat icon={<CalendarDays/>} label="Registrations" value={registrations.filter(r => r.status === 'confirmed').length}/><Stat icon={<Clock/>} label="Waitlisted" value={registrations.filter(r => r.status === 'waitlisted').length}/><Stat icon={<CheckCircle2/>} label="Attended" value={registrations.filter(r => r.status === 'cancelled').length}/></div>
    <section className="content-card"><div className="card-heading"><h2>My registrations</h2></div>
      {registrations.length === 0 ? <div className="empty-state">No registrations yet. <Link to="/events">Explore events</Link></div> : registrations.map(r => <div className="registration-row" key={r.id}>
        <div className="mini-event"><CalendarDays/></div><div className="registration-info"><h3>{r.title}</h3><span>{new Date(r.start_at).toLocaleString()} · {r.location}</span></div>
        <span className={`status ${r.status}`}>{r.status}</span>{r.status !== 'cancelled' && <button className="button ghost" onClick={() => cancel(r.event_id)}>Cancel</button>}
      </div>)}
    </section>
  </div>
}

function Stat({ icon, label, value }) { return <div className="stat-card"><span className="stat-icon">{icon}</span><div><b>{value}</b><p>{label}</p></div></div> }

function Admin() {
  const [stats, setStats] = useState({})
  const [events, setEvents] = useState([])
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ title:'', description:'', category:'Academic', location:'', start_at:'', end_at:'', capacity:50 })
  const load = () => { axios.get('/api/events/admin/stats').then(r => setStats(r.data)); axios.get('/api/events/admin/all').then(r => setEvents(r.data)) }
  useEffect(load, [])
  const create = async e => { e.preventDefault(); await axios.post('/api/events', form); setShow(false); load() }
  const remove = async id => { await axios.delete(`/api/events/${id}`); load() }
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">Administration</span><h1>Event overview</h1></div><button className="button" onClick={() => setShow(true)}><Plus/> Create event</button></div>
    <div className="stats-grid admin-stats"><Stat icon={<CalendarDays/>} label="Total events" value={stats.totalEvents}/><Stat icon={<Users/>} label="Confirmed" value={stats.confirmed}/><Stat icon={<Clock/>} label="Waitlisted" value={stats.waitlisted}/><Stat icon={<LayoutDashboard/>} label="Full events" value={stats.fullEvents}/></div>
    <section className="content-card"><div className="card-heading"><h2>Manage events</h2></div>{events.map(e => <div className="registration-row" key={e.id}><div className="mini-event"><CalendarDays/></div><div className="registration-info"><h3>{e.title}</h3><span>{new Date(e.start_at).toLocaleString()} · {e.confirmed_count}/{e.capacity} confirmed</span></div><span className={`status ${e.status}`}>{e.status}</span>{e.status === 'scheduled' && <button className="button ghost danger" onClick={() => remove(e.id)}>Cancel</button>}</div>)}</section>
    {show && <div className="modal-backdrop" onClick={() => setShow(false)}><form className="modal-card" onClick={e => e.stopPropagation()} onSubmit={create}><h2>Create event</h2>
      <label>Title<input required value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></label>
      <div className="form-grid"><label>Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}><option>Academic</option><option>Sports</option><option>Social</option><option>Arts</option><option>Career</option></select></label><label>Capacity<input type="number" min="0" value={form.capacity} onChange={e => setForm({...form,capacity:Number(e.target.value)})}/></label></div>
      <label>Location<input value={form.location} onChange={e => setForm({...form,location:e.target.value})}/></label>
      <div className="form-grid"><label>Starts<input type="datetime-local" required value={form.start_at} onChange={e => setForm({...form,start_at:e.target.value})}/></label><label>Ends<input type="datetime-local" value={form.end_at} onChange={e => setForm({...form,end_at:e.target.value})}/></label></div>
      <label>Description<textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></label>
      <div className="modal-actions"><button type="button" className="button ghost" onClick={() => setShow(false)}>Cancel</button><button className="button" type="submit">Create event</button></div>
    </form></div>}
  </div>
}

function Notifications() {
  const [items,setItems] = useState([])
  const load = () => axios.get('/api/notifications').then(r => setItems(r.data))
  useEffect(load, [])
  const read = async id => { await axios.post(`/api/notifications/${id}/read`); load() }
  const readAll = async () => { await axios.post('/api/notifications/read-all'); load() }
  return <div className="page narrow"><div className="page-heading"><div><span className="eyebrow">Updates</span><h1>Notifications</h1></div><button className="button ghost" onClick={readAll}>Mark all read</button></div><section className="content-card">{items.map(n => <button className={`notification-row ${n.is_read ? '' : 'unread'}`} key={n.id} onClick={() => read(n.id)}><span className="notification-dot"/><div><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small></div></button>)}</section></div>
}

function App() {
  const [user,setUser] = useState(null)
  const [ready,setReady] = useState(false)
  useEffect(() => { axios.get('/api/auth/me').then(r => setUser(r.data.user)).catch(() => setUser(null)).finally(() => setReady(true)) }, [])
  if (!ready) return <div className="loading">Loading…</div>
  const protectedRoute = (node) => user ? node : <Navigate to="/login"/>
  const adminRoute = (node) => user?.role === 'administrator' ? node : <Navigate to="/dashboard"/>
  return <BrowserRouter><Shell user={user} setUser={setUser}>
    <Routes>
      <Route path="/" element={<Landing/>}/>
      <Route path="/events" element={<Events user={user}/>}/>
      <Route path="/login" element={<Auth mode="login" setUser={setUser}/>}/>
      <Route path="/register" element={<Auth mode="register" setUser={setUser}/>}/>
      <Route path="/dashboard" element={protectedRoute(<Dashboard user={user}/>)}/>
      <Route path="/admin" element={adminRoute(<Admin/>)} />
      <Route path="/notifications" element={protectedRoute(<Notifications/>)} />
      <Route path="*" element={<Navigate to="/"/>}/>
    </Routes>
  </Shell></BrowserRouter>
}

export default App
