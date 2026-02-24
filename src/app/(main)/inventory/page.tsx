'use client'

import { useState, useEffect } from 'react'
import { getIngredients, deleteIngredient, seedIngredients } from '@/app/actions/inventory'
import { AddIngredientModal } from '@/components/inventory/add-ingredient-modal'
import { EditIngredientModal } from '@/components/inventory/edit-ingredient-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Trash2, AlertTriangle, Search, Edit2 } from 'lucide-react'
import type { Ingredient } from '@/types/pos'

export default function InventoryPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const { toast } = useToast()

  const fetchInventory = async () => {
    setLoading(true)
    const { data, error } = await getIngredients()
    if (!error) setIngredients(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchInventory()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this ingredient?')) return
    const { error } = await deleteIngredient(id)
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setIngredients(prev => prev.filter(item => item.id !== id))
    }
  }

  const getStatus = (item: any) => {
    if (item.current_stock <= 0) return 'critical'
    if (item.current_stock <= item.reorder_threshold) return 'low'
    return 'ok'
  }

  const filteredIngredients = ingredients.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Inventory</h1>
          <p className="text-text-secondary mt-1">Manage ingredients and stock levels.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
            <Input 
              placeholder="Search ingredients..." 
              className="pl-9 bg-background-secondary border-border"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <AddIngredientModal onAdded={fetchInventory} />
        </div>
      </div>

      <div className="bg-background-secondary border border-border rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-background-elevated">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-secondary">Ingredient</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-secondary">Current Stock</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-secondary">Unit</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-secondary">Status</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-secondary text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="flex justify-center items-center gap-2 text-text-secondary">
                    <Loader2 className="animate-spin" size={20} /> Loading inventory...
                  </div>
                </td>
              </tr>
            ) : filteredIngredients.length > 0 ? (
              filteredIngredients.map((item) => {
                const status = getStatus(item)
                return (
                  <tr key={item.id} className="hover:bg-background-elevated/30 transition-colors group">
                    <td className="px-6 py-4 font-bold text-text-primary">{item.name}</td>
                    <td className="px-6 py-4 font-mono text-text-primary">{item.current_stock}</td>
                    <td className="px-6 py-4 text-text-secondary">{item.unit}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1 w-fit ${
                        status === 'ok' ? 'bg-status-green/10 text-status-green' :
                        status === 'low' ? 'bg-status-amber/10 text-status-amber' :
                        'bg-status-red/10 text-status-red'
                      }`}>
                        {status === 'low' && <AlertTriangle size={10} />}
                        {status === 'critical' && <AlertTriangle size={10} />}
                        {status === 'ok' ? 'Healthy' : status === 'low' ? 'Low Stock' : 'Critical'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button 
                          onClick={() => {
                            setSelectedIngredient(item)
                            setEditOpen(true)
                          }}
                          className="p-2 text-text-secondary hover:text-accent-primary transition-all"
                          title="Edit"
                        >
                           <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-text-secondary hover:text-status-red transition-all"
                          title="Delete"
                        >
                           <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : ingredients.length > 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center text-text-secondary italic">
                  No ingredients matching "{searchQuery}"
                </td>
              </tr>
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <p className="text-text-secondary italic mb-4">No ingredients found.</p>
                    <Button 
                        variant="outline" 
                        size="sm"
                        className="border-accent-primary text-accent-primary hover:bg-accent-primary/10"
                        onClick={async () => {
                            const { success, error } = await seedIngredients()
                            if (success) {
                                toast({ title: 'Success', description: 'Sample ingredients seeded!' })
                                fetchInventory()
                            } else {
                                toast({ title: 'Error', description: error, variant: 'destructive' })
                            }
                        }}
                    >
                        Seed Sample Ingredients
                    </Button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <EditIngredientModal 
        ingredient={selectedIngredient} 
        open={editOpen} 
        onOpenChange={setEditOpen}
        onUpdated={fetchInventory}
      />
    </div>
  )
}
