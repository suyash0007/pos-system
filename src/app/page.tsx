import { redirect } from 'next/navigation'

export default async function RootPage() {
  // Supabase auth commented out for now
  redirect('/login')
}
