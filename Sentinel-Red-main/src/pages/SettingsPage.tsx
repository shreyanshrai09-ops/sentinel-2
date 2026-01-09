import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services/authService'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Settings, User, Key, Shield, Loader2, Save, Eye, EyeOff, Activity, AlertTriangle, Smartphone, Lock, LogOut, Sparkles, Fingerprint } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')
  const [accentColor, setAccentColor] = useState('blue')
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  })
  const [apiKeys, setApiKeys] = useState({
    current: 'sk_live_92834092384092384',
    new: '',
  })
  const [showApiKey, setShowApiKey] = useState(false)

  // Simulated System Stats
  const [systemStats, setSystemStats] = useState({
    cpu: 12,
    memory: 45,
    storage: 68
  })

  useEffect(() => {
    // Load settings from localStorage
    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    setDarkMode(savedDarkMode)

    // Simulate ticking stats
    const interval = setInterval(() => {
      setSystemStats({
        cpu: Math.floor(Math.random() * (30 - 10) + 10),
        memory: Math.floor(Math.random() * (50 - 40) + 40),
        storage: 68
      })
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      updateUser({ name: formData.name, email: formData.email })
      toast({ title: 'Success', description: 'Identity matrix updated.' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to update profile', variant: 'destructive' })
    } finally {
      setTimeout(() => setLoading(false), 1000)
    }
  }



  const handleLogout = async () => {
    try {
      await authService.logout()
      navigate('/login')
    } catch (error) {
      navigate('/login')
    }
  }

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', newDarkMode.toString())
    document.documentElement.classList.toggle('dark', newDarkMode)
    toast({ title: 'Visuals Updated', description: `Switched to ${newDarkMode ? 'dark' : 'light'} mode` })
  }

  if (!user) return <div className="space-y-6"><Skeleton className="h-10 w-64" /><Skeleton className="h-96 w-full" /></div>

  // Configuration for tab themes
  const tabThemes: Record<string, string> = {
    profile: "from-blue-500/10 via-purple-500/10 to-pink-500/10 border-blue-500/20",
    api: "from-yellow-500/10 via-orange-500/10 to-red-500/10 border-yellow-500/20",
    security: "from-red-500/10 via-rose-500/10 to-pink-500/10 border-red-500/20",
    preferences: "from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-emerald-500/20"
  }

  const accentColors = [
    { name: 'Cyber Blue', value: 'blue', class: 'bg-blue-500' },
    { name: 'Neon Green', value: 'green', class: 'bg-green-500' },
    { name: 'Alert Red', value: 'red', class: 'bg-red-500' },
    { name: 'Royal Purple', value: 'purple', class: 'bg-purple-500' },
  ]

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            System Configuration
          </h1>
          <p className="text-zinc-400">Manage digital identity and system protocols</p>
        </div>
        <div className="flex gap-2">
          {accentColors.map((color) => (
            <button
              key={color.value}
              onClick={() => setAccentColor(color.value)}
              className={cn(
                "w-6 h-6 rounded-full transition-all border-2 border-transparent hover:scale-110",
                color.class,
                accentColor === color.value && "border-white ring-2 ring-white/20"
              )}
              title={color.name}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" orientation="vertical">
            <TabsList className="flex flex-col h-auto bg-transparent gap-2 p-0 w-full">
              {[
                { id: 'profile', icon: User, label: 'Digital Identity', color: 'text-blue-400' },
                { id: 'api', icon: Key, label: 'Access Keys', color: 'text-yellow-400' },
                { id: 'security', icon: Shield, label: 'Security Protocols', color: 'text-red-400' },
                { id: 'preferences', icon: Settings, label: 'System Preferences', color: 'text-emerald-400' }
              ].map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className={cn(
                    "w-full justify-start px-4 py-4 border border-transparent transition-all duration-300 relative overflow-hidden group",
                    activeTab === tab.id
                      ? "bg-zinc-900 border-white/10 shadow-lg"
                      : "hover:bg-white/5"
                  )}
                >
                  <div className={cn("absolute inset-0 opacity-0 transition-opacity duration-300", activeTab === tab.id && "opacity-100 bg-gradient-to-r from-white/5 to-transparent")} />
                  <div className={cn("absolute left-0 top-0 bottom-0 w-1 transition-all duration-300", activeTab === tab.id ? tab.color.replace('text', 'bg') : "bg-transparent")} />
                  <tab.icon className={cn("mr-3 h-5 w-5 transition-colors", activeTab === tab.id ? tab.color : "text-zinc-500 group-hover:text-zinc-300")} />
                  <span className={cn("font-medium", activeTab === tab.id ? "text-white" : "text-zinc-400")}>{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* System Diagnostics Mini-Panel */}
            <Card className="bg-black/40 border-white/5 backdrop-blur-md overflow-hidden relative">
              <div className="absolute inset-0 bg-grid-white/[0.02] -z-10" />
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold flex items-center gap-2">
                  <Activity className="w-3 h-3 text-emerald-500 animate-pulse" /> Live Telemetry
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'CPU Load', value: systemStats.cpu, color: 'bg-emerald-500' },
                  { label: 'Memory', value: systemStats.memory, color: 'bg-blue-500' },
                  { label: 'Storage', value: systemStats.storage, color: 'bg-purple-500' }
                ].map((stat, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-zinc-400 font-medium">{stat.label}</span>
                      <span className="text-white font-mono text-[10px]">{stat.value}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={cn("h-full transition-all duration-1000 ease-out relative", stat.color)}
                        style={{ width: `${stat.value}%` }}
                      >
                        <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50 shadow-[0_0_10px_2px_rgba(255,255,255,0.5)]" />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </Tabs>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              {/* Background Glow Effect */}
              <div className={cn("absolute -inset-4 rounded-3xl opacity-20 blur-3xl -z-10 bg-gradient-to-br transition-colors duration-500", tabThemes[activeTab])} />

              <Tabs value={activeTab} className="w-full">
                {/* Profile Content */}
                <TabsContent value="profile" className="mt-0 space-y-6">
                  <div className="grid md:grid-cols-3 gap-6">
                    {/* Avatar / Identity Card */}
                    <Card className="bg-black/60 border-blue-500/20 overflow-hidden relative group h-full">
                      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
                      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-blue-500/10 to-transparent" />

                      <CardContent className="pt-8 flex flex-col items-center text-center relative z-10">
                        <div className="w-28 h-28 rounded-full bg-zinc-900 border-2 border-blue-500/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(59,130,246,0.2)] relative group-hover:scale-105 transition-transform duration-500">
                          <div className="absolute inset-0 rounded-full border border-blue-400/20 animate-[spin_8s_linear_infinite]" />
                          <div className="absolute inset-2 rounded-full border border-blue-400/20 border-dashed animate-[spin_12s_linear_infinite_reverse]" />
                          <User className="w-12 h-12 text-blue-400 relative z-10" />
                        </div>
                        <h3 className="text-2xl font-bold text-white tracking-tight">{user.name}</h3>
                        <div className="flex items-center gap-2 mt-2 mb-6">
                          <Badge variant="outline" className="border-blue-500/30 text-blue-400 bg-blue-500/5 font-mono text-[10px] tracking-wider">
                            ID: {user.role.toUpperCase()}-007
                          </Badge>
                        </div>

                        <div className="w-full grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-white/5 p-2 rounded text-center border border-white/5">
                            <span className="block text-zinc-500 mb-1">Clearance</span>
                            <span className="text-white font-mono">LVL-4</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded text-center border border-white/5">
                            <span className="block text-zinc-500 mb-1">Status</span>
                            <span className="text-emerald-400 font-mono">ACTIVE</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Edit Form */}
                    <Card className="md:col-span-2 bg-black/40 border-white/5 backdrop-blur-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-50">
                        <Fingerprint className="w-32 h-32 text-blue-500/5 rotate-12" />
                      </div>
                      <CardHeader>
                        <CardTitle className="text-blue-100">Personal Details</CardTitle>
                        <CardDescription className="text-blue-200/50">Update your personnel file and contact channels</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleSaveProfile} className="space-y-6">
                          <div className="grid gap-2">
                            <Label htmlFor="name" className="text-blue-100">Display Name</Label>
                            <Input
                              id="name"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              className="bg-black/50 border-blue-500/10 focus:border-blue-500/50 text-blue-50 placeholder:text-blue-500/20"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="email" className="text-blue-100">Contact Email</Label>
                            <Input
                              id="email"
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              className="bg-black/50 border-blue-500/10 focus:border-blue-500/50 text-blue-50 placeholder:text-blue-500/20"
                            />
                          </div>
                          <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.2)]">
                              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                              Update Identity
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                {/* API Keys Content */}
                <TabsContent value="api" className="mt-0">
                  <Card className="bg-black/40 border-yellow-500/20 overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 via-transparent to-transparent pointer-events-none" />
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2 text-yellow-100">
                            <Key className="w-5 h-5 text-yellow-500" />
                            API Access Vault
                          </CardTitle>
                          <CardDescription className="text-yellow-500/50">Manage credentials for external tool integration</CardDescription>
                        </div>
                        <Badge variant="outline" className="border-yellow-500/30 text-yellow-500 bg-yellow-500/5">
                          SECURE STORAGE
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6 relative z-10">
                      <div className="p-4 rounded-lg bg-yellow-950/20 border border-yellow-500/20 text-yellow-200/80 text-sm flex gap-3 shadow-inner">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0 text-yellow-500" />
                        <p>Warning: Usage of these keys grants full administrator privileges. Monitoring is active.</p>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-yellow-100">Active Secret Key</Label>
                          <div className="flex gap-2">
                            <div className="relative flex-1 group">
                              <Input
                                value={apiKeys.current}
                                readOnly
                                type={showApiKey ? "text" : "password"}
                                className="font-mono bg-black/50 border-yellow-500/20 pr-10 text-yellow-100 focus:border-yellow-500/50"
                              />
                              <div className="absolute inset-0 bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-md" />
                            </div>
                            <Button variant="outline" size="icon" onClick={() => setShowApiKey(!showApiKey)} className="border-yellow-500/20 hover:border-yellow-500/50 hover:bg-yellow-500/10 text-yellow-500">
                              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </Button>
                            <Button variant="outline" onClick={() => navigator.clipboard.writeText(apiKeys.current)} className="border-yellow-500/20 hover:border-yellow-500/50 hover:bg-yellow-500/10 text-yellow-500">
                              Copy
                            </Button>
                          </div>
                          <p className="text-xs text-yellow-500/40 font-mono">Generated: {new Date().toLocaleDateString()}</p>
                        </div>

                        <div className="pt-6 border-t border-yellow-500/10">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-sm font-medium text-yellow-100">Roll API Key</h4>
                              <p className="text-xs text-yellow-500/50 mt-1">Invalidates current key immediately</p>
                            </div>
                            <Button
                              className="bg-yellow-600 hover:bg-yellow-500 text-black font-semibold"
                              onClick={() => setApiKeys(prev => ({ ...prev, current: `sk_live_${Math.random().toString(36).substring(2)}` }))}
                              disabled={loading}
                            >
                              <Sparkles className="w-4 h-4 mr-2" />
                              Generate New
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Security Content */}
                <TabsContent value="security" className="mt-0">
                  <Card className="bg-black/40 border-red-500/20 overflow-hidden">
                    <CardHeader>
                      <CardTitle className="text-red-100 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-red-500" />
                        Security Protocols
                      </CardTitle>
                      <CardDescription className="text-red-200/50">Level 5 protection settings</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center justify-between p-4 rounded-lg border border-red-500/10 bg-red-950/10 hover:bg-red-950/20 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-full bg-red-500/10 text-red-500 ring-1 ring-red-500/20">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-red-100">Two-Factor Authentication</p>
                            <p className="text-sm text-red-400/60">Biometric or App-based verification</p>
                          </div>
                        </div>
                        <Switch className="data-[state=checked]:bg-red-500" />
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg border border-red-500/10 bg-red-950/10 hover:bg-red-950/20 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-full bg-red-500/10 text-red-500 ring-1 ring-red-500/20">
                            <Lock className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-red-100">Encryption Key Rotation</p>
                            <p className="text-sm text-red-400/60">Automated every 90 days</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="border-red-500/20 text-red-400 hover:text-red-300 hover:bg-red-500/10">Configure</Button>
                      </div>

                      <div className="mt-8 pt-6 border-t border-red-500/10">
                        <h4 className="text-sm font-bold text-red-500 mb-4 flex items-center gap-2 uppercase tracking-wider">
                          <AlertTriangle className="w-4 h-4" /> Danger Zone
                        </h4>
                        <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/5 flex justify-between items-center group hover:bg-red-500/10 transition-colors">
                          <div>
                            <p className="font-bold text-red-500 group-hover:text-red-400 transition-colors">Emergency Shutdown</p>
                            <p className="text-sm text-red-500/60">Terminate all active sessions and lock account</p>
                          </div>
                          <Button variant="destructive" size="sm" onClick={handleLogout} className="bg-red-600 hover:bg-red-500 shadow-lg shadow-red-900/20">
                            <LogOut className="w-4 h-4 mr-2" />
                            Terminate
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Preferences Content */}
                <TabsContent value="preferences" className="mt-0">
                  <Card className="bg-black/40 border-emerald-500/20">
                    <CardHeader>
                      <CardTitle className="text-emerald-100 flex items-center gap-2">
                        <Settings className="w-5 h-5 text-emerald-500" />
                        System Preferences
                      </CardTitle>
                      <CardDescription className="text-emerald-200/50">Customize interface and feedback behaviors</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center justify-between group">
                        <div className="space-y-0.5">
                          <Label className="text-base text-emerald-100 group-hover:text-emerald-50 transition-colors">Dark Mode UI</Label>
                          <p className="text-sm text-emerald-500/50">Enforce high-contrast dark theme</p>
                        </div>
                        <Switch checked={darkMode} onCheckedChange={toggleDarkMode} className="data-[state=checked]:bg-emerald-500" />
                      </div>
                      <div className="flex items-center justify-between group">
                        <div className="space-y-0.5">
                          <Label className="text-base text-emerald-100 group-hover:text-emerald-50 transition-colors">Real-time Telemetry</Label>
                          <p className="text-sm text-emerald-500/50">Stream hardware stats to dashboard</p>
                        </div>
                        <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
                      </div>
                      <div className="flex items-center justify-between group">
                        <div className="space-y-0.5">
                          <Label className="text-base text-emerald-100 group-hover:text-emerald-50 transition-colors">Haptic Feedback</Label>
                          <p className="text-sm text-emerald-500/50">Vibration on critical alerts</p>
                        </div>
                        <Switch className="data-[state=checked]:bg-emerald-500" />
                      </div>
                      <div className="flex items-center justify-between group">
                        <div className="space-y-0.5">
                          <Label className="text-base text-emerald-100 group-hover:text-emerald-50 transition-colors">Auto-Scan Strategy</Label>
                          <p className="text-sm text-emerald-500/50">Initialize scan on git push events</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">DISABLED</Badge>
                          <Settings className="w-4 h-4 text-emerald-500/50 cursor-pointer hover:text-emerald-400" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
