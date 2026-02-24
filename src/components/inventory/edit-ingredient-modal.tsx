'use client'

import { useState, useEffect } from 'react'
import { updateIngredient } from '@/app/actions/inventory'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
} from '@/components/ui/dialog'
import { Loader2, Save } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import type { Ingredient } from '@/types/pos'

interface EditIngredientModalProps {
  ingredient: Ingredient | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdated: () => void
}

export function EditIngredientModal({ ingredient, open, onOpenChange, onUpdated }: EditIngredientModalProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!ingredient) return
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name'),
      unit: formData.get('unit'),
      current_stock: formData.get('current_stock'),
      reorder_threshold: formData.get('reorder_threshold'),
      cost_per_unit: formData.get('cost_per_unit'),
    }

    const { error } = await updateIngredient(ingredient.id, payload)
    
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      toast({ title: 'Success', description: 'Ingredient updated.' })
      onOpenChange(false)
      onUpdated()
    }
    setLoading(false)
  }

  if (!ingredient) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-background-secondary border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Ingredient: {ingredient.name}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Ingredient Name</Label>
            <Input id="edit-name" name="name" defaultValue={ingredient.name} placeholder="e.g. Wagyu Beef" required className="bg-background-elevated border-border" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-unit">Unit (e.g. kg, L, pcs)</Label>
              <Input id="edit-unit" name="unit" defaultValue={ingredient.unit} placeholder="kg" required className="bg-background-elevated border-border" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-cost">Cost per Unit ($)</Label>
              <Input id="edit-cost" name="cost_per_unit" type="number" step="0.01" defaultValue={ingredient.cost_per_unit} placeholder="0.00" className="bg-background-elevated border-border" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="edit-stock">Current Stock</Label>
                <Input id="edit-stock" name="current_stock" type="number" step="0.001" defaultValue={ingredient.current_stock} placeholder="0.000" required className="bg-background-elevated border-border" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="edit-threshold">Alert at / Threshold</Label>
                <Input id="edit-threshold" name="reorder_threshold" type="number" step="0.001" defaultValue={ingredient.reorder_threshold} placeholder="0.000" className="bg-background-elevated border-border" />
            </div>
          </div>
          <Button type="submit" className="w-full bg-accent-primary hover:bg-accent-primary/90 mt-2 font-bold" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />}
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
