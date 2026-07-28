'use client'

import { create } from 'zustand'
import React from 'react'

interface User {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'SECURITY_ANALYST' | 'DEVELOPER' | 'VIEWER'
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: {
    id: 'user_001',
    email: 'security@company.com',
    name: 'Sarah Chen',
    role: 'SECURITY_ANALYST',
  },
  isAuthenticated: true,
  
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
  setUser: (user) => set({ user }),
}))

// Simple AuthProvider for compatibility (wraps children)
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
