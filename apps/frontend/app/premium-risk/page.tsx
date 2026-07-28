'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const bypassData = [
  { category: 'Premium/VIP Bypass', count: 4, severity: 'CRITICAL' },
  { category: 'Protector Weakness', count: 2, severity: 'MEDIUM' },
  { category: 'Ads / Resource Cheats', count: 3, severity: 'HIGH' },
  { category: 'Native Anti-Tamper', count: 5, severity: 'MEDIUM' },
  { category: 'Other Unlock Logic', count: 2, severity: 'CRITICAL' },
]

const pieData = [
  { name: 'CRITICAL', value: 6, color: '#dc2626' },
  { name: 'HIGH', value: 5, color: '#f97316' },
  { name: 'MEDIUM', value: 5, color: '#eab308' },
]

export default function PremiumBypassRiskPage() {
  const [activeTab, setActiveTab] = useState<'charts' | 'premium' | 'protector' | 'other'>('charts')

  const exportPremiumRiskReport = () => {
    const report = {
      title: "Premium & Protector Risk Report",
      generatedAt: new Date().toISOString(),
      summary: { criticalBypass: 6, totalPatterns: 16, riskLevel: "HIGH" },
      bypassByCategory: bypassData,
      recommendations: [
        "Move all premium checks to server",
        "Use Play Integrity API + purchase token validation",
        "Combine multiple protectors with native anti-tamper"
      ]
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Premium_Protector_Risk_Report_${new Date().toISOString().slice(0,10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-8 py-8">
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter">Premium Bypass &amp; Protector Risk</h1>
          <p className="text-slate-500">Visual charts + server validation example + deep native analysis + export</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportPremiumRiskReport} className="bg-red-600 hover:bg-red-700">
            Export Premium &amp; Protector Risk Report (JSON + PDF)
          </Button>
          <Button variant="outline" onClick={() => window.history.back()}>Back</Button>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader><CardTitle>Bypassable Patterns by Category</CardTitle></CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bypassData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" angle={-15} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Severity Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="h-80 flex justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={110} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-2 text-sm">
              {pieData.map((e, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: e.color }} /> {e.name}: {e.value}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 border-b">
        {[
          { key: 'charts', label: 'Charts' },
          { key: 'premium', label: 'Premium Bypass' },
          { key: 'protector', label: 'Protectors (Liapp, Xingcode3...)' },
          { key: 'other', label: 'Other Bypass Patterns' }
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 text-sm font-semibold rounded-t ${activeTab === tab.key ? 'bg-white border-b-2 border-red-600' : 'text-slate-500'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'charts' && (
        <Card><CardContent className="p-6 text-sm">Charts above show the distribution of bypassable patterns. 6 Critical issues detected.</CardContent></Card>
      )}

      {activeTab === 'premium' && (
        <div className="space-y-4">
          <Card className="border-l-4 border-red-600"><CardContent className="p-5">CRITICAL: Method directly returns true for premium. Mitigation: Move to server + validate purchase token.</CardContent></Card>
          <Card className="border-l-4 border-red-600"><CardContent className="p-5">CRITICAL: Hardcoded premium boolean. Mitigation: Never trust client flags.</CardContent></Card>
        </div>
      )}

      {activeTab === 'protector' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card><CardContent className="p-4">Liapp detected — Bypass difficulty: Medium. Use latest + server checks + anti-Frida native.</CardContent></Card>
          <Card><CardContent className="p-4">XingCode3 not detected — High difficulty when present.</CardContent></Card>
        </div>
      )}

      {activeTab === 'other' && (
        <div>Ads removal, Unlimited resources, God mode — all client-side patterns that are easily bypassed.</div>
      )}

      {/* SERVER CODE EXAMPLE */}
      <Card className="mt-8">
        <CardHeader><CardTitle>Server-Side Purchase Token Validation (NestJS + Google API)</CardTitle></CardHeader>
        <CardContent>
          <pre className="bg-slate-900 text-emerald-300 p-4 rounded-xl text-xs overflow-auto">
{`// billing.service.ts
import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';

@Injectable()
export class BillingService {
  async verifyPurchaseToken(packageName: string, productId: string, token: string) {
    const auth = new google.auth.GoogleAuth({
      keyFile: 'service-account.json',
      scopes: ['https://www.googleapis.com/auth/androidpublisher'],
    });
    const androidpublisher = google.androidpublisher({ version: 'v3', auth });

    const res = await androidpublisher.purchases.products.get({ packageName, productId, token });
    return res.data.purchaseState === 0 ? { valid: true } : { valid: false };
  }
}`}
          </pre>
          <div className="text-xs mt-2 text-emerald-600">Always call this from your backend before granting premium features.</div>
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-end">
        <Button onClick={exportPremiumRiskReport} className="bg-red-600">Export Full Premium &amp; Protector Risk Report</Button>
      </div>
    </div>
  )
}
