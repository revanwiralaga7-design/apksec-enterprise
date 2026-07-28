'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'

interface UploadModalProps {
  open: boolean
  onClose: () => void
  onComplete: (scanId?: string) => void
}

export function UploadModal({ open, onClose, onComplete }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  if (!open) return null

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFile(e.target.files[0])
  }

  const uploadAndAnalyze = async () => {
    if (!file) return
    setIsUploading(true)
    setProgress(10)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('http://localhost:4000/scans', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      setProgress(60)

      // Poll for completion
      const poll = setInterval(async () => {
        const scanRes = await fetch(`http://localhost:4000/scans/${data.scanId}`)
        const scan = await scanRes.json()

        if (scan.status === 'COMPLETED') {
          clearInterval(poll)
          setProgress(100)
          setIsUploading(false)
          onComplete(data.scanId)
          onClose()
        }
      }, 2200)

      setTimeout(() => {
        if (isUploading) {
          clearInterval(poll)
          setIsUploading(false)
          onComplete(data.scanId)
          onClose()
        }
      }, 45000)
    } catch (err) {
      console.error(err)
      alert('Upload failed. Make sure backend is running on port 4000.')
      setIsUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100]">
      <div className="bg-white w-full max-w-md mx-4 rounded-3xl overflow-hidden">
        <div className="px-6 py-5 border-b flex justify-between">
          <div className="font-semibold">Upload APK for Real Analysis</div>
          <button onClick={onClose} className="text-xl">×</button>
        </div>

        <div className="p-6">
          <div 
            onClick={() => document.getElementById('real-apk-upload')?.click()}
            className="border-2 border-dashed border-slate-300 rounded-3xl h-44 flex flex-col items-center justify-center cursor-pointer hover:border-slate-400"
          >
            <div className="text-4xl mb-3">📦</div>
            <div className="font-semibold">Drop APK or click to select</div>
            <div className="text-xs text-slate-500 mt-1">Real parsing with DEX + Manifest</div>
            <input id="real-apk-upload" type="file" accept=".apk" className="hidden" onChange={handleFile} />
          </div>

          {file && (
            <div className="mt-4 text-sm bg-slate-50 p-3 rounded-2xl">
              {file.name} • {(file.size / 1024 / 1024).toFixed(1)} MB
            </div>
          )}

          {isUploading && (
            <div className="mt-4">
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-2 bg-slate-900 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="text-center text-xs mt-2 text-slate-500">Analyzing with real parser + BullMQ...</div>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={isUploading}>Cancel</Button>
          <Button 
            className="flex-1" 
            onClick={uploadAndAnalyze}
            disabled={!file || isUploading}
          >
            {isUploading ? "Processing..." : "Upload & Start Real Analysis"}
          </Button>
        </div>
      </div>
    </div>
  )
}
