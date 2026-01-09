import { useState, useEffect, useRef } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { projectService } from '@/services/projectService'
import { useScanStore } from '@/stores/scanStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Play, Pause, Square, Terminal, Loader2, Search, Code, Zap, FileText, Cpu, Network, ShieldAlert, Activity } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { motion } from 'framer-motion'

export default function ScanControlPanel() {
  const { projectId } = useParams<{ projectId: string }>()
  const [searchParams] = useSearchParams()
  const scanId = searchParams.get('scanId')
  const navigate = useNavigate()
  const toast = useToast()
  const {
    scanStatus,
    scanProgress,
    scanLogs,
    currentStep,
    updateScanStatus,
    addScanLog,
    setError,
    setActiveScan,
  } = useScanStore()
  const [loading, setLoading] = useState(true)
  const logsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scanId) {
      setActiveScan(scanId)
      loadScanStatus()
      const interval = setInterval(loadScanStatus, 2000)
      return () => clearInterval(interval)
    } else {
      setLoading(false)
    }
  }, [scanId])

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [scanLogs])

  const loadScanStatus = async () => {
    if (!scanId) return

    try {
      const status = await projectService.getScanStatus(scanId)
      updateScanStatus(status.status, status.progress, status.current_step || undefined)
      setError(status.error || null)

      if (status.status === 'completed') {
        toast({ title: 'Scan Complete', description: 'Security scan finished successfully' })
        setTimeout(() => {
          navigate(`/dashboard/attack-graph/${scanId}`)
        }, 2000)
      } else if (status.status === 'failed') {
        toast({ title: 'Scan Failed', description: status.error || 'Unknown error', variant: 'destructive' })
      }
    } catch (error: any) {
      setError(error.message || 'Failed to load scan status')
    } finally {
      setLoading(false)
    }
  }

  const loadLogs = async () => {
    if (!scanId) return

    try {
      const logs = await projectService.getScanLogs(scanId)
      logs.forEach((log) => addScanLog(log))
    } catch (error) {
      console.error('Failed to load logs:', error)
    }
  }

  useEffect(() => {
    if (scanId && scanStatus === 'running') {
      loadLogs()
      const interval = setInterval(loadLogs, 3000)
      return () => clearInterval(interval)
    }
  }, [scanId, scanStatus])

  const handleStartScan = async () => {
    if (!projectId) return

    try {
      const { scan_id } = await projectService.startScan(projectId)
      setActiveScan(scan_id)
      updateScanStatus('running', 0)
      navigate(`/dashboard/scan/${projectId}?scanId=${scan_id}`)
      toast({ title: 'Scan Started', description: 'Security scan has begun' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to start scan', variant: 'destructive' })
    }
  }

  const handlePauseScan = async () => {
    if (!scanId) return

    try {
      await projectService.pauseScan(scanId)
      updateScanStatus('paused', scanProgress)
      toast({ title: 'Scan Paused', description: 'Scan has been paused' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to pause scan', variant: 'destructive' })
    }
  }

  const handleStopScan = async () => {
    if (!scanId) return

    if (!confirm('Are you sure you want to stop the scan?')) return

    try {
      await projectService.stopScan(scanId)
      updateScanStatus('failed', scanProgress)
      toast({ title: 'Scan Stopped', description: 'Scan has been stopped' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to stop scan', variant: 'destructive' })
    }
  }

  if (loading && !scanStatus) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  // Pipeline Steps
  const steps = [
    { id: 'Reconnaissance', icon: Search, label: 'Reconnaissance' },
    { id: 'Static Analysis', icon: Code, label: 'Static Analysis' },
    { id: 'Dynamic Testing', icon: Zap, label: 'Dynamic Testing' },
    { id: 'Finalizing', icon: FileText, label: 'Reporting' },
  ]

  const getCurrentStepIndex = () => {
    if (!currentStep) return -1
    return steps.findIndex(s => s.id === currentStep)
  }

  const currentStepIndex = getCurrentStepIndex()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading">Active Scan Operations</h1>
          <p className="text-muted-foreground">Monitor real-time security assessment</p>
        </div>
        {!scanStatus && (
          <Button onClick={handleStartScan} size="lg" className="shadow-lg shadow-primary/20">
            <Play className="mr-2 h-5 w-5" />
            Initialize Scan
          </Button>
        )}
      </div>

      {scanStatus && (
        <div className="space-y-8">
          {/* Visual Pipeline */}
          <Card className="bg-card/40 backdrop-blur-md border-primary/20 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse pointer-events-none" />
            <CardContent className="p-8">
              <div className="relative flex justify-between items-center">
                {/* Connecting Line */}
                <div className="absolute top-1/2 left-0 w-full h-1 bg-secondary -translate-y-1/2 -z-10"></div>
                <div className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 -z-10 transition-all duration-1000 ease-out"
                  style={{ width: `${Math.max(0, (currentStepIndex / (steps.length - 1)) * 100)}%` }}></div>

                {steps.map((step, index) => {
                  const Icon = step.icon
                  const isActive = currentStep === step.id || (scanStatus === 'completed' && index === steps.length - 1) // Hack for completion
                  const isCompleted = index < currentStepIndex || scanStatus === 'completed'

                  return (
                    <div key={step.id} className="flex flex-col items-center gap-3 relative z-10 group">
                      <motion.div
                        initial={false}
                        animate={{
                          scale: isActive ? 1.1 : 1,
                          borderColor: isActive || isCompleted ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
                          backgroundColor: isActive || isCompleted ? 'hsl(var(--background))' : 'hsl(var(--muted))'
                        }}
                        className={`w-14 h-14 rounded-full border-4 flex items-center justify-center transition-colors duration-500 shadow-xl ${isActive ? 'shadow-[0_0_20px_rgba(132,204,22,0.5)]' : ''}`}
                      >
                        <Icon className={`w-6 h-6 ${isActive || isCompleted ? 'text-primary' : 'text-muted-foreground'}`} />
                      </motion.div>
                      <span className={`text-sm font-bold ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>{step.label}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Live Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-card/30 border-primary/10 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Target Reliability</CardTitle>
                <Activity className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">99.8%</div>
                <p className="text-xs text-muted-foreground">Network stable</p>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-primary/10 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Threads</CardTitle>
                <Cpu className="w-4 h-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">{scanStatus === 'running' ? '24' : '0'}</div>
                <p className="text-xs text-muted-foreground">Parallel workers</p>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-primary/10 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Requests/sec</CardTitle>
                <Zap className="w-4 h-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">{scanStatus === 'running' ? '142' : '0'}</div>
                <p className="text-xs text-muted-foreground">Traffic rate</p>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-primary/10 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Issues Found</CardTitle>
                <ShieldAlert className="w-4 h-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-red-500">
                  {/* For demo, we can just show a random number or '5' as seen in mocks */}
                  5
                </div>
                <p className="text-xs text-muted-foreground">Potential vulns</p>
              </CardContent>
            </Card>
          </div>

          {/* Control Bar */}
          <div className="flex justify-end gap-3">
            {scanStatus === 'running' && (
              <>
                <Button variant="outline" onClick={handlePauseScan}>
                  <Pause className="mr-2 h-4 w-4" />
                  Pause Operation
                </Button>
                <Button variant="destructive" onClick={handleStopScan}>
                  <Square className="mr-2 h-4 w-4" />
                  Abort Scan
                </Button>
              </>
            )}
            {scanStatus === 'paused' && (
              <Button onClick={handleStartScan}>
                <Play className="mr-2 h-4 w-4" />
                Resume Operation
              </Button>
            )}
            {scanStatus === 'completed' && scanId && (
              <Button
                className="bg-primary hover:bg-primary/90 text-black font-bold"
                onClick={() => navigate(`/dashboard/attack-graph/${scanId}`)}
              >
                <Network className="mr-2 h-4 w-4" />
                Visualize Attack Graph
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Terminal Logs - Always visible but enhanced */}
      <Card className="bg-black border-primary/30 shadow-[0_0_30px_-10px_rgba(132,204,22,0.3)]">
        <CardHeader className="bg-zinc-900/50 border-b border-white/10 py-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base font-mono">
              <Terminal className="h-4 w-4 text-primary" />
              Wait... @sentinel-red:~$ tail -f scan_logs.txt
            </CardTitle>
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="bg-black/90 p-4 font-mono text-sm h-96 overflow-y-auto relative scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
            {/* Matrix rain effect overlay could go here but might be too distracting, sticking to clean logs */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_4px,6px_100%] opacity-20" />

            <div className="relative z-10 space-y-1">
              {scanLogs.length === 0 ? (
                <div className="text-zinc-500 italic flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  System ready. Awaiting initialization...
                </div>
              ) : (
                scanLogs.map((log, index) => (
                  <div key={index} className="flex gap-3 text-green-400/90 font-medium font-mono text-xs md:text-sm animate-in fade-in slide-in-from-left-2 duration-300">
                    <span className="text-zinc-600 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                    <span className="break-all">
                      <span className="text-primary mr-2">➜</span>
                      {log}
                    </span>
                  </div>
                ))
              )}
              <div ref={logsEndRef} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
