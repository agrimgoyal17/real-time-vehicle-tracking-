import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Bus } from 'lucide-react'

export default function Sidebar({ links }) {
  const { user } = useAuth()

  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col gap-2 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-screen p-4">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-2 mb-4 pt-2">
        <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shadow">
          <Bus size={18} className="text-white" />
        </div>
        <div>
          <p className="font-black text-primary-600 dark:text-primary-400 text-sm leading-none">RTVTBS</p>
          <p className="text-[10px] text-slate-400 capitalize">{user?.role} Panel</p>
        </div>
      </div>

      {/* User info */}
      <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl mb-2">
        <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="overflow-hidden">
          <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{user?.name}</p>
          <p className="text-xs text-slate-500 truncate">{user?.email}</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1 mt-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
