'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import Link from 'next/link'
import { User, Briefcase, ChevronRight } from 'lucide-react'

// We need a custom type for the Matches view result
interface MatchItem {
    talent_id: string
    partner_id: string
    job_id: string
    matched_at: string
    // We'll join extra data manually or via view modification
    partner_name?: string
    talent_name?: string
    job_title?: string
    avatar_url?: string
}

export default function MatchesPage() {
    const [matches, setMatches] = useState<MatchItem[]>([])
    const [loading, setLoading] = useState(true)
    const [userRole, setUserRole] = useState<string | null>(null)

    useEffect(() => {
        loadMatches()
    }, [])

    const loadMatches = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Get role
            const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
            if (!profile) return

            setUserRole(profile.role)

            // Query matches view
            let query = supabase.from('matches').select('*')

            if (profile.role === 'talent') {
                query = query.eq('talent_id', user.id)
            } else {
                query = query.eq('partner_id', user.id)
            }

            const { data, error } = await query
            if (error) throw error

            // Enrich data (Fetch names/avatars)
            // Detailed implementation would do this in a better view or join
            const enriched = await Promise.all(data.map(async (m: any) => {
                if (profile.role === 'talent') {
                    // Fetch Job & Partner info
                    // Partner ID is m.partner_id
                    const { data: job } = await supabase.from('jobs').select('title, partner_id').eq('id', m.job_id).single()
                    const { data: partner } = await supabase.from('profiles').select('full_name, avatar_url').eq('id', m.partner_id).single()
                    return { ...m, job_title: job?.title, partner_name: partner?.full_name, avatar_url: partner?.avatar_url, other_id: m.partner_id }
                } else {
                    // Fetch Talent info
                    const { data: talent } = await supabase.from('profiles').select('full_name, avatar_url').eq('id', m.talent_id).single()
                    const { data: job } = await supabase.from('jobs').select('title').eq('id', m.job_id).single()
                    return { ...m, talent_name: talent?.full_name, avatar_url: talent?.avatar_url, job_title: job?.title, other_id: m.talent_id }
                }
            }))

            setMatches(enriched)

        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black pt-20 px-4 pb-20">
            <h1 className="text-2xl font-bold mb-6">Your Matches</h1>

            {loading ? (
                <div className="text-zinc-500 text-sm">Loading matches...</div>
            ) : matches.length === 0 ? (
                <div className="text-center mt-20 text-zinc-500">
                    <p>No matches yet.</p>
                    <Link href="/discover" className="text-indigo-600 font-medium hover:underline mt-2 inline-block">
                        Start swiping
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {matches.map((match: any) => (
                        <Link
                            href={`/chat?id=${match.other_id}`}
                            key={match.job_id + match.talent_id}
                            className="block bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
                        >
                            {match.avatar_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={match.avatar_url} alt="Avatar" className="w-12 h-12 rounded-full object-cover" />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                                    <User className="w-6 h-6 text-zinc-400" />
                                </div>
                            )}

                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold truncate">
                                    {userRole === 'talent' ? match.partner_name : match.talent_name}
                                </h3>
                                <p className="text-xs text-zinc-500 flex items-center gap-1">
                                    <Briefcase className="w-3 h-3" />
                                    {match.job_title}
                                </p>
                            </div>

                            <ChevronRight className="w-5 h-5 text-zinc-400" />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
