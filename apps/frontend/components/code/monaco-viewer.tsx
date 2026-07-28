'use client'

import React from 'react'
import dynamic from 'next/dynamic'

const Editor = dynamic(
  () => import('@monaco-editor/react').then(mod => mod.Editor),
  { ssr: false }
)

interface MonacoViewerProps {
  value: string
  language?: string
  fileName?: string
}

export function MonacoViewer({ value, language = 'kotlin', fileName = 'file.kt' }: MonacoViewerProps) {
  return (
    <div className="monaco-container border border-slate-200 rounded-3xl overflow-hidden">
      <div className="bg-slate-900 px-4 py-2 text-xs text-slate-400 flex items-center justify-between">
        <div className="font-mono">{fileName}</div>
        <div className="text-[10px]">Read-only • APKSec</div>
      </div>
      <Editor
        height="460px"
        language={language}
        value={value}
        theme="vs-dark"
        options={{
          readOnly: true,
          minimap: { enabled: true },
          fontSize: 13,
          lineNumbers: 'on',
          folding: true,
          scrollBeyondLastLine: false,
          wordWrap: 'on',
        }}
      />
    </div>
  )
}
