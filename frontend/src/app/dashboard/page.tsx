"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  Clock,
  Trash2,
  Download,
  BarChart3,
  Search,
  Plus
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const data = [
  { name: 'May 1', mbs: 40 },
  { name: 'May 5', mbs: 70 },
  { name: 'May 10', mbs: 45 },
  { name: 'May 15', mbs: 90 },
  { name: 'May 20', mbs: 125.5 },
]

export default function DashboardPage() {
  const [history, setHistory] = useState([
    { id: 1, name: 'Project_Proposal.docx', size: '2.4 MB', date: '2 hours ago', type: 'PDF' },
    { id: 2, name: 'Q1_Report.xlsx', size: '1.1 MB', date: 'Yesterday', type: 'PDF' },
    { id: 3, name: 'Brand_Guidelines.pdf', size: '15.2 MB', date: '3 days ago', type: 'OCR' },
  ])

  return (
    <div className="flex h-screen bg-[#050505] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 flex flex-col p-6">
        <div className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold">C</div>
          <span className="text-lg font-bold tracking-tight">CloudAI <span className="text-indigo-400">PDF</span></span>
        </div>

        <nav className="flex-1 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 text-indigo-400 font-medium">
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:bg-white/5 transition-colors font-medium">
            <FileText size={18} /> My Files
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:bg-white/5 transition-colors font-medium">
            <BarChart3 size={18} /> Analytics
          </button>
        </nav>

        <div className="mt-auto space-y-2 pt-6 border-t border-white/5">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:bg-white/5 transition-colors font-medium">
            <Settings size={18} /> Settings
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-500/80 hover:bg-rose-500/10 transition-colors font-medium">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-10">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, Jules</h1>
            <p className="text-white/40">You've processed 125.5 MB of documents this month.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-600 font-bold transition-colors">
            <Plus size={20} /> New Task
          </button>
        </div>

        {/* Analytics Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-10">
          <div className="lg:col-span-2 p-8 rounded-3xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold">Usage History</h3>
              <div className="text-xs text-white/40 uppercase tracking-widest">May 2024</div>
            </div>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorMbs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                  <XAxis dataKey="name" stroke="#ffffff20" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff20" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#6366f1' }}
                  />
                  <Area type="monotone" dataKey="mbs" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorMbs)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-6">
                <Clock className="text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Free Tier</h3>
              <p className="text-white/70">80% of monthly limit reached.</p>
            </div>
            <button className="w-full py-4 rounded-2xl bg-white text-black font-bold hover:bg-white/90 transition-all">
              Upgrade to Premium
            </button>
          </div>
        </div>

        {/* Recent Files */}
        <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold">Recent Activity</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              <input
                type="text"
                placeholder="Search files..."
                className="bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-indigo-500/50"
              />
            </div>
          </div>

          <div className="space-y-4">
            {history.map((file) => (
              <div key={file.id} className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 hover:bg-white/[0.02] transition-colors group">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-indigo-400 transition-colors">
                  <FileText size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{file.name}</h4>
                  <div className="flex items-center gap-3 text-xs text-white/30 mt-1">
                    <span>{file.size}</span>
                    <span>•</span>
                    <span>{file.type}</span>
                    <span>•</span>
                    <span>{file.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all">
                    <Download size={18} />
                  </button>
                  <button className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-rose-500 transition-all">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
