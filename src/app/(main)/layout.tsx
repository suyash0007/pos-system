import { Navbar } from '@/components/layout/navbar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { OrderProvider } from '@/hooks/use-persistent-order'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OrderProvider>
      <div className="flex flex-col h-screen bg-background overflow-hidden w-full relative">
        <Navbar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative bg-background pb-20">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-primary/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="relative z-10 p-4 md:p-8 w-full max-w-full">
            {children}
          </div>
        </main>
        <BottomNav />
      </div>
    </OrderProvider>
  )
}
