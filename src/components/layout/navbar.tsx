'use client'

import { cn } from '@/lib/utils'
import Link from 'next/link'
import { LogOut, User } from 'lucide-react'
import { signOut } from '@/app/actions/auth'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

export function Navbar() {
  return (
    <nav className="h-16 w-full bg-background-secondary border-b border-border flex items-center justify-between px-6 shrink-0 z-50">
      <Link href="/dashboard" className="flex items-center gap-3 group">
        <div className="w-8 h-8 bg-accent-primary rounded-lg flex items-center justify-center shadow-lg shadow-accent-primary/20 rotate-3 transition-transform group-hover:scale-110 group-active:scale-95">
          <span className="text-white text-sm font-bold">TT</span>
        </div>
        <span className="text-lg font-black text-text-primary tracking-tighter italic transition-colors group-hover:text-text-primary/80">
          TABLE<span className="text-accent-primary">TAP</span>
        </span>
      </Link>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 pr-4 border-r border-border">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-text-primary">Admin User</p>
            <p className="text-[10px] text-text-secondary">Owner</p>
          </div>
          <Avatar className="h-8 w-8 border border-border">
            <AvatarImage src="" />
            <AvatarFallback className="bg-background-elevated text-text-secondary">
              <User size={14} />
            </AvatarFallback>
          </Avatar>
        </div>
        
        <button
          onClick={() => signOut()}
          className="p-2 text-text-secondary hover:text-status-red hover:bg-status-red/10 rounded-lg transition-all duration-200"
          title="Sign Out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </nav>
  )
}
