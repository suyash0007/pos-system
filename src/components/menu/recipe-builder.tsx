'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles, Plus, Trash2, Save, AlertTriangle } from 'lucide-react'
import { getIngredients, createMissingIngredients } from '@/app/actions/inventory'
import { getRecipe, saveRecipe } from '@/app/actions/recipes'
import { suggestRecipe } from '@/app/actions/ai'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface RecipeBuilderProps {
  item: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RecipeBuilder({ item, open, onOpenChange }: RecipeBuilderProps) {
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [ingredients, setIngredients] = useState<any[]>([])
  const [inventory, setInventory] = useState<any[]>([])
  const { toast } = useToast()

  const fetchData = async () => {
    if (!item) return
    setLoading(true)
    const [recipeRes, invRes] = await Promise.all([
      getRecipe(item.id),
      getIngredients()
    ])

    if (!recipeRes.error) {
      setIngredients(recipeRes.data?.map((r: any) => ({
        ingredient_id: r.ingredient_id,
        quantity_used: r.quantity_used,
        name: r.ingredients?.name,
        unit: r.ingredients?.unit
      })) || [])
    }

    if (!invRes.error) {
      setInventory(invRes.data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    if (open && item) {
      fetchData()
    }
  }, [open, item])

  const handleAskAI = async () => {
    setAiLoading(true)
    const result = await suggestRecipe(item.name)
    setAiLoading(false)

    if (result.error) {
      toast({ title: 'AI Error', description: result.error, variant: 'destructive' })
      return
    }

    // Process AI suggestions: Try to match with existing inventory
    const suggestions = result.data.map((aiItem: any) => {
      // Improved fuzzy matching
      const aiName = aiItem.name.toLowerCase().trim()
      const match = inventory.find(i => {
        const invName = i.name.toLowerCase().trim()
        return invName === aiName || 
               invName.includes(aiName) || 
               aiName.includes(invName) ||
               (invName.split(' ').some((word: string) => aiName.includes(word)) && invName.length > 3)
      })

      return {
        ingredient_id: match?.id || '',
        quantity_used: aiItem.quantity,
        name: aiItem.name,
        unit: aiItem.unit,
        isNew: !match
      }
    })

    setIngredients(prev => [...prev, ...suggestions])
    
    const missingCount = suggestions.filter((s: any) => s.isNew).length
    if (missingCount > 0) {
      toast({ 
        title: 'New Ingredients Suggested', 
        description: `${missingCount} items were not found in your inventory. You can create them below.`,
      })
    } else {
      toast({ title: 'Perfect Match!', description: 'All AI suggestions matched your existing inventory.' })
    }
  }

  const handleCreateMissing = async () => {
    const missing = ingredients.filter(i => i.isNew && !i.ingredient_id)
    if (missing.length === 0) return

    setLoading(true)
    const result = await createMissingIngredients(missing.map(m => ({ 
      name: m.name, 
      unit: m.unit,
      quantity: Number(m.quantity_used) || 0
    })))
    
    if (!result.error) {
      // Refresh inventory and remap
      const invRes = await getIngredients()
      if (!invRes.error) {
        setInventory(invRes.data || [])
        const newInv = invRes.data || []
        
        setIngredients(prev => prev.map(ing => {
          if (ing.isNew && !ing.ingredient_id) {
            const match = newInv.find((i: any) => i.name === ing.name)
            if (match) return { ...ing, ingredient_id: match.id, isNew: false }
          }
          return ing
        }))
      }
      toast({ title: 'Success', description: `Created ${missing.length} new inventory items.` })
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' })
    }
    setLoading(false)
  }

  const handleAddRow = () => {
    setIngredients(prev => [...prev, { ingredient_id: '', quantity_used: 1, name: '', unit: '', isNew: false }])
  }

  const handleRemoveRow = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    const unselected = ingredients.find(i => !i.ingredient_id)
    if (unselected) {
      toast({ title: 'Incomplete Recipe', description: 'Please link all ingredients to inventory items before saving.', variant: 'destructive' })
      return
    }

    setLoading(true)
    const result = await saveRecipe(item.id, ingredients.map(i => ({
      ingredient_id: i.ingredient_id,
      quantity_used: Number(i.quantity_used)
    })))
    setLoading(false)

    if (result.success) {
      toast({ title: 'Recipe Saved', description: `Stock will now auto-deduct for ${item.name}.` })
      onOpenChange(false)
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-background-secondary border-border rounded-[2.5rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 bg-background-elevated/20 border-b border-border">
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-black text-text-primary tracking-tight">Recipe Builder</DialogTitle>
              <DialogDescription className="text-text-secondary mt-1">
                Define the ingredients for <span className="text-accent-primary font-bold">{item?.name}</span>
              </DialogDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleAskAI}
              disabled={aiLoading}
              className="bg-accent-primary/10 border-accent-primary/20 text-accent-primary hover:bg-accent-primary hover:text-white transition-all rounded-xl font-bold flex gap-2"
            >
              {aiLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              Ask AI
            </Button>
          </div>
        </DialogHeader>

        <div className="p-8 max-h-[60vh] overflow-y-auto">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="animate-spin text-accent-primary" size={40} />
                <p className="text-text-secondary animate-pulse font-bold uppercase tracking-widest text-[10px]">Loading Recipe Details...</p>
             </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-12 gap-4 px-2 text-[10px] font-black uppercase tracking-widest text-text-secondary">
                <div className="col-span-6">Ingredient (Inventory)</div>
                <div className="col-span-4 text-center">Qty / Portion</div>
                <div className="col-span-2"></div>
              </div>

              {ingredients.map((ing, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-background p-3 rounded-2xl border border-border/50 group">
                  <div className="col-span-6">
                    <select 
                      value={ing.ingredient_id}
                      onChange={(e) => {
                        const invItem = inventory.find(i => i.id === e.target.value)
                        setIngredients(prev => prev.map((item, i) => 
                          i === idx ? { ...item, ingredient_id: e.target.value, unit: invItem?.unit || '', name: invItem?.name || '' } : item
                        ))
                      }}
                      className="w-full bg-background-secondary border border-border rounded-xl px-4 py-2.5 text-sm font-bold text-text-primary focus:ring-2 focus:ring-accent-primary/50 outline-none transition-all appearance-none"
                    >
                      <option value="">Select Ingredient...</option>
                      {inventory.map(inv => (
                        <option key={inv.id} value={inv.id}>{inv.name} ({inv.unit})</option>
                      ))}
                    </select>
                    {ing.isNew && !ing.ingredient_id && (
                      <p className="text-[10px] text-status-amber font-bold mt-1 flex items-center gap-1">
                        <AlertTriangle size={10} /> AI suggest "{ing.name}" - Select from stock
                      </p>
                    )}
                  </div>
                  <div className="col-span-4 flex items-center gap-2">
                    <input 
                      type="number"
                      value={ing.quantity_used}
                      onChange={(e) => setIngredients(prev => prev.map((item, i) => 
                         i === idx ? { ...item, quantity_used: e.target.value } : item
                      ))}
                      className="w-full bg-background-secondary border border-border rounded-xl px-4 py-2.5 text-sm font-black text-text-primary text-center focus:ring-2 focus:ring-accent-primary/50 outline-none transition-all"
                    />
                    <span className="text-[10px] font-bold text-text-secondary w-12">{ing.unit || '-'}</span>
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <button 
                      onClick={() => handleRemoveRow(idx)}
                      className="p-2 text-text-secondary hover:text-status-red transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}

              <button 
                onClick={handleAddRow}
                className="w-full py-4 border-2 border-dashed border-border rounded-2xl text-text-secondary hover:border-accent-primary/50 hover:text-accent-primary transition-all flex items-center justify-center gap-2 font-bold mb-4"
              >
                <Plus size={18} /> Add Ingredient
              </button>

              {ingredients.some(i => i.isNew && !i.ingredient_id) && (
                <div className="bg-accent-primary/5 border border-accent-primary/20 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2">
                   <div>
                      <p className="text-sm font-bold text-text-primary">New ingredients detected</p>
                      <p className="text-[10px] text-text-secondary">AI suggested items that aren't in your inventory yet.</p>
                   </div>
                   <Button 
                    onClick={handleCreateMissing} 
                    disabled={loading}
                    className="bg-accent-primary text-white font-black uppercase tracking-widest text-[10px] px-6 rounded-xl h-10 shadow-lg shadow-accent-primary/20"
                   >
                     {loading ? <Loader2 size={14} className="animate-spin mr-2" /> : <Sparkles size={14} className="mr-2" />}
                     Add all to Inventory
                   </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="p-8 bg-background-elevated/20 border-t border-border flex sm:justify-between items-center">
            <p className="hidden sm:block text-[10px] text-text-secondary max-w-[200px] leading-relaxed">
               Changes here affect inventory deductions whenever this item is sold.
            </p>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-2xl px-8 py-6 font-bold border-border bg-background-secondary">
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={loading || !ingredients || ingredients.length === 0} 
                className={cn(
                  "rounded-2xl px-10 py-6 font-black bg-accent-primary text-white transition-all flex gap-2 disabled:opacity-30 disabled:cursor-not-allowed disabled:bg-text-secondary/20 disabled:text-text-secondary",
                  (!ingredients || ingredients.length === 0) ? "shadow-none" : "shadow-lg shadow-accent-primary/20"
                )}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Save Recipe
              </Button>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
