'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const projects = [
  { id: 'p1', name: 'BankSecure Mobile', apks: 142, lastScan: '2h ago', risk: 64, status: 'Active' },
  { id: 'p2', name: 'PayApp', apks: 87, lastScan: '1d ago', risk: 48, status: 'Active' },
  { id: 'p3', name: 'Internal Tools', apks: 31, lastScan: '5d ago', risk: 22, status: 'Archived' },
]

export default function ProjectsPage() {
  return (
    <div className="max-w-screen-2xl mx-auto px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter">Projects</h1>
          <p className="text-slate-500">Manage multiple Android applications</p>
        </div>
        <Button>+ New Project</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {projects.map(project => (
          <Card key={project.id} className="cursor-pointer hover:border-slate-400">
            <CardContent className="p-6">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{project.name}</h3>
                  <div className="text-xs mt-1 text-emerald-600">{project.status}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xl font-bold">{project.risk}</div>
                  <div className="text-[10px] text-slate-500 -mt-1">RISK</div>
                </div>
              </div>
              <div className="mt-5 text-sm flex items-center justify-between text-slate-600">
                <div>{project.apks} APKs</div>
                <div>Last scan: {project.lastScan}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
