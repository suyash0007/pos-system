'use client'

import { Utensils } from 'lucide-react'

export function SyncDataLoader() {
  return (
    <div className="h-full flex flex-col items-center justify-center bg-background p-6 min-h-[400px]">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-accent-primary/20 border-t-accent-primary rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Utensils className="text-accent-primary animate-pulse" size={24} />
        </div>
      </div>
      <div className="mt-8 text-center">
        <h2 className="text-2xl font-black text-text-primary tracking-tight">Syncing Store Data</h2>
        <p className="text-text-secondary mt-2 animate-pulse font-medium">Preparing your digital floor map and menu...</p>
      </div>
      
      {/* Subtle background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
         <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-accent-primary/5 rounded-full blur-[80px]" />
         <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-status-purple/5 rounded-full blur-[80px]" />
      </div>
    </div>
  )
}
