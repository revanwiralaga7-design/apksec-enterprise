'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function FindingsPage() {
  const [findings, setFindings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch latest scan findings from backend
    fetch('http://localhost:4000/scans')
      .then(res => res.json())
      .then(async (scans) => {
        if (scans.length > 0) {
          const latestScan = scans[0]
          const scanDetail = await fetch(`http://localhost:4000/scans/${latestScan.id}`).then(r => r.json())
          setFindings(scanDetail.findings || [])
        }
        setLoading(false)
      })
      .catch(() => {
        setFindings([])
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="p-8">Loading real findings...</div>

  return (
    <div className="max-w-screen-2xl mx-auto px-8 py-8">
      <h1 className="text-3xl font-semibold mb-6">Real Analysis Findings</h1>
      
      {findings.length === 0 ? (
        <div className="text-slate-500">No real findings yet. Upload an APK to run real analysis.</div>
      ) : (
        <div className="space-y-4">
          {findings.map((f: any, idx: number) => (
            <div key={idx} className="border bg-white p-5 rounded-3xl">
              <div className="flex justify-between">
                <div>
                  <span className={`px-3 py-0.5 text-xs rounded font-bold ${f.severity === 'CRITICAL' ? 'bg-red-600 text-white' : f.severity === 'HIGH' ? 'bg-orange-500 text-white' : 'bg-yellow-500'}`}>
                    {f.severity}
                  </span>
                  <h3 className="font-semibold mt-2">{f.description}</h3>
                </div>
                <div className="text-xs text-right">Confidence: {f.confidence}%</div>
              </div>
              <div className="mt-3 text-sm text-slate-600">
                <div><strong>File:</strong> {f.filePath}</div>
                <div><strong>Mitigation:</strong> {f.mitigation}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
