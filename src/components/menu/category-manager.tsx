'use client'

import { useState, useEffect } from 'react'
import { getCategories, addCategory, deleteCategory } from '@/app/actions/menu'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog'
import { Plus, Trash2, Loader2, FolderCog } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import type { Category } from '@/types/pos'

export function CategoryManager({ 
  categories, 
  onRefresh 
}: { 
  categories: Category[], 
  onRefresh: () => void 
}) {
  const [newCategory, setNewCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCategory.trim()) return
    setLoading(true)
    const { error } = await addCategory(newCategory.trim())
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' })
    } else {
      setNewCategory('')
      onRefresh()
      toast({ title: 'Success', description: 'Category added.' })
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    const { error } = await deleteCategory(id)
    if (error) {
      toast({ title: 'Error', description: 'Could not delete category. Check if it has items.', variant: 'destructive' })
    } else {
      onRefresh()
    }
  }

  return (
    <Dialog generic-id="category-manager-modal">
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <FolderCog size={16} /> Manage Categories
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-background-secondary border-border">
        <DialogHeader>
          <DialogTitle>Menu Categories</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <Input 
              placeholder="e.g. Beverages" 
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="bg-background-elevated border-border"
            />
            <Button type="submit" disabled={loading} className="bg-accent-primary hover:bg-accent-primary/90">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            </Button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
            {categories.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-4 italic">No categories created yet.</p>
            ) : categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-background-elevated rounded-lg border border-border">
                <span className="font-medium text-text-primary">{cat.name}</span>
                <button 
                  onClick={() => handleDelete(cat.id)}
                  className="p-1.5 text-status-red hover:bg-status-red/10 rounded-md transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
