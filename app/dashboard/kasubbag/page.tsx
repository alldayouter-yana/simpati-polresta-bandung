'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function KasubbagDashboard() {
  const [naskahPending, setNaskahPending] = useState<any[]>([])
  const [stats, setStats] = useState({
    menunggu_approval: 0,
    approved: 0,
    ditolak: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Get naskah yang perlu approval
      const { data, error } = await supabase
        .from('naskah')
        .select('*')
        .in('status', ['cek_paur', 'cek_kabag'])
        .order('created_at', { ascending: false })

      if (error) {
