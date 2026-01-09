import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  Scan,
  ShieldAlert,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Activity,
  Cpu,
  Wifi,
  Hexagon,
  ChevronRight
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Mission Control', color: 'text-blue-400', glow: 'shadow-blue-500/20' },
  { path: '/dashboard/vulnerabilities', icon: ShieldAlert, label: 'Threat Radar', color: 'text-red-400', glow: 'shadow-red-500/20' },
  { path: '/dashboard/scan/proj-1', icon: Scan, label: 'Active Scans', color: 'text-yellow-400', glow: 'shadow-yellow-500/20' },
  { path: '/dashboard/report/scan-1', icon: FileText, label: 'Intel Reports', color: 'text-purple-400', glow: 'shadow-purple-500/20' },
  { path: '/dashboard/settings', icon: Settings, label: 'System Config', color: 'text-emerald-400', glow: 'shadow-emerald-500/20' },
]

export default function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, clearAuth } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [scrambleText, setScrambleText] = useState('SYSTEM ONLINE')

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  // Effect for random "scramble" text in the header
  useEffect(() => {
    const texts = ['SYSTEM ONLINE', 'ENCRYPTED', 'MONITORING', 'SECURE_NET']
    let i = 0
    const interval = setInterval(() => {
      setScrambleText(texts[i])
      i = (i + 1) % texts.length
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary/30 font-sans">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen w-72 bg-zinc-950/90 border-r border-white/5 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 flex flex-col',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Animated Background Overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-purple-500/5 pointer-events-none" />

        {/* Header Section */}
        <div className="relative h-20 flex items-center px-6 border-b border-white/5 overflow-hidden">
          {/* Scanning Line Effect */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-scan-slow" />

          <div className="flex items-center gap-3 z-10 w-full">
            <div className="relative group cursor-pointer">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zinc-800 to-black border border-white/10 flex items-center justify-center shadow-lg group-hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-shadow duration-300">
                <Hexagon className="h-6 w-6 text-primary group-hover:rotate-180 transition-transform duration-700 ease-in-out" />
              </div>
              <div className="absolute -right-1 -top-1 w-3 h-3 bg-red-500 rounded-full border-2 border-black animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-black text-xl tracking-wider text-white bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                SENTINEL
              </span>
              <span className="text-[10px] font-mono text-primary/80 tracking-[0.2em] animate-pulse">
                {scrambleText}
              </span>
            </div>
          </div>

          <Button variant="ghost" size="icon" className="lg:hidden ml-auto text-zinc-400" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 py-8 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          <div className="px-4 mb-4 text-xs font-mono text-zinc-600 uppercase tracking-widest">
            Main Console
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <motion.button
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  key={item.path}
                  onClick={() => {
                    navigate(item.path)
                    setSidebarOpen(false)
                  }}
                  className={cn(
                    'w-full flex items-center group relative px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 border border-transparent overflow-hidden',
                    isActive
                      ? 'bg-white/5 border-white/10 text-white'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  {/* Active State Indicators */}
                  {isActive && (
                    <>
                      <div className={cn("absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-current to-transparent opacity-80", item.color.replace('text-', 'bg-'))} />
                      <div className={cn("absolute inset-0 opacity-10", item.color.replace('text-', 'bg-'))} />
                    </>
                  )}

                  {/* Icon with specific color */}
                  <item.icon
                    className={cn(
                      'h-5 w-5 mr-3 transition-colors duration-300',
                      isActive ? item.color : 'text-zinc-500 group-hover:text-zinc-300'
                    )}
                  />

                  {/* Label */}
                  <span className="relative z-10 tracking-wide">{item.label}</span>

                  {/* Hover Arrow */}
                  {!isActive && (
                    <ChevronRight className="h-4 w-4 ml-auto opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-zinc-600" />
                  )}
                </motion.button>
              )
            })}
          </nav>

          {/* Decorative System Graph Area */}
          <div className="mt-8 px-4">
            <div className="rounded-lg border border-white/5 bg-black/20 p-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-white/10" />
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] text-zinc-500 font-mono">NET_TRAFFIC</span>
                <Wifi className="h-3 w-3 text-emerald-500/50" />
              </div>
              <div className="flex gap-1 h-8 items-end">
                {[40, 70, 45, 90, 60, 80, 50, 75, 45, 65].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/40 transition-colors rounded-sm"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* User Footer Section */}
        <div className="p-4 border-t border-white/5 bg-black/20 relative">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Uplink Status */}
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono text-emerald-500/80 tracking-widest">UPLINK_SECURE</span>
            </div>
            <Cpu className="h-3 w-3 text-zinc-600" />
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
            <div className="relative">
              <div className="h-9 w-9 rounded-md bg-gradient-to-tr from-zinc-800 to-zinc-700 border border-white/10 flex items-center justify-center overflow-hidden">
                <span className="font-bold text-xs text-white group-hover:scale-110 transition-transform">{user?.name?.charAt(0) || 'U'}</span>
              </div>
              <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-zinc-900 rounded-full flex items-center justify-center border border-white/10">
                <Activity className="h-2 w-2 text-primary" />
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-zinc-500 truncate font-mono">{user?.role === 'admin' ? 'L5_ADMINISTRATOR' : 'OPERATOR'}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all duration-200" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="lg:pl-72 transition-all duration-300">
        <main className="min-h-screen relative">
          {/* Top Header Overlay for Breadcrumbs/Actions (Keeping it minimal as requested by new design) */}
          <header className="sticky top-0 z-30 h-16 flex items-center justify-between px-6 border-b border-white/5 bg-background/80 backdrop-blur-md">
            <div className="flex items-center gap-4 lg:hidden">
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5 text-white" />
              </Button>
              <span className="font-bold text-white">Sentinel Red</span>
            </div>

            {/* Right side header actions can go here */}
            <div className="ml-auto flex items-center gap-4">
              {/* Placeholder for future header actions or breadcrumbs */}
            </div>
          </header>

          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
