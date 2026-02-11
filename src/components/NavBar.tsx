import { NavLink } from 'react-router-dom';
import { Home, Users, Settings } from 'lucide-react';

export function NavBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-4 py-2 safe-area-inset-bottom">
      <div className="max-w-2xl mx-auto flex items-center justify-around">
        <NavLink
          to="/host"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-4 py-2 text-xs transition-colors ${
              isActive ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
            }`
          }
        >
          <Home className="w-5 h-5" />
          <span>Review</span>
        </NavLink>

        <NavLink
          to="/prospects"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-4 py-2 text-xs transition-colors ${
              isActive ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
            }`
          }
        >
          <Users className="w-5 h-5" />
          <span>People</span>
        </NavLink>

        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-4 py-2 text-xs transition-colors ${
              isActive ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
            }`
          }
        >
          <Settings className="w-5 h-5" />
          <span>Admin</span>
        </NavLink>
      </div>
    </nav>
  );
}
