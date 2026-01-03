'use client'

import { Database } from '@/types/database'
import { clsx } from 'clsx'
import { Briefcase, MapPin, User, CheckCircle } from 'lucide-react'

type Job = Database['public']['Tables']['jobs']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

interface SwipeCardProps {
    data: Job | Profile
    type: 'job' | 'profile'
    className?: string
}

export function SwipeCard({ data, type, className }: SwipeCardProps) {
    const isJob = type === 'job'

    return (
        <div
            className={clsx(
                "relative w-full h-full bg-white dark:bg-zinc-900 rounded-3xl shadow-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 select-none",
                className
            )}
        >
            {/* Header / Image Area */}
            <div className="h-2/5 bg-gradient-to-br from-indigo-500 to-purple-600 p-6 flex flex-col justify-end text-white">
                {isJob ? (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 opacity-90">
                            <Briefcase className="w-5 h-5" />
                            <span className="font-medium tracking-wide">{(data as Job).company_name}</span>
                        </div>
                        <h2 className="text-3xl font-bold leading-tight">{(data as Job).title}</h2>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {(data as Profile).avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={(data as Profile).avatar_url!}
                                alt={(data as Profile).full_name || 'User'}
                                className="w-20 h-20 rounded-full border-4 border-white mb-2 object-cover"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-2">
                                <User className="w-10 h-10 text-white" />
                            </div>
                        )}
                        <h2 className="text-3xl font-bold">{(data as Profile).full_name}</h2>
                        <p className="text-indigo-100 font-medium">{(data as Profile).headline}</p>
                    </div>
                )}
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-6">
                {isJob ? (
                    <>
                        <div className="flex flex-wrap gap-2">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                                {(data as Job).salary_range}
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                <MapPin className="w-3 h-3 mr-1" />
                                {(data as Job).location_type}
                            </span>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Description</h3>
                            <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed max-h-40 overflow-y-auto">
                                {(data as Job).description}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Tags</h3>
                            <div className="flex flex-wrap gap-2">
                                {(data as Job).tags?.map((tag) => (
                                    <span key={tag} className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">About</h3>
                            <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed max-h-40 overflow-y-auto">
                                {(data as Profile).bio || "No bio content available."}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Skills</h3>
                            <div className="flex flex-wrap gap-2">
                                {(data as Profile).skills?.map((skill) => (
                                    <span key={skill} className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 rounded-lg text-sm font-medium flex items-center gap-1.5">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
