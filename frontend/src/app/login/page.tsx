"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { Mail } from 'lucide-react'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold mx-auto mb-6 text-xl">C</div>
          <h1 className="text-3xl font-bold mb-3">Welcome to CloudAI PDF</h1>
          <p className="text-white/40">Enter your email to receive a magic link.</p>
        </div>

        <div className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="name@company.com"
              className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/5 outline-none focus:border-indigo-500/50 transition-colors text-white"
            />
          </div>
          <button className="w-full py-4 rounded-2xl bg-indigo-500 hover:bg-indigo-600 font-bold transition-all shadow-xl shadow-indigo-500/20">
            Continue with Email
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest text-white/20"><span className="bg-[#050505] px-4">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all font-medium">
              GitHub
            </button>
            <button className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all font-medium">
              Google
            </button>
          </div>
        </div>

        <p className="mt-10 text-center text-sm text-white/30">
          By continuing, you agree to our <a href="#" className="text-white/60 hover:text-white underline underline-offset-4">Terms of Service</a> and <a href="#" className="text-white/60 hover:text-white underline underline-offset-4">Privacy Policy</a>.
        </p>
      </div>
    </div>
  )
}
