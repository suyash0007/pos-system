'use client'

import { useState, useEffect } from 'react'
import { getMenuItems, getCategories, getMenuData, toggleMenuItemAvailability, deleteMenuItem, seedMenuData } from '@/app/actions/menu'
import { CategoryManager } from '@/components/menu/category-manager'
import { AddItemModal } from '@/components/menu/add-item-modal'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Trash2, Filter } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { RecipeBuilder } from '@/components/menu/recipe-builder'
import { ClipboardList } from 'lucide-react'

export default function MenuPage() {
  const [items, setItems] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'all'>('all')
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [recipeOpen, setRecipeOpen] = useState(false)
  const { toast } = useToast()

  const fetchData = async () => {
    setLoading(true)
    const { items, categories, error } = await getMenuData()
    
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setItems(items)
      setCategories(categories)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleToggle = async (id: string, current: boolean) => {
    const { error } = await toggleMenuItemAvailability(id, !current)
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setItems(prev => prev.map(item => item.id === id ? { ...item, is_available: !current } : item))
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this menu item?')) return
    const { error } = await deleteMenuItem(id)
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setItems(prev => prev.filter(item => item.id !== id))
    }
  }

  const filteredItems = selectedCategoryId === 'all' 
    ? items 
    : items.filter(item => item.category_id === selectedCategoryId)

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end bg-background-secondary/50 p-6 rounded-2xl border border-border backdrop-blur-sm gap-4">
        <div>
          <h1 className="text-4xl font-black text-text-primary tracking-tight">Menu Book</h1>
          <p className="text-text-secondary mt-1 text-lg">Curate your restaurant's culinary offerings.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <CategoryManager categories={categories} onRefresh={fetchData} />
          <AddItemModal categories={categories} onAdded={fetchData} />
        </div>
      </div>

      {/* Category Tabs */}
      {!loading && (categories.length > 0 || items.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <button
            onClick={() => setSelectedCategoryId('all')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all border",
              selectedCategoryId === 'all'
                ? "bg-accent-primary border-accent-primary text-white shadow-lg shadow-accent-primary/20"
                : "bg-background-secondary border-border text-text-secondary hover:border-accent-primary/50"
            )}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-sm font-bold transition-all border",
                selectedCategoryId === cat.id
                  ? "bg-accent-primary border-accent-primary text-white shadow-lg shadow-accent-primary/20"
                  : "bg-background-secondary border-border text-text-secondary hover:border-accent-primary/50"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-44 bg-background-secondary animate-pulse rounded-2xl border border-border" />
          ))}
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item.id} className="bg-background-secondary border border-border p-5 rounded-2xl flex items-start gap-4 group transition-all hover:border-accent-primary/50 hover:shadow-xl shadow-accent-primary/5 relative overflow-hidden">
               {/* Availability Overlay for Hidden Items */}
               {!item.is_available && (
                 <div className="absolute top-0 right-0 p-2 pointer-events-none">
                    <span className="bg-background-elevated/80 backdrop-blur-md px-2 py-1 rounded-md text-[8px] font-black uppercase text-text-secondary border border-border">Hidden</span>
                 </div>
               )}

               <div className="w-20 h-20 bg-background-elevated rounded-2xl flex items-center justify-center text-4xl shadow-inner border border-border/50 shrink-0 overflow-hidden">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    item.categories?.name?.toLowerCase().includes('drink') ? '☕' : 
                    item.categories?.name?.toLowerCase().includes('dessert') ? '🍰' :
                    item.categories?.name?.toLowerCase().includes('side') ? '🍟' : '🍔'
                  )}
               </div>
               <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start pt-1">
                     <div className="min-w-0">
                        <h3 className="font-bold text-lg text-text-primary truncate" title={item.name}>{item.name}</h3>
                        <p className="text-[10px] font-bold text-accent-primary uppercase tracking-widest">{item.categories?.name || 'Uncategorized'}</p>
                     </div>
                     <div className="text-right shrink-0">
                        <p className="text-lg font-mono font-black text-text-primary leading-none">${Number(item.base_price).toFixed(2)}</p>
                     </div>
                  </div>
                  
                   <div className="flex items-center justify-between mt-6">
                      <div className="flex items-center gap-3">
                         <button 
                            onClick={() => {
                              setSelectedItem(item)
                              setRecipeOpen(true)
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-background-elevated hover:bg-background-elevated/80 border border-border/50 rounded-xl text-[10px] font-black uppercase tracking-tighter text-text-secondary hover:text-accent-primary transition-all active:scale-95"
                         >
                            <ClipboardList size={12} /> Recipe
                         </button>
                         <div className="h-4 w-[1px] bg-border/20 mx-1" />
                         <Switch 
                             checked={item.is_available} 
                             onCheckedChange={() => handleToggle(item.id, item.is_available)}
                         />
                      </div>
                      <button 
                         onClick={() => handleDelete(item.id)}
                         className="p-2 text-text-secondary hover:text-status-red transition-colors opacity-0 group-hover:opacity-100"
                         title="Delete Item"
                      >
                        <Trash2 size={16} />
                      </button>
                   </div>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-20 bg-background-secondary border-2 border-dashed border-border rounded-3xl text-center">
          <div className="w-20 h-20 bg-accent-primary/5 rounded-full flex items-center justify-center mb-6">
             {selectedCategoryId === 'all' ? (
               <span className="text-4xl">🍽️</span>
             ) : (
               <Filter className="text-accent-primary w-10 h-10" />
             )}
          </div>
          <h3 className="text-xl font-bold text-text-primary">
            {selectedCategoryId === 'all' 
              ? "Your menu is currently empty" 
              : `No items in this category`}
          </h3>
          <p className="text-text-secondary max-w-sm mt-2">
            {selectedCategoryId === 'all'
              ? "Start by creating categories like 'Mains' or 'Drinks', then add your dishes."
              : "Try selecting another category or add a new item to this one."}
          </p>
          {selectedCategoryId === 'all' && items.length === 0 && (
            <Button 
                variant="outline" 
                className="mt-6 border-accent-primary text-accent-primary hover:bg-accent-primary/10"
                onClick={async () => {
                    const { success, error } = await seedMenuData()
                    if (success) {
                        toast({ title: 'Success', description: 'Sample menu seeded!' })
                        fetchData()
                    } else {
                        toast({ title: 'Error', description: error, variant: 'destructive' })
                    }
                }}
            >
                Seed Sample Menu
            </Button>
          )}
          {selectedCategoryId !== 'all' && (
            <Button 
              variant="link" 
              className="mt-4 text-accent-primary"
              onClick={() => setSelectedCategoryId('all')}
            >
              Show all items
            </Button>
          )}
        </div>
      )}
      <RecipeBuilder 
        item={selectedItem} 
        open={recipeOpen} 
        onOpenChange={setRecipeOpen} 
      />
    </div>
  )
}
