'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Briefcase, User, Check, Building } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { clsx } from 'clsx'
import Link from 'next/link'

export default function OnboardingPage() {
    const [step, setStep] = useState(1)
    const [role, setRole] = useState<'talent' | 'partner' | null>(null)
    const [fullName, setFullName] = useState('')
    const [headline, setHeadline] = useState('')
    const [bio, setBio] = useState('')
    const [loading, setLoading] = useState(false)

    const router = useRouter()

    const handleComplete = async () => {
        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                // If no user, mock it or redirect
                // For demo purposes if auth is skipped
                // But we should try to insert if we have a user
                // router.push('/login')
                // return
            }

            if (user) {
                const { error } = await supabase.from('profiles').upsert({
                    id: user.id,
                    role: role!,
                    full_name: fullName,
                    headline: headline,
                    bio: bio,
                    // skills: ... (simplified for MVP)
                    avatar_url: `https://i.pravatar.cc/150?u=${user.id}`
                })
                if (error) throw error
            }

            router.push('/discover')

        } catch (error) {
            console.error(error)
            alert('Error saving profile')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-lg">
                {/* Progress */}
                <div className="mb-8 flex gap-2">
                    <div className={clsx("h-1 flex-1 rounded-full", step >= 1 ? "bg-indigo-600" : "bg-zinc-200 dark:bg-zinc-800")} />
                    <div className={clsx("h-1 flex-1 rounded-full", step >= 2 ? "bg-indigo-600" : "bg-zinc-200 dark:bg-zinc-800")} />
                </div>

                <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-white dark:bg-zinc-900 rounded-2xl p-8 shadow-xl border border-zinc-200 dark:border-zinc-800"
                >
                    {step === 1 && (
                        <div className="space-y-6">
                            <h1 className="text-3xl font-bold">Choose your path</h1>
                            <p className="text-zinc-500">How do you want to use MatchPoint?</p>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setRole('talent')}
                                    className={clsx(
                                        "p-6 rounded-xl border-2 flex flex-col items-center gap-4 transition-all",
                                        role === 'talent' ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600" : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-300"
                                    )}
                                >
                                    <User className="w-8 h-8" />
                                    <span className="font-semibold">Find Work</span>
                                </button>
                                <button
                                    onClick={() => setRole('partner')}
                                    className={clsx(
                                        "p-6 rounded-xl border-2 flex flex-col items-center gap-4 transition-all",
                                        role === 'partner' ? "border-pink-600 bg-pink-50 dark:bg-pink-900/20 text-pink-600" : "border-zinc-200 dark:border-zinc-800 hover:border-pink-300"
                                    )}
                                >
                                    <Building className="w-8 h-8" />
                                    <span className="font-semibold">Hire Talent</span>
                                </button>
                            </div>

                            <button
                                onClick={() => setStep(2)}
                                disabled={!role}
                                className="w-full py-3 bg-indigo-600 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Continue
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <h1 className="text-3xl font-bold">Create Profile</h1>
                            <p className="text-zinc-500">Tell us a bit about yourself.</p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Full Name / Company Name</label>
                                    <input
                                        className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg border-none"
                                        placeholder="e.g. Jane Doe"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Headline</label>
                                    <input
                                        className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg border-none"
                                        placeholder={role === 'talent' ? "e.g. Senior Product Designer" : "e.g. Tech Startup"}
                                        value={headline}
                                        onChange={(e) => setHeadline(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Bio</label>
                                    <textarea
                                        className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg border-none min-h-[100px]"
                                        placeholder="Short description..."
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep(1)}
                                    className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-lg font-medium"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleComplete}
                                    disabled={loading || !fullName}
                                    className="flex-[2] py-3 bg-indigo-600 text-white rounded-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {loading ? 'Saving...' : 'Get Started'}
                                    {!loading && <Check className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Skip for dev */}
                <div className="mt-8 text-center">
                    <Link href="/discover" className="text-xs text-zinc-400 hover:text-zinc-500">
                        Skip Onboarding (Dev Only)
                    </Link>
                </div>

            </div>
        </div>
    )
}
