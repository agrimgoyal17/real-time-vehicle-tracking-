import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import {
  Bus, MapPin, CreditCard, Shield, Clock, Star,
  ArrowRight, Users, Route, BarChart3, ChevronRight, CheckCircle
} from 'lucide-react'

const features = [
  { icon: MapPin, title: 'Real-Time Tracking', desc: 'Track any vehicle live on the map with GPS precision and estimated arrival times.', color: 'blue' },
  { icon: Bus, title: 'Seat Booking', desc: 'Choose your seat visually from an interactive bus layout. Book in seconds.', color: 'green' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'Pay safely with our integrated payment gateway. Instant confirmation & receipts.', color: 'purple' },
  { icon: Shield, title: 'Safe & Reliable', desc: 'Verified drivers, background checks, and 24/7 customer support.', color: 'orange' },
  { icon: Clock, title: 'Live ETA', desc: 'Know exactly when your vehicle arrives with real-time ETA updates.', color: 'red' },
  { icon: Star, title: 'Rate & Review', desc: 'Rate your experience and help improve the service for everyone.', color: 'yellow' },
]

const stats = [
  { icon: Users, value: '10,000+', label: 'Active Users' },
  { icon: Bus, value: '500+', label: 'Vehicles' },
  { icon: Route, value: '200+', label: 'Routes' },
  { icon: BarChart3, value: '99.9%', label: 'Uptime' },
]

const colorMap = {
  blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  green: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
  orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  yellow: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
}

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="relative hero-gradient overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-white/30">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Live Tracking Available Now
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight mb-6">
            Real-Time Vehicle<br />
            <span className="text-blue-200">Tracking & Seat</span><br />
            Booking System
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Track buses live, book your seat in seconds, and travel smarter. Built as a final-year mini project demonstrating full-stack real-time web development.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              user.role === 'user' ? (
                <>
                  <Link
                    to="/search"
                    className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
                  >
                    <MapPin size={18} /> Search Vehicles
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 bg-white/20 backdrop-blur border border-white/40 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/30 transition-all duration-200"
                  >
                    My Bookings <ArrowRight size={18} />
                  </Link>
                </>
              ) : (
                <Link
                  to={user.role === 'admin' ? '/admin' : user.role === 'driver' ? '/driver' : '/dashboard'}
                  className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
                >
                  Go to Dashboard <ArrowRight size={18} />
                </Link>
              )
            ) : (
              <>
                <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200">
                  Get Started Free <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="inline-flex items-center gap-2 bg-white/20 backdrop-blur border border-white/40 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/30 transition-all duration-200">
                  Sign In <ChevronRight size={18} />
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-primary-600 dark:text-primary-400">
                <Icon size={22} />
              </div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">{value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-primary-600 dark:text-primary-400 font-bold text-sm uppercase tracking-widest">About This Project</span>
            <h2 className="section-title mt-2 mb-4">A Final Year Mini<br />Project in Transport Tech</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              The Real-Time Vehicle Tracking and Seat Booking System is a comprehensive full-stack web application that demonstrates modern web development capabilities including real-time communication, interactive maps, payment processing, and role-based authentication.
            </p>
            <ul className="space-y-3">
              {['Full-stack MERN Application', 'Real-time Socket.io Communication', 'Interactive Leaflet Maps', 'JWT Authentication & Role-Based Access', 'Responsive & Modern UI with Tailwind'].map(item => (
                <li key={item} className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <CheckCircle size={18} className="text-emerald-500 shrink-0" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'React.js', desc: 'Frontend Framework' },
              { label: 'Node.js', desc: 'Backend Runtime' },
              { label: 'MongoDB', desc: 'Database' },
              { label: 'Socket.io', desc: 'Real-time Engine' },
              { label: 'Leaflet', desc: 'Map Integration' },
              { label: 'JWT', desc: 'Authentication' },
            ].map(t => (
              <div key={t.label} className="card text-center">
                <p className="font-bold text-primary-600 dark:text-primary-400">{t.label}</p>
                <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-slate-100 dark:bg-slate-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-primary-600 dark:text-primary-400 font-bold text-sm uppercase tracking-widest">Features</span>
            <h2 className="section-title mt-2">Everything You Need</h2>
            <p className="section-subtitle mt-3 max-w-xl mx-auto">A complete transport management solution with all the features you'd expect from a production system.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card-hover group">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${colorMap[color]} group-hover:scale-110 transition-transform`}>
                  <Icon size={22} />
                </div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">{title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hero-gradient py-20 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-black mb-4">Ready to Travel Smarter?</h2>
          <p className="text-blue-100 mb-8 text-lg">Join thousands of passengers who track, book, and travel with confidence.</p>
          {!user && (
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-10 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200">
              Create Free Account <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 py-10 text-center text-sm">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Bus size={18} className="text-primary-400" />
          <span className="font-black text-white text-lg">RTVTBS</span>
        </div>
        <p>Real-Time Vehicle Tracking & Seat Booking System</p>
        <p className="mt-1 text-slate-600">Final Year Mini Project © 2026 | Built with React · Node.js · MongoDB · Socket.io</p>
      </footer>
    </div>
  )
}
