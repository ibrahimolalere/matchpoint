'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { CardStack } from '@/components/ui/CardStack'
import { Database } from '@/types/database'
import { Loader2, Sparkles, MessageCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

type Job = Database['public']['Tables']['jobs']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

export default function DiscoverPage() {
    const [loading, setLoading] = useState(true)
    const [userRole, setUserRole] = useState<'talent' | 'partner' | null>(null)
    const [items, setItems] = useState<(Job | Profile)[]>([])
    const [matchFound, setMatchFound] = useState<{ id: string, name: string } | null>(null)

    useEffect(() => {
        loadDiscovery()
    }, [])

    const loadDiscovery = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                // Redirect or handle unauth
                return
            }

            // 1. Get User Role
            // We could select from 'profiles'
            const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()

            if (!profile) {
                // Maybe just created user and profile not propagated?
                return
            }

            setUserRole(profile.role)

            // 2. Get Swiped IDs
            const { data: swipes } = await supabase.from('swipes').select('target_id').eq('swiper_id', user.id)
            const swipedIds = swipes?.map(s => s.target_id) || []

            // 3. Fetch Items
            if (profile.role === 'talent') {
                const { data: jobs } = await supabase.from('jobs').select('*, profiles:partner_id(full_name, avatar_url)')
                // Filter out swiped
                const unswiped = jobs?.filter(j => !swipedIds.includes(j.id)) || []
                setItems(unswiped)
            } else {
                const { data: talents } = await supabase.from('profiles').select('*').eq('role', 'talent')
                const unswiped = talents?.filter(t => !swipedIds.includes(t.id)) || []
                // exclude self just in case (though filtered by role usually)
                setItems(unswiped.filter(u => u.id !== user.id))
            }

        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleSwipe = async (item: Job | Profile, direction: 'left' | 'right') => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // 1. Record Swipe
            const { error } = await supabase.from('swipes').insert({
                swiper_id: user.id,
                target_id: item.id,
                direction: direction
            })
            if (error) throw error

            // 2. Check Match (If Right Swipe)
            if (direction === 'right') {
                // We can query the 'matches' view to see if this pair exists now
                // Or simpler: check if the other party swiped right on us.
                // user.id = swiper, item.id = target (if job, need job owner)

                // Wait, for Talent swiping Job:
                // Match if: Job Owner swiped Right on Talent.
                // My TargetID is JobID.

                // For Partner swiping Talent:
                // Match if: Talent swiped Right on Partner's Job.
                // My TargetID is TalentID.

                // The VIEW 'matches' simplifies this?
                // View definition:
                // SELECT s1.swiper_id AS talent_id, j.partner_id, j.id as job_id ...
                // WHERE s1.right AND s2.right

                // Let's just query the "matches" view for any record involving me and the item.
                // But the View might take a split second.

                // Let's just optimistic check:
                // Did I just match?

                // Simpler check logic:
                // If I am Talent: Check if Job's Partner swiped Right on Me.
                // If I am Partner: Check if Talent swiped Right on ANY of My Jobs? (Or specifically a job context?)
                // The current swiping context for Partner is "viewing Talent". It doesn't specify "For which Job".
                // The PROMPT schema says: "target_id UUID, -- Job ID if talent swiped, Profile ID if partner swiped"

                // So logic:
                // Talent swipes Job (target=JobId).
                // Partner swipes Talent (target=TalentId).

                // Match View Logic:
                // s1 (Talent swipes Job) AND s2 (Job.Partner swipes Talent).

                // So if I am Talent, and I swipe Right on Job X.
                // Check if (Job X Partner) swiped Right on Me.

                // If I am Partner, and I swipe Right on Talent Y.
                // Check if Talent Y swiped Right on ANY of my Jobs?
                // The view joins `swipes` s1 (Talent->Job) and s2 (Partner->Talent).

                // So yes.

                // Let's query the specific condition manually for speed.

                let isMatch = false

                if (userRole === 'talent') {
                    // item is Job
                    const job = item as Job
                    const partnerId = job.partner_id

                    const { data: partnerSwipe } = await supabase
                        .from('swipes')
                        .select('*')
                        .eq('swiper_id', partnerId)
                        .eq('target_id', user.id) // Partner swiped on Me (Talent)
                        .eq('direction', 'right')
                        .single()

                    if (partnerSwipe) isMatch = true

                } else {
                    // I am Partner, swiping on Talent (item)
                    const talentId = item.id

                    // Check if Talent swiped right on ANY of my jobs
                    // first get my jobs
                    const { data: myJobs } = await supabase.from('jobs').select('id').eq('partner_id', user.id)
                    const myJobIds = myJobs?.map(j => j.id) || []

                    if (myJobIds.length > 0) {
                        const { data: talentSwipe } = await supabase
                            .from('swipes')
                            .select('*')
                            .eq('swiper_id', talentId)
                            .in('target_id', myJobIds)
                            .eq('direction', 'right')
                            .limit(1)

                        if (talentSwipe && talentSwipe.length > 0) isMatch = true
                    }
                }

                if (isMatch) {
                    setMatchFound({
                        id: item.id,
                        name: ('title' in item ? (item as Job).title : (item as Profile).full_name) || 'Match'
                    })
                }
            }

        } catch (e) {
            console.error(e)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen text-indigo-600">
                <Loader2 className="w-8 h-8 animate-spin" />
            </div>
        )
    }

    return (
        <div className="relative min-h-screen pb-20 overflow-hidden bg-zinc-50 dark:bg-black">
            <div className="pt-20 pb-10 px-4 text-center">
                <h1 className="text-2xl font-bold mb-1">
                    {userRole === 'talent' ? 'Find your next role' : 'Discover Talent'}
                </h1>
                <p className="text-zinc-500 text-sm">Swipe right to connect</p>
            </div>

            <CardStack
                items={items}
                type={userRole === 'talent' ? 'job' : 'profile'}
                onSwipe={handleSwipe}
            />

            {/* Match Overlay */}
            <AnimatePresence>
                {matchFound && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    >
                        <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/20 to-transparent pointer-events-none" />

                            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Sparkles className="w-10 h-10 fill-current" />
                            </div>

                            <div>
                                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-600">
                                    It's a Match!
                                </h2>
                                <p className="text-zinc-500 mt-2">
                                    You and <strong className="text-zinc-900 dark:text-zinc-100">{matchFound.name}</strong> liked each other.
                                </p>
                            </div>

                            <div className="grid gap-3">
                                <Link
                                    href={`/chat?id=${matchFound.id}`}
                                    className="w-full py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    Send a Message
                                </Link>
                                <button
                                    onClick={() => setMatchFound(null)}
                                >
                                    Keep Swiping
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    )
}
