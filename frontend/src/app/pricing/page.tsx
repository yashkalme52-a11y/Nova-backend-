"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Zap, Crown } from 'lucide-react'

export default function PricingPage() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')

  const tiers = [
    {
      name: "Free",
      price: 0,
      icon: Zap,
      features: ["5 Conversions / month", "10MB Max file size", "Community Support", "Basic OCR"],
      button: "Get Started",
      color: "indigo"
    },
    {
      name: "Premium",
      price: billing === 'monthly' ? 19 : 149,
      icon: Crown,
      features: ["Unlimited Conversions", "2GB Max file size", "Priority Support", "Advanced AI OCR", "Batch Processing"],
      button: "Upgrade Now",
      popular: true,
      color: "purple"
    }
  ]

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-32 pb-20 px-8">
      <div className="max-w-7xl mx-auto text-center mb-16">
        <h1 className="text-5xl font-bold mb-6">Simple, Transparent Pricing</h1>
        <p className="text-white/50 text-xl max-w-2xl mx-auto">Choose the plan that fits your workflow. Scale as you grow.</p>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center mt-10 gap-4">
          <span className={billing === 'monthly' ? 'text-white' : 'text-white/40'}>Monthly</span>
          <button
            onClick={() => setBilling(billing === 'monthly' ? 'annual' : 'monthly')}
            className="w-14 h-7 bg-white/10 rounded-full relative p-1 transition-colors"
          >
            <motion.div
              animate={{ x: billing === 'monthly' ? 0 : 28 }}
              className="w-5 h-5 bg-indigo-500 rounded-full"
            />
          </button>
          <div className="flex items-center gap-2">
            <span className={billing === 'annual' ? 'text-white' : 'text-white/40'}>Annual</span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold uppercase tracking-wider">Save 35%</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
        {tiers.map((tier, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`relative p-10 rounded-[32px] border ${
              tier.popular ? 'border-indigo-500 bg-indigo-500/5' : 'border-white/5 bg-white/[0.02]'
            }`}
          >
            {tier.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-indigo-500/20">
                Most Popular
              </div>
            )}
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-3 rounded-2xl ${tier.popular ? 'bg-indigo-500/10 text-indigo-500' : 'bg-white/5 text-white/40'}`}>
                <tier.icon size={24} />
              </div>
              <h3 className="text-2xl font-bold">{tier.name}</h3>
            </div>
            <div className="mb-8">
              <span className="text-6xl font-bold">${tier.price}</span>
              <span className="text-white/40 ml-2">/{billing === 'monthly' ? 'mo' : 'yr'}</span>
            </div>
            <ul className="space-y-4 mb-10">
              {tier.features.map((f, j) => (
                <li key={j} className="flex items-center gap-3 text-white/70">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            <button className={`w-full py-4 rounded-2xl font-bold transition-all ${
              tier.popular
                ? 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-xl shadow-indigo-500/20'
                : 'bg-white/5 text-white hover:bg-white/10'
            }`}>
              {tier.button}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
