'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Shield, 
  LayoutDashboard, 
  FolderOpen, 
  Search, 
  FileText, 
  Code2, 
  Users,
  AlertTriangle
} from 'lucide-react'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderOpen },
  { href: '/findings', label: 'Findings', icon: Search },
  { href: '/premium-risk', label: 'Premium Bypass Risk', icon: AlertTriangle },
  { href: '/code', label: 'Code Explorer', icon: Code2 },
  { href: '/reports', label: 'Reports', icon: FileText },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-white border-r h-screen flex flex-col">
      <div className="p-6 border-b flex items-center gap-x-3">
        <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center">
          <Shield className="w-4.5 h-4.5 text-white" />
        </div>
        <div>
          <div className="font-bold tracking-tighter text-xl">APKSec</div>
          <div className="text-[10px] -mt-1 text-slate-400 font-medium">ENTERPRISE</div>
        </div>
      </div>

      <div className="p-3 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-x-3 px-3 py-[9px] rounded-2xl text-sm mb-1 font-medium transition-colors ${
                isActive 
                  ? 'bg-slate-900 text-white' 
                  : 'hover:bg-slate-100 text-slate-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          )
        })}
      </div>

      <div className="p-4 border-t text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
          <span>Production • 4 workers online</span>
        </div>
      </div>
    </div>
  )
}
