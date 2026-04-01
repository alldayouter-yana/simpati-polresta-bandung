'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function KabagDashboard() {
  const [stats, setStats] = useState({
    total_3bulan: 0,
    rata_waktu_proses: 0,
    dalam_proses: 0,
    kepuasan: 8.7,
  })
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Get data 3 bulan terakhir
      const threeMonthsAgo = new Date()
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)

      const { data, error } = await supabase
        .from('naskah')
        .select('*')
        .gte('tgl_terima_watpers', threeMonthsAgo.toISOString().split('T')[0])

      if (error) {
        console.error('Error:', error)
      } else {
        const total = data?.length || 0
        const dalam_proses = data?.filter(n => n.status !== 'selesai' && n.status !== 'ditolak').length || 0
        
        // Hitung rata-rata waktu proses (dari data yang selesai)
        const selesai = data?.filter(n => n.status === 'selesai' && n.total_hari_proses) || []
        const totalHari = selesai.reduce((sum, n) => sum + (n.total_hari_proses || 0), 0)
        const rataWaktu = selesai.length > 0 ? totalHari / selesai.length : 0

        setStats({
          total_3bulan: total,
          rata_waktu_proses: Math.round(rataWaktu * 10) / 10,
          dalam_proses,
          kepuasan: 8.7, // Hardcoded untuk demo
        })

        // Group by month untuk chart
        const grouped = data?.reduce((acc: any, item) => {
          const month = new Date(item.tgl_terima_watpers).toLocaleDateString('id-ID', { month: 'short' })
          acc[month] = (acc[month] || 0) + 1
          return acc
        }, {})

        setMonthlyData(Object.entries(grouped || {}).map(([month, count]) => ({ month, count })))
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Kabag SDM</h1>
        <p className="text-gray-600 mt-1">Monitoring dan laporan strategis</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm opacity-90">Total Pengajuan</h3>
            <svg className="w-8 h-8 opacity-80" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" clipRule="evenodd"/>
            </svg>
          </div>
          <p className="text-4xl font-bold">{stats.total_3bulan}</p>
          <p className="text-sm mt-2 opacity-75">3 bulan terakhir</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm opacity-90">Rata-rata Proses</h3>
            <svg className="w-8 h-8 opacity-80" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
            </svg>
          </div>
          <p className="text-4xl font-bold">{stats.rata_waktu_proses}</p>
          <p className="text-sm mt-2 opacity-75">hari kerja</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-6 rounded-xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm opacity-90">Dalam Proses</h3>
            <svg className="w-8 h-8 opacity-80" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd"/>
            </svg>
          </div>
          <p className="text-4xl font-bold">{stats.dalam_proses}</p>
          <p className="text-sm mt-2 opacity-75">naskah</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm opacity-90">Kepuasan</h3>
            <svg className="w-8 h-8 opacity-80" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.536 5.879a1 1 0 001.415 0 3 3 0 014.242 0 1 1 0 001.415-1.415 5 5 0 00-7.072 0 1 1 0 000 1.415z" clipRule="evenodd"/>
            </svg>
          </div>
          <p className="text-4xl font-bold">{stats.kepuasan}</p>
          <p className="text-sm mt-2 opacity-75">dari 10</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-4">Statistik Pengajuan per Bulan</h2>
          <div className="h-64">
            {monthlyData.length > 0 ? (
              <div className="space-y-3">
                {monthlyData.map((item, idx) => (
                  <div key={idx} className="flex items-center">
                    <div className="w-20 text-sm font-medium text-gray-600">{item.month}</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-8 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full flex items-center justify-end pr-3 text-white text-sm font-bold"
                        style={{ width: `${(item.count / Math.max(...monthlyData.map(d => d.count))) * 100}%` }}
                      >
                        {item.count}
                      </div>
                    </div>
                  </div>
                ))}
