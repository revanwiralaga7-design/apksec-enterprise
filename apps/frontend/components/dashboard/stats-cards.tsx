'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Shield, Activity, AlertTriangle, TrendingUp } from 'lucide-react'

interface StatsCardsProps {
  stats: {
    totalApks: number
    totalScans: number
    totalVulns: number
    critical: number
    high: number
    medium: number
    low: number
    riskScore: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      <Card className="dashboard-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total APKs</p>
              <p className="text-3xl font-semibold tracking-tighter mt-1">{stats.totalApks}</p>
            </div>
            <div className="h-10 w-10 bg-blue-100 rounded-2xl flex items-center justify-center">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="dashboard-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Scans</p>
              <p className="text-3xl font-semibold tracking-tighter mt-1">{stats.totalScans}</p>
            </div>
            <div className="h-10 w-10 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <Activity className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="dashboard-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Vulnerabilities</p>
              <p className="text-3xl font-semibold tracking-tighter mt-1">{stats.totalVulns}</p>
            </div>
            <div className="h-10 w-10 bg-orange-100 rounded-2xl flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="dashboard-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Risk Score</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-3xl font-semibold tracking-tighter">{stats.riskScore}</p>
                <p className="text-xs text-slate-500">/ 100</p>
              </div>
            </div>
            <div className="h-10 w-10 bg-violet-100 rounded-2xl flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-violet-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="col-span-1 md:col-span-2 lg:col-span-1 xl:col-span-1">
        <Card className="dashboard-card h-full">
          <CardContent className="p-6 flex items-center justify-between h-full">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-3">Severity Breakdown</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-600"></div>
                  <span>Critical {stats.critical}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                  <span>High {stats.high}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                  <span>Medium {stats.medium}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span>Low {stats.low}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
