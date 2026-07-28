'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { MonacoViewer } from '@/components/code/monaco-viewer'

const sampleFiles = [
  {
    name: 'ApiClient.kt',
    language: 'kotlin',
    content: `package com.company.app.api

class ApiClient {
    companion object {
        private const val API_KEY = "sk_live_8f3k9f3k9f3k9f3k9f3k"
        private const val BASE_URL = "https://api.company.com"
    }

    fun init() {
        // TODO: Remove hardcoded key
    }
}`
  },
  {
    name: 'AndroidManifest.xml',
    language: 'xml',
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:debuggable="true"
        android:allowBackup="true">
        
        <activity android:name=".LoginActivity"
            android:exported="true" />
    </application>
</manifest>`
  }
]

export default function CodeExplorerPage() {
  const [current, setCurrent] = useState(0)

  return (
    <div className="max-w-screen-2xl mx-auto px-8 py-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter">Code Explorer</h1>
          <p className="text-slate-500">Smali / DEX decompiled source with full indexing</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Build Index</Button>
          <Button size="sm">Search Symbols</Button>
        </div>
      </div>

      <div className="flex gap-x-2 mb-4">
        {sampleFiles.map((file, i) => (
          <button 
            key={i}
            onClick={() => setCurrent(i)}
            className={`px-4 py-1.5 text-sm rounded-[2rem] font-medium border ${current === i ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-300'}`}
          >
            {file.name}
          </button>
        ))}
      </div>

      <MonacoViewer 
        value={sampleFiles[current].content} 
        language={sampleFiles[current].language} 
        fileName={sampleFiles[current].name} 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5 text-xs">
        <div className="bg-white border px-4 py-3 rounded-2xl">
          <div className="font-semibold mb-1">Symbols Indexed</div>
          <div>1,843 Classes • 14,612 Methods • 3,281 Strings</div>
        </div>
        <div className="bg-white border px-4 py-3 rounded-2xl">
          <div className="font-semibold mb-1">Call Hierarchy</div>
          <div>Available in full index build</div>
        </div>
        <div className="bg-white border px-4 py-3 rounded-2xl">
          <div className="font-semibold mb-1">Cross References</div>
          <div>Click on symbols to explore</div>
        </div>
      </div>
    </div>
  )
}
