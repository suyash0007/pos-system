'use client'

import { useState } from 'react'
import { addIngredient } from '@/app/actions/inventory'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog'
import { Plus, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function AddIngredientModal({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name'),
      unit: formData.get('unit'),
      current_stock: formData.get('current_stock'),
      reorder_threshold: formData.get('reorder_threshold'),
      cost_per_unit: formData.get('cost_per_unit'),
    }

    const { error } = await addIngredient(payload)
    
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      toast({ title: 'Success', description: 'Ingredient added to inventory.' })
      setOpen(false)
      onAdded()
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} generic-id="add-ingredient-modal">
      <DialogTrigger asChild>
        <Button className="bg-accent-primary hover:bg-accent-primary/90 text-white font-bold gap-2">
          <Plus size={18} /> Add Ingredient
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-background-secondary border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Ingredient</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Ingredient Name</Label>
            <Input id="name" name="name" placeholder="e.g. Wagyu Beef" required className="bg-background-elevated border-border" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unit">Unit (e.g. kg, L, pcs)</Label>
              <Input id="unit" name="unit" placeholder="kg" required className="bg-background-elevated border-border" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cost_per_unit">Cost per Unit ($)</Label>
              <Input id="cost_per_unit" name="cost_per_unit" type="number" step="0.01" placeholder="0.00" className="bg-background-elevated border-border" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="current_stock">Current Stock</Label>
                <Input id="current_stock" name="current_stock" type="number" step="0.001" placeholder="0.000" required className="bg-background-elevated border-border" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="reorder_threshold">Alert at / Threshold</Label>
                <Input id="reorder_threshold" name="reorder_threshold" type="number" step="0.001" placeholder="0.000" className="bg-background-elevated border-border" />
            </div>
          </div>
          <Button type="submit" className="w-full bg-accent-primary hover:bg-accent-primary/90 mt-2" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
            {loading ? 'Adding...' : 'Add to Inventory'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
