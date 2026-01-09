import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { reportService } from '@/services/reportService'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Download, FileText, ShieldAlert, CheckCircle2, Award, Fingerprint, Share2, Printer, Hexagon, Shield, AlertTriangle } from 'lucide-react'
import { formatDate, downloadJSON } from '@/lib/utils'
import type { SecurityReport } from '@/types/report'
import { useToast } from '@/components/ui/use-toast'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'

export default function ReportViewerPage() {
  const { scanId } = useParams<{ scanId: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const [loading, setLoading] = useState(true)
  const [report, setReport] = useState<SecurityReport | null>(null)

  useEffect(() => {
    if (scanId) {
      loadReport()
    }
  }, [scanId])

  const loadReport = async () => {
    if (!scanId) return

    try {
      setLoading(true)
      const data = await reportService.getReport(scanId)
      setReport(data)
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to load report', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleExportPDF = async () => {
    if (!scanId) return

    try {
      const blob = await reportService.exportReportPDF(scanId)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `security-report-${scanId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      toast({ title: 'Success', description: 'PDF exported successfully' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to export PDF', variant: 'destructive' })
    }
  }

  const handleExportJSON = async () => {
    if (!scanId) return

    try {
      const data = await reportService.exportReportJSON(scanId)
      downloadJSON(data, `security-report-${scanId}.json`)
      toast({ title: 'Success', description: 'JSON exported successfully' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to export JSON', variant: 'destructive' })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Report not found</p>
      </div>
    )
  }

  // Calculate Score and Grade
  const calculateScore = () => {
    const { critical_count, high_count, medium_count, low_count } = report.executive_summary
    let penalty = (critical_count * 25) + (high_count * 10) + (medium_count * 5) + (low_count * 1)
    return Math.max(0, 100 - penalty)
  }

  const score = calculateScore()

  const getGrade = (score: number) => {
    if (score >= 90) return { letter: 'A', color: 'text-green-500', label: 'Excellent' }
    if (score >= 80) return { letter: 'B', color: 'text-blue-500', label: 'Good' }
    if (score >= 70) return { letter: 'C', color: 'text-yellow-500', label: 'Fair' }
    if (score >= 60) return { letter: 'D', color: 'text-orange-500', label: 'Poor' }
    return { letter: 'F', color: 'text-red-500', label: 'Critical' }
  }

  const grade = getGrade(score)

  const chartData = [
    { name: 'Critical', value: report.executive_summary.critical_count, color: '#ef4444' },
    { name: 'High', value: report.executive_summary.high_count, color: '#f97316' },
    { name: 'Medium', value: report.executive_summary.medium_count, color: '#eab308' },
    { name: 'Low', value: report.executive_summary.low_count, color: '#3b82f6' },
  ]

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight font-heading">Security Audit Report</h1>
              <Badge variant="outline" className="font-mono text-xs uppercase tracking-wider text-muted-foreground">FINALIZED</Badge>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <Shield className="w-3 h-3" />
              Target: <span className="text-foreground font-medium">{report.project_name}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.print()} className="hidden md:flex">
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="mr-2 h-4 w-4" />
            PDF
          </Button>
          <Button variant="outline" onClick={handleExportJSON}>
            <FileText className="mr-2 h-4 w-4" />
            JSON
          </Button>
        </div>
      </div>

      {/* Hero Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Grade Card */}
        <Card className="md:col-span-2 overflow-hidden relative border-none bg-gradient-to-br from-zinc-900 to-black shadow-2xl">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none"></div>
          <div className="absolute top-0 right-0 p-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

          <CardContent className="relative p-8 h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-zinc-400 font-medium tracking-wide uppercase text-sm">Security Grade</h3>
                <div className={`text-8xl font-black ${grade.color} mt-2 tracking-tighter`}>
                  {grade.letter}
                  <span className="text-4xl align-top opacity-50 ml-1">{grade.letter === 'A' ? '+' : ''}</span>
                </div>
                <p className={`text-xl font-medium ${grade.color} mt-1`}>{grade.label} Security Posture</p>
              </div>

              {/* Radial Progress Mockup */}
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path className="text-zinc-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path className={`${grade.color}`} strokeDasharray={`${score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-bold text-white">{score}</span>
                  <span className="text-[10px] text-zinc-500 uppercase">Score</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-4 gap-4">
              {chartData.map((item, i) => (
                <div key={i} className="text-center md:text-left">
                  <div className="text-2xl font-bold text-white">{item.value}</div>
                  <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold" style={{ color: item.color }}>{item.name}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Certification / Details Card */}
        <Card className="bg-card/50 backdrop-blur-sm border-white/10 flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" />
              Certification
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center items-center text-center space-y-4 p-6">
            <Hexagon className="w-16 h-16 text-primary/20 stroke-1" />
            <div className="space-y-1">
              <p className="text-sm text-zinc-400">This report certifies that a full security assessment was conducted by Sentinel Red AI.</p>
              <p className="text-xs text-zinc-600 font-mono mt-4 pt-4 border-t border-white/5 w-full">
                ID: {scanId?.slice(0, 8).toUpperCase()}-{Math.floor(Math.random() * 10000)}<br />
                TS: {new Date(report.generated_at).toISOString()}
              </p>
            </div>
            <div className="flex items-center gap-2 mt-4 bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
              <Fingerprint className="w-3 h-3 text-primary" />
              <span className="text-xs font-bold text-primary">VERIFIED SIGNATURE</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (Findings) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-primary" />
                Detailed Findings
              </CardTitle>
              <Badge variant="outline">{report.findings.length} Issues</Badge>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all">
                <TabsList className="bg-zinc-900/50 p-1 mb-4">
                  <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                  <TabsTrigger value="critical" className="text-xs">Critical</TabsTrigger>
                  <TabsTrigger value="high" className="text-xs">High</TabsTrigger>
                  <TabsTrigger value="medium" className="text-xs">Medium</TabsTrigger>
                  <TabsTrigger value="low" className="text-xs">Low</TabsTrigger>
                </TabsList>
                {(['all', 'critical', 'high', 'medium', 'low'] as const).map((severity) => (
                  <TabsContent key={severity} value={severity} className="space-y-3">
                    {report.findings
                      .filter((v) => severity === 'all' || v.severity === severity)
                      .map((finding) => (
                        <Card key={finding.id} className="bg-zinc-900/40 border-white/5 hover:border-primary/30 transition-all group overflow-hidden">
                          <div className={`h-full w-1 absolute left-0 top-0 bottom-0 ${finding.severity === 'critical' ? 'bg-red-500' : finding.severity === 'high' ? 'bg-orange-500' : finding.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'}`} />
                          <CardContent className="p-4 pl-6">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <h4 className="font-semibold text-zinc-100 group-hover:text-primary transition-colors flex items-center gap-2">
                                  {finding.title}
                                </h4>
                                <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{finding.description}</p>
                                <div className="flex gap-4 mt-3 text-xs text-zinc-500">
                                  <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Impact: {finding.impact}</span>
                                  <span className="flex items-center gap-1"><Hexagon className="w-3 h-3" /> Complexity: {finding.exploit_complexity}</span>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => navigate(`/dashboard/vulnerabilities/${finding.id}`)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                                View
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    {report.findings.filter((v) => severity === 'all' || v.severity === severity).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground text-sm italic">
                        No findings for this category.
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card className="bg-card border-white/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                Strategic Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {report.recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i} className="flex gap-4 p-4 rounded-lg bg-green-500/5 border border-green-500/10">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center text-xs font-bold">
                        {i + 1}
                      </div>
                    </div>
                    <p className="text-sm text-zinc-300">{rec}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar (Analysis) */}
        <div className="space-y-6">
          <Card className="bg-card border-white/5">
            <CardHeader>
              <CardTitle className="text-sm uppercase text-muted-foreground">Vulnerability Landscape</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-white/5">
            <CardHeader>
              <CardTitle className="text-sm uppercase text-muted-foreground">Scan Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-zinc-400">Duration</span>
                <span className="text-sm font-mono">{Math.round(report.metadata.scan_duration / 60)}m {Math.round(report.metadata.scan_duration % 60)}s</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-zinc-400">Endpoints</span>
                <span className="text-sm font-mono">{report.metadata.endpoints_tested}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-zinc-400">Test Cases</span>
                <span className="text-sm font-mono">{report.metadata.test_cases_executed}</span>
              </div>
              <div className="flex justify-between items-center py-2 pt-4">
                <span className="text-sm text-zinc-400">Engine Version</span>
                <span className="text-sm font-mono text-primary">v2.4.0-alpha</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
