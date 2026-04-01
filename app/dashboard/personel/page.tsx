'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function PersonelDashboard() {
  const [user, setUser] = useState<any>(null)
  const [personelData, setPersonelData] = useState<any>(null)
  const [riwayat, setRiwayat] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Get current user
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      setUser(currentUser)

      if (currentUser) {
        // Get personel data by email
        const { data: personel } = await supabase
          .from('personel')
          .select('*')
          .eq('email', currentUser.email)
          .single()

        setPersonelData(personel)

        // Get riwayat pengajuan
        if (personel) {
          const { data: naskahData } = await supabase
            .from('naskah')
            .select('*')
            .eq('nrp', personel.nrp)
            .order('created_at', { ascending: false })
            .limit(10)

          setRiwayat(naskahData || [])
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'draft_konseptor': 'border-gray-500',
      'cek_paur': 'border-blue-500',
      'cek_kabag': 'border-yellow-500',
      'paraf_kasium': 'border-purple-500',
      'ttd_pimpinan': 'border-orange-500',
      'selesai': 'border-green-500',
      'tertunda': 'border-red-500',
    }
    return colors[status] || 'border-gray-500'
  }

  const getStatusBg = (status: string) => {
    const colors: Record<string, string> = {
      'selesai': 'bg-green-100 text-green-800',
      'tertunda': 'bg-red-100 text-red-800',
    }
    return colors[status] || 'bg-yellow-100 text-yellow-800'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const sisaKuota = personelData?.sisa_kuota_2026 || 0
  const totalKuota = personelData?.kuota_cuti_tahunan || 12
  const persentase = (sisaKuota / totalKuota) * 100

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Status Pengajuan Cuti/Izin</h1>
        <p className="text-gray-600 mt-1">
          {personelData?.nama} - {personelData?.pangkat} - {personelData?.satfung}
        </p>
      </div>

      {/* Kuota Card */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 mb-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Sisa Kuota Cuti Tahunan 2026</h2>
          <svg className="w-12 h-12 opacity-80" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2
