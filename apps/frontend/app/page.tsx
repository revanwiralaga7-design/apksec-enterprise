'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { VulnerabilityTrendChart, SeverityDistributionChart } from '@/components/dashboard/vulnerability-chart'
import { UploadModal } from '@/components/upload/upload-modal'
import { FindingsTable } from '@/components/findings/findings-table'
import { useAuthStore } from '@/stores/auth'
import { Plus, Download, RefreshCw } from 'lucide-react'

const mockStats = {
  totalApks: 142,
  totalScans: 487,
  totalVulns: 210,
  critical: 15,
  high: 53,
  medium: 95,
  low: 47,
  riskScore: 64,
}

const mockFindings = [
  { id: 'f1', category: 'Secrets', severity: 'CRITICAL', filePath: 'com/company/app/api/ApiClient.kt', className: 'ApiClient', methodName: 'init()', lineNumber: 47, description: 'Hardcoded API Key detected', confidence: 97 },
  { id: 'f2', category: 'Crypto', severity: 'HIGH', filePath: 'com/company/app/crypto/EncryptionManager.java', className: 'EncryptionManager', methodName: 'encrypt()', lineNumber: 82, description: 'Weak encryption algorithm (DES)', confidence: 89 },
  { id: 'f3', category: 'Component', severity: 'HIGH', filePath: 'AndroidManifest.xml', className: '-', methodName: '-', lineNumber: null, description: 'Exported Activity without permission protection', confidence: 100 },
  { id: 'f4', category: 'Network', severity: 'MEDIUM', filePath: 'com/company/app/network/OkHttpClientFactory.kt', className: 'OkHttpClientFactory', methodName: 'build()', lineNumber: 34, description: 'Certificate Pinning is not implemented', confidence: 91 },
]

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [showUpload, setShowUpload] = useState(false)

  const handleScanComplete = () => {
    alert('✅ Scan completed! 27 findings detected.\n\nView full results in Findings tab.')
    setShowUpload(false)
  }

  return (
    <div className="p-8 max-w-screen-2xl mx-auto">
      <div className="flex justify-between items-start mb-7">
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter">Security Dashboard</h1>
          <p className="text-slate-500 mt-1">BankSecure Mobile • 142 APKs analyzed</p>
        </div>
        <div className="flex items-center gap-x-2">
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Refresh
          </Button>
          <Button size="sm" onClick={() => setShowUpload(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Scan
          </Button>
        </div>
      </div>

      <StatsCards stats={mockStats} />

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 mt-6">
        <div className="lg:col-span-4">
          <VulnerabilityTrendChart />
        </div>
        <div className="lg:col-span-3">
          <SeverityDistributionChart />
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4 px-1">
          <div>
            <h3 className="font-semibold text-xl tracking-tight">Recent Critical &amp; High Findings</h3>
            <p className="text-sm text-slate-500">Last scan: BankSecure-v4.8.1.apk</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.location.href = '/findings'}>
            View All
          </Button>
        </div>

        <FindingsTable findings={mockFindings} />
      </div>

      <UploadModal 
        open={showUpload} 
        onClose={() => setShowUpload(false)} 
        onComplete={handleScanComplete} 
      />
    </div>
  )
}
