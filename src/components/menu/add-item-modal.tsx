'use client'

import { useState, useEffect } from 'react'
import { getCategories, addMenuItem } from '@/app/actions/menu'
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
import type { Category } from '@/types/pos'

export function AddItemModal({ 
  categories, 
  onAdded 
}: { 
  categories: Category[], 
  onAdded: () => void 
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name'),
      category_id: formData.get('category_id'),
      base_price: formData.get('base_price'),
      description: formData.get('description'),
      image_url: formData.get('image_url'),
    }

    if (!payload.category_id) {
        toast({ title: 'Error', description: 'Please select a category', variant: 'destructive' })
        setLoading(false)
        return
    }

    const { error } = await addMenuItem(payload)
    
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      toast({ title: 'Success', description: 'Item added to menu.' })
      setOpen(false)
      onAdded()
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} generic-id="add-item-modal">
      <DialogTrigger asChild>
        <Button className="bg-accent-primary hover:bg-accent-primary/90 text-white font-bold gap-2">
          <Plus size={18} /> Add New Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-background-secondary border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Menu Item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Item Name</Label>
            <Input id="name" name="name" placeholder="e.g. Classic Burger" required className="bg-background-elevated border-border" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category_id">Category</Label>
            <select 
                id="category_id" 
                name="category_id" 
                required 
                className="w-full h-10 px-3 py-2 rounded-md bg-background-elevated border border-border text-sm focus:ring-2 focus:ring-accent-primary outline-none"
            >
                <option value="">Select a category</option>
                {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="base_price">Price ($)</Label>
            <Input id="base_price" name="base_price" type="number" step="0.01" placeholder="0.00" required className="bg-background-elevated border-border" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="image_url">Image URL</Label>
            <Input id="image_url" name="image_url" placeholder="https://example.com/image.jpg" className="bg-background-elevated border-border" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <textarea 
                id="description" 
                name="description" 
                className="w-full h-20 px-3 py-2 rounded-md bg-background-elevated border border-border text-sm focus:ring-2 focus:ring-accent-primary outline-none"
                placeholder="Delicious meal description..."
            />
          </div>
          <Button type="submit" className="w-full bg-accent-primary hover:bg-accent-primary/90 mt-2" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
            {loading ? 'Adding...' : 'Add to Menu'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
