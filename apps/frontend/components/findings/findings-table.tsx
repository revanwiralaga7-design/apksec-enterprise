'use client'

import React from 'react'
import { getSeverityColor } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Finding {
  id: string
  category: string
  severity: string
  filePath: string
  className: string
  methodName: string
  lineNumber: number | null
  description: string
  confidence: number
}

interface FindingsTableProps {
  findings: Finding[]
}

export function FindingsTable({ findings }: FindingsTableProps) {
  const [selected, setSelected] = React.useState<Finding | null>(null)

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs font-medium text-slate-500">
              <th className="text-left py-3.5 px-6">SEVERITY</th>
              <th className="text-left py-3.5">CATEGORY</th>
              <th className="text-left py-3.5">DESCRIPTION</th>
              <th className="text-left py-3.5">LOCATION</th>
              <th className="text-right py-3.5 px-6">CONFIDENCE</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {findings.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelected(f)}>
                <td className="px-6 py-4">
                  <span className={`px-3 py-px text-xs font-bold rounded-[2rem] ${getSeverityColor(f.severity)}`}>
                    {f.severity}
                  </span>
                </td>
                <td className="font-medium py-4">{f.category}</td>
                <td className="py-4 pr-4 max-w-[340px]">
                  <div className="font-medium">{f.description}</div>
                </td>
                <td className="py-4 text-xs text-slate-600">
                  <div className="truncate max-w-[210px]">{f.filePath}</div>
                  <div className="text-[10px] text-slate-400">{f.className} {f.lineNumber ? `:${f.lineNumber}` : ''}</div>
                </td>
                <td className="py-4 text-right pr-6 font-semibold text-emerald-600">{f.confidence}%</td>
                <td className="pr-6">
                  <Button size="sm" variant="ghost" className="h-7 px-3 text-xs">View</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[110] p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden">
            <div className="px-6 py-5 flex justify-between items-center border-b">
              <div>
                <span className={`px-3 py-1 rounded-[2rem] text-xs font-bold ${getSeverityColor(selected.severity)}`}>
                  {selected.severity}
                </span>
                <h3 className="font-semibold text-lg mt-2">{selected.description}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="text-3xl leading-none text-slate-400">×</button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <div className="text-xs font-medium text-slate-500">FILE</div>
                <div className="font-mono text-xs mt-1 break-all">{selected.filePath}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">CLASS / METHOD</div>
                <div className="mt-1">{selected.className} • {selected.methodName}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">LINE</div>
                <div className="font-medium mt-1">{selected.lineNumber || 'N/A'}</div>
              </div>

              <div className="md:col-span-3 pt-4 border-t">
                <div className="text-xs font-medium text-slate-500">TECHNICAL EXPLANATION</div>
                <p className="text-sm mt-1 text-slate-700">The pattern indicates a hardcoded credential that can be easily extracted via static analysis tools such as apktool or JADX.</p>
              </div>

              <div className="md:col-span-3">
                <div className="text-xs font-medium text-slate-500">RECOMMENDED MITIGATION</div>
                <div className="mt-1 bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-xs leading-relaxed">
                  Store API keys and secrets using Android Keystore or EncryptedSharedPreferences. 
                  Never hardcode credentials in the source code. Use remote configuration or build-time injection.
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 flex justify-end">
              <Button onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
