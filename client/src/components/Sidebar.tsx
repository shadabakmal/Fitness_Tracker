import { Activity, Home, MoonIcon, PersonStanding, SunIcon, User, Utensils } from "lucide-react"
import { NavLink } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"

export const Sidebar = () => {
  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/food", label: "Food", icon: Utensils },
    { path: "/activity", label: "Activity", icon: Activity },
    { path: "/profile", label: "Profile", icon: User },
  ]

  const { theme, toggleTheme } = useTheme()

  return (
    <nav className="hidden lg:flex flex-col w-64 min-h-screen bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-6 transition-colors duration-200">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
          <PersonStanding className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">FitTrack</h1>
      </div>

      <div className="flex-1 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800"
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-base">{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => {
            console.log("[Sidebar] toggleTheme clicked")
            toggleTheme()
          }}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          {theme === "light" ? (
            <MoonIcon className="w-5 h-5" />
          ) : (
            <SunIcon className="w-5 h-5" />
          )}
          <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
        </button>
      </div>
    </nav>
  )
}
