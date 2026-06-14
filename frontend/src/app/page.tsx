"use client"

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, CheckCircle2, Loader2, Zap, Shield, Globe } from 'lucide-react'
import HeroScene from '@/components/HeroScene'
import { uploadFile, getJobStatus, getDownloadUrl } from '@/lib/api'

export default function LandingPage() {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'done'>('idle')
  const [progress, setProgress] = useState(0)
  const [processedFile, setProcessedFile] = useState<string | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) startUpload(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) startUpload(file)
  }

  const startUpload = async (file: File) => {
    try {
      setUploadStatus('uploading')
      const { job_id } = await uploadFile(file, (p) => setProgress(p))

      setUploadStatus('processing')
      pollStatus(job_id)
    } catch (error) {
      console.error("Upload failed", error)
      setUploadStatus('idle')
    }
  }

  const pollStatus = async (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const { status, result } = await getJobStatus(jobId)
        if (status === 'SUCCESS' && result) {
          clearInterval(interval)
          setProcessedFile(result.output_file)
          setUploadStatus('done')
        }
      } catch (error) {
        console.error("Status check failed", error)
        clearInterval(interval)
        setUploadStatus('idle')
      }
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold">C</div>
          <span className="text-xl font-bold tracking-tight">CloudAI <span className="text-indigo-400">PDF</span></span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="/pricing" className="hover:text-white transition-colors">Pricing</a>
          <button className="px-5 py-2 rounded-full bg-white text-black hover:bg-white/90 transition-all font-semibold">Get Started</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold mb-6 uppercase tracking-wider">
              <Zap size={14} /> Next-Gen Document Intelligence
            </div>
            <h1 className="text-6xl md:text-7xl font-bold leading-[1.1] mb-8">
              The elite <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">3D PDF Hub</span>
            </h1>
            <p className="text-lg text-white/50 mb-10 max-w-lg leading-relaxed">
              Experience document processing like never before. 100% open-source engine, immersive 3D workflows, and enterprise-grade security.
            </p>

            {/* Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('fileInput')?.click()}
              className={`relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-500 p-8 text-center ${
                isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-105' : 'border-white/10 hover:border-white/20 bg-white/5'
              }`}
            >
              <input
                id="fileInput"
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
              <AnimatePresence mode="wait">
                {uploadStatus === 'idle' && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors duration-500">
                      <Upload size={32} />
                    </div>
                    <div>
                      <p className="font-semibold text-lg">Drop your file here</p>
                      <p className="text-white/40 text-sm mt-1">Word, Excel, PPT, or PDF</p>
                    </div>
                  </motion.div>
                )}

                {uploadStatus === 'uploading' && (
                  <motion.div key="uploading" className="w-full space-y-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Uploading...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-indigo-500"
                      />
                    </div>
                  </motion.div>
                )}

                {uploadStatus === 'processing' && (
                  <motion.div key="processing" className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
                    <p className="font-semibold text-indigo-400">AI Engines Working...</p>
                  </motion.div>
                )}

                {uploadStatus === 'done' && (
                  <motion.div key="done" className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                      <CheckCircle2 size={32} />
                    </div>
                    <div>
                      <p className="font-semibold text-lg text-emerald-400">Processing Complete!</p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          window.open(getDownloadUrl(processedFile!), '_blank')
                        }}
                        className="mt-4 px-6 py-2 rounded-xl bg-white text-black font-bold hover:scale-105 transition-transform"
                      >
                        Download Result
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <div className="hidden lg:block relative">
            <HeroScene />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { icon: Shield, title: "Zero-Knowledge", desc: "Files are processed in-memory and wiped permanently after 1 hour." },
              { icon: Globe, title: "Open-Source Power", desc: "Built on LibreOffice & Tesseract. No third-party conversion APIs." },
              { icon: Zap, title: "Hyper-Speed", desc: "Background job queues ensure your workflow is never interrupted." }
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-3xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                <f.icon className="text-indigo-500 mb-6" size={32} />
                <h3 className="text-xl font-bold mb-4">{f.title}</h3>
                <p className="text-white/40 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
