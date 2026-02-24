'use client'

import { useState, useEffect } from 'react'
import { getTables, addTable, deleteTable, seedInitialTables, updateTableStatus } from '@/app/actions/tables'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, Settings2, X, Check, RotateCcw } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import type { Table } from '@/types/pos'

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchTables = async () => {
    setLoading(true)
    const { data, error } = await getTables()
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setTables(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchTables()
  }, [])

  const handleAddTable = async () => {
    const nextNumber = tables.length > 0 
      ? Math.max(...tables.map(t => t.table_number)) + 1 
      : 1
    
    const { error } = await addTable(nextNumber)
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      fetchTables()
      toast({ title: 'Success', description: `Table ${nextNumber} added.` })
    }
  }

  const handleDeleteTable = async (id: string) => {
    if (!confirm('Are you sure you want to delete this table?')) return

    const { error } = await deleteTable(id)
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setTables(prev => prev.filter(t => t.id !== id))
      toast({ title: 'Success', description: 'Table deleted.' })
    }
  }

  const handleSeedTables = async () => {
    const { error } = await seedInitialTables(10)
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      fetchTables()
      toast({ title: 'Success', description: '10 tables generated.' })
    }
  }

  const handleReleaseTable = async (tableId: string) => {
    // 1. Update local state
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'free' } : t))
    
    // 2. Update DB
    const res = await updateTableStatus(tableId, 'free')
    
    if (res.success) {
      toast({ title: 'Table Released', description: 'Table is now available.' })
    } else {
      toast({ title: 'Error', description: 'Failed to release table', variant: 'destructive' })
      fetchTables() // Refresh to revert local state
    }
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Table Map</h1>
          <p className="text-text-secondary mt-1">Real-time status of your restaurant floor.</p>
        </div>
        <div className="flex gap-2">
          {isEditMode && tables.length === 0 && (
            <Button variant="outline" onClick={handleSeedTables} size="sm">
              Quick Seed (10)
            </Button>
          )}
          <Button 
            variant={isEditMode ? "secondary" : "outline"} 
            onClick={() => setIsEditMode(!isEditMode)}
            size="sm"
            className="gap-2"
          >
            {isEditMode ? <Check size={16} /> : <Settings2 size={16} />}
            {isEditMode ? 'Done' : 'Manage Map'}
          </Button>
          {isEditMode && (
            <Button onClick={handleAddTable} size="sm" className="gap-2 bg-accent-primary hover:bg-accent-primary/90">
              <Plus size={16} /> Add Table
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-[160px] rounded-2xl bg-background-elevated animate-pulse" />
          ))}
        </div>
      ) : tables.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {tables.map((table) => (
            <div 
              key={table.id} 
              className={cn(
                "p-6 rounded-3xl border flex flex-col items-center justify-center min-h-[170px] transition-all relative group shadow-sm",
                table.status === 'occupied' 
                  ? 'bg-status-amber/5 border-status-amber/20' 
                  : 'bg-background-secondary border-border',
                !isEditMode && table.status === 'free' && "hover:border-accent-primary"
              )}
            >
               {isEditMode && (
                 <button 
                  onClick={() => handleDeleteTable(table.id)}
                  className="absolute top-4 right-4 p-2 text-status-red hover:bg-status-red/10 rounded-xl transition-colors"
                 >
                   <Trash2 size={16} />
                 </button>
               )}

               {!isEditMode && table.status === 'occupied' && (
                 <button 
                  onClick={() => handleReleaseTable(table.id)}
                  className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 bg-status-amber text-white text-[10px] font-bold rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg"
                 >
                   <RotateCcw size={12} strokeWidth={3} /> RELEASE
                 </button>
               )}

               <span className={cn(
                 "text-4xl font-black mb-2 transition-colors",
                 table.status === 'occupied' ? "text-status-amber" : "text-text-primary"
               )}>{table.label}</span>
               
               <div className="flex items-center gap-2">
                 <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    table.status === 'free' ? 'bg-status-green animate-pulse' : 'bg-status-amber'
                 )} />
                 <span className={cn(
                   "text-[10px] font-bold uppercase tracking-widest",
                   table.status === 'free' ? 'text-status-green' : 'text-status-amber'
                 )}>
                   {table.status === 'occupied' ? 'Occupied' : 'Available'}
                 </span>
               </div>
               
               {table.status === 'occupied' && (
                 <p className="text-[10px] text-text-secondary mt-2 font-medium bg-background-secondary px-2 py-0.5 rounded border border-border/50">Dinner Service</p>
               )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 bg-background-secondary border border-border border-dashed rounded-xl text-center">
          <p className="text-text-secondary italic mb-4">No tables configured.</p>
          <Button onClick={handleAddTable} variant="outline" className="gap-2">
            <Plus size={16} /> Add First Table
          </Button>
        </div>
      )}
    </div>
  )
}

import { cn } from '@/lib/utils'
