import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent-primary blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent-secondary blur-[120px]" />
      </div>

      <div className="z-10 w-full px-4 flex flex-col items-center">
        <div className="mb-8 flex flex-col items-center">
          <div className="w-16 h-16 bg-accent-primary rounded-2xl flex items-center justify-center shadow-lg shadow-accent-primary/20 mb-4 rotate-3">
            <span className="text-white text-3xl font-bold tracking-tighter">TT</span>
          </div>
          <h1 className="text-4xl font-black text-text-primary tracking-tighter italic">
            TABLE<span className="text-accent-primary">TAP</span>
          </h1>
        </div>
        
        <LoginForm />
        
        <p className="mt-8 text-text-secondary text-sm">
          &copy; {new Date().getFullYear()} TableTap POS. All rights reserved.
        </p>
      </div>
    </div>
  )
}
