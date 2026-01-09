import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { projectService } from '@/services/projectService'
import { useProjectStore } from '@/stores/projectStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, FolderOpen, Trash2, Play, CheckCircle, Zap, ShieldAlert, FileText, Network } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { useToast } from '@/components/ui/use-toast'

export default function ProjectDashboard() {
  const navigate = useNavigate()
  const { projects, setProjects, removeProject } = useProjectStore()
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      setLoading(true)
      const data = await projectService.getProjects()
      setProjects(data)
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to load projects', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleStartScan = async (projectId: string) => {
    try {
      const { scan_id } = await projectService.startScan(projectId)
      navigate(`/dashboard/scan/${projectId}?scanId=${scan_id}`)
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to start scan', variant: 'destructive' })
    }
  }

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return

    try {
      await projectService.deleteProject(projectId)
      removeProject(projectId)
      toast({ title: 'Success', description: 'Project deleted successfully' })
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to delete project', variant: 'destructive' })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Projects</h1>
            <p className="text-muted-foreground">Manage your security scan projects</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // Calculate stats
  const stats = {
    totalProjects: projects.length,
    criticalIssues: projects.reduce((acc, p) => acc + (p.vulnerability_counts?.critical || 0), 0),
    activeScans: projects.filter(p => p.last_scan_status === 'running').length,
    systemStatus: 'Operational'
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your security posture</p>
        </div>
        <Button onClick={() => navigate('/dashboard/upload')}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-yellow-green/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProjects}</div>
            <p className="text-xs text-muted-foreground">image targets</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm border-yellow-green/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <ShieldAlert className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.criticalIssues}</div>
            <p className="text-xs text-muted-foreground">across all projects</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm border-yellow-green/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Scans</CardTitle>
            <Zap className="h-4 w-4 text-yellow-green" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-green">{stats.activeScans}</div>
            <p className="text-xs text-muted-foreground">agents currently deployed</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm border-yellow-green/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">Online</div>
            <p className="text-xs text-muted-foreground">all systems operational</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Recent Activity</h2>
        {projects.length === 0 ? (
          <Card className="p-12 text-center bg-card border-yellow-green/30">
            <div className="h-16 w-16 rounded-2xl bg-yellow-green flex items-center justify-center mx-auto mb-4 border-2 border-yellow-green shadow-lg shadow-yellow-green/50">
              <FolderOpen className="h-8 w-8 text-background" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-primary">No projects yet</h3>
            <p className="text-dim-grey-light mb-4">
              Upload an API spec or codebase to start scanning for vulnerabilities
            </p>
            <Button
              onClick={() => navigate('/dashboard/upload')}
              className="bg-yellow-green hover:bg-yellow-green/90 text-background shadow-lg shadow-yellow-green/50 font-bold"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Project
            </Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="hover:border-yellow-green/50 transition-all bg-card border-dim-grey/30 hover:shadow-lg hover:shadow-yellow-green/20 group">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">
                        <span
                          onClick={() => navigate(`/dashboard/project/${project.id}`)}
                          className="cursor-pointer hover:text-primary transition-colors flex items-center gap-2"
                        >
                          <div className="p-1.5 rounded-md bg-secondary/50 group-hover:bg-primary/20 transition-colors">
                            {project.type === 'api' ? <Network size={16} /> : <FileText size={16} />}
                          </div>
                          {project.name}
                        </span>
                      </CardTitle>
                      <div className="flex items-center gap-2 mb-2">
                        {/* Removed redundant badge */}
                        {project.last_scan_status && (
                          <Badge
                            variant={
                              project.last_scan_status === 'completed'
                                ? 'info'
                                : project.last_scan_status === 'running'
                                  ? 'info'
                                  : project.last_scan_status === 'failed'
                                    ? 'destructive'
                                    : 'secondary'
                            }
                            className="capitalize"
                          >
                            {project.last_scan_status}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <CardDescription>
                    Last updated {formatDate(project.updated_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {project.vulnerability_counts && (
                    <div className="flex items-center gap-2 mb-6 flex-wrap">
                      {project.vulnerability_counts.critical > 0 && (
                        <Badge variant="critical" className="gap-1 shadow-sm shadow-red-500/20">
                          {project.vulnerability_counts.critical} Cr
                        </Badge>
                      )}
                      {project.vulnerability_counts.high > 0 && (
                        <Badge variant="high" className="gap-1 shadow-sm shadow-orange-500/20">
                          {project.vulnerability_counts.high} Hi
                        </Badge>
                      )}
                      {project.vulnerability_counts.medium > 0 && (
                        <Badge variant="medium" className="gap-1">
                          {project.vulnerability_counts.medium} Med
                        </Badge>
                      )}
                      {project.vulnerability_counts.low > 0 && (
                        <Badge variant="low" className="gap-1">
                          {project.vulnerability_counts.low} Low
                        </Badge>
                      )}
                      {/* If no vulns */}
                      {Object.values(project.vulnerability_counts).every(v => v === 0) && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-green-500" /> No issues found
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 mt-auto">
                    <Button
                      size="sm"
                      className="flex-1 font-semibold"
                      onClick={() => handleStartScan(project.id)}
                    >
                      <Play className="mr-2 h-3.5 w-3.5" />
                      Scan
                    </Button>
                    {project.last_scan_id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/dashboard/attack-graph/${project.last_scan_id}`)}
                        title="View Graph"
                      >
                        <Network className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteProject(project.id)}
                      className="hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
