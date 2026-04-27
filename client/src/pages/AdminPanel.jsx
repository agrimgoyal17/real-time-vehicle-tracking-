import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import StatCard from '../components/StatCard'
import API from '../utils/api'
import toast from 'react-hot-toast'
import {
  Users, Bus, BookOpen, DollarSign, Plus, Trash2,
  Edit3, Eye, Route, X, Loader2, RefreshCw, ShieldCheck
} from 'lucide-react'

// ── Modal: Add / Edit Vehicle ──────────────────────────────────────
function VehicleModal({ vehicle, onClose, onSave }) {
  const [form, setForm] = useState(vehicle || {
    vehicleNumber: '', type: 'bus', driverName: '', driverPhone: '',
    route: '', totalSeats: 40, availableSeats: 40, fare: 150,
  })
  const [saving, setSaving] = useState(false)
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault(); setSaving(true)
    try {
      if (vehicle) await API.put(`/vehicles/${vehicle._id}`, form)
      else await API.post('/vehicles', form)
      toast.success(vehicle ? 'Vehicle updated!' : 'Vehicle added!')
      onSave()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-800 dark:text-white">{vehicle ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-5 grid grid-cols-2 gap-3">
          {[
            { name:'vehicleNumber', label:'Vehicle Number', full:false },
            { name:'type', label:'Type', type:'select', opts:['bus','minibus','van','auto'], full:false },
            { name:'driverName', label:'Driver Name', full:false },
            { name:'driverPhone', label:'Driver Phone', full:false },
            { name:'route', label:'Route', full:true },
            { name:'totalSeats', label:'Total Seats', type:'number', full:false },
            { name:'availableSeats', label:'Available Seats', type:'number', full:false },
            { name:'fare', label:'Fare (₹)', type:'number', full:false },
          ].map(f => (
            <div key={f.name} className={f.full ? 'col-span-2' : ''}>
              <label className="label">{f.label}</label>
              {f.type === 'select' ? (
                <select name={f.name} value={form[f.name]} onChange={handle} className="input-field capitalize">
                  {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input name={f.name} type={f.type || 'text'} value={form[f.name]} onChange={handle}
                  required className="input-field" />
              )}
            </div>
          ))}
          <div className="col-span-2 flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <Loader2 size={15} className="animate-spin" /> : null}
              {saving ? 'Saving...' : vehicle ? 'Update' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Admin Panel ────────────────────────────────────────────────
export default function AdminPanel() {
  const [stats, setStats] = useState(null)
  const [vehicles, setVehicles] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('dashboard')
  const [modal, setModal] = useState(null) // null | 'add' | vehicle-obj
  const [deleting, setDeleting] = useState(null)

  const loadAll = async () => {
    try {
      const [s, v, b] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/vehicles'),
        API.get('/bookings/user/all').catch(() => ({ data: [] })),
      ])
      setStats(s.data)
      setVehicles(v.data)
      setBookings(b.data)
    } catch { toast.error('Failed to load admin data') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadAll() }, [])

  const deleteVehicle = async id => {
    if (!confirm('Delete this vehicle permanently?')) return
    setDeleting(id)
    try {
      await API.delete(`/vehicles/${id}`)
      toast.success('Vehicle deleted')
      loadAll()
    } catch { toast.error('Delete failed') }
    finally { setDeleting(null) }
  }

  const TABS = [
    { id: 'dashboard', label: 'Dashboard', icon: ShieldCheck },
    { id: 'vehicles', label: 'Vehicles', icon: Bus },
    { id: 'bookings', label: 'Bookings', icon: BookOpen },
  ]

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading admin panel..." /></div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      {/* Modal */}
      {modal !== null && (
        <VehicleModal
          vehicle={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); loadAll() }}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
              <ShieldCheck size={26} className="text-primary-600" /> Admin Panel
            </h1>
            <p className="text-slate-500 text-sm mt-1">Manage vehicles, bookings, and monitor the system</p>
          </div>
          <button onClick={loadAll} className="btn-secondary flex items-center gap-2 text-sm !px-3 !py-2">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6 w-fit">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? 'bg-white dark:bg-slate-700 shadow text-primary-600 dark:text-primary-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
              <t.icon size={15} />{t.label}
            </button>
          ))}
        </div>

        {/* ─── Dashboard Tab ─────────────────────────────── */}
        {tab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard icon={Users} label="Total Users" value={stats?.totalUsers ?? 0} color="blue" />
              <StatCard icon={Bus} label="Total Vehicles" value={stats?.totalVehicles ?? vehicles.length} color="green" />
              <StatCard icon={BookOpen} label="Total Bookings" value={stats?.totalBookings ?? 0} color="orange" />
              <StatCard icon={DollarSign} label="Total Revenue" value={`₹${stats?.totalRevenue ?? 0}`} color="purple" />
            </div>

            {/* Recent Vehicles */}
            <div className="card">
              <h2 className="font-bold text-slate-800 dark:text-white mb-4">Recent Vehicles</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicles.slice(0, 6).map(v => (
                  <div key={v._id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 shrink-0">
                      <Bus size={18} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-sm text-slate-800 dark:text-white truncate">{v.vehicleNumber}</p>
                      <p className="text-xs text-slate-500 truncate">{v.route}</p>
                      <p className="text-xs text-emerald-600">{v.availableSeats} seats free</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── Vehicles Tab ──────────────────────────────── */}
        {tab === 'vehicles' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Bus size={18} className="text-primary-600" /> Vehicles ({vehicles.length})
              </h2>
              <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2 text-sm !px-4 !py-2">
                <Plus size={15} /> Add Vehicle
              </button>
            </div>
            <div className="card !p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      {['#','Number','Type','Driver','Route','Seats','Fare','Actions'].map(h => (
                        <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {vehicles.length === 0 && (
                      <tr><td colSpan={8} className="text-center py-12 text-slate-400">No vehicles yet. Add one!</td></tr>
                    )}
                    {vehicles.map((v, i) => (
                      <tr key={v._id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4 text-slate-500">{i+1}</td>
                        <td className="py-3 px-4 font-bold">{v.vehicleNumber}</td>
                        <td className="py-3 px-4 capitalize">{v.type}</td>
                        <td className="py-3 px-4">{v.driverName}</td>
                        <td className="py-3 px-4 max-w-36 truncate">{v.route}</td>
                        <td className="py-3 px-4">
                          <span className={`badge text-[10px] ${v.availableSeats > 0 ? 'badge-success' : 'badge-danger'}`}>
                            {v.availableSeats}/{v.totalSeats}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-primary-600">₹{v.fare}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => setModal(v)} className="p-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 transition" title="Edit">
                              <Edit3 size={14} />
                            </button>
                            <button onClick={() => deleteVehicle(v._id)} disabled={deleting === v._id}
                              className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 transition" title="Delete">
                              {deleting === v._id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─── Bookings Tab ──────────────────────────────── */}
        {tab === 'bookings' && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-primary-600" /> All Bookings ({bookings.length})
            </h2>
            <div className="card !p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      {['#','Booking ID','Vehicle','Seats','Amount','Status','Refund','Date'].map(h => (
                        <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.length === 0 && (
                      <tr><td colSpan={8} className="text-center py-12 text-slate-400">No bookings found</td></tr>
                    )}
                    {bookings.map((b, i) => (
                      <tr key={b._id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <td className="py-3 px-4 text-slate-500">{i+1}</td>
                        <td className="py-3 px-4 font-mono text-xs">{b._id?.slice(-10)}</td>
                        <td className="py-3 px-4 font-semibold">{b.vehicleId?.vehicleNumber || '—'}</td>
                        <td className="py-3 px-4">{b.seatNumbers?.join(', ')}</td>
                        <td className="py-3 px-4 font-bold text-primary-600">₹{b.amount}</td>
                        <td className="py-3 px-4">
                          <span className={`badge text-[10px] ${b.status==='confirmed'?'badge-success':b.status==='cancelled'?'badge-danger':'badge-warning'}`}>{b.status}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`badge text-[10px] ${b.refundStatus==='completed'?'badge-success':b.refundStatus==='pending'?'badge-warning':'badge-info'}`}>{b.refundStatus||'N/A'}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-xs whitespace-nowrap">{new Date(b.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
