'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { SwipeCard } from './SwipeCard'
import { Database } from '@/types/database'

// Re-using types
type Job = Database['public']['Tables']['jobs']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']
type CardItem = Job | Profile

interface CardStackProps {
    items: CardItem[]
    type: 'job' | 'profile'
    onSwipe: (item: CardItem, direction: 'left' | 'right') => void
}

export function CardStack({ items, type, onSwipe }: CardStackProps) {
    const [cards, setCards] = useState(items)
    const x = useMotionValue(0)
    const rotate = useTransform(x, [-200, 200], [-25, 25])
    const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5])

    // Background color change on drag
    const boxColor = useTransform(
        x,
        [-150, 0, 150],
        ["rgb(239, 68, 68)", "rgb(255, 255, 255)", "rgb(34, 197, 94)"]
    )

    const handleDragEnd = (info: PanInfo, cardId: string | number) => {
        const threshold = 100
        if (info.offset.x > threshold) {
            // Swipe Right
            removeCard(cardId, 'right')
        } else if (info.offset.x < -threshold) {
            // Swipe Left
            removeCard(cardId, 'left')
        } else {
            // Reset currently happens automatically by dragConstraints if we don't modify state, 
            // but strictly speaking we rely on snap back. 
            // Framer Motion defaults dragSnapToOrigin={true} if constraints usually.
        }
    }

    const removeCard = (id: string | number, direction: 'left' | 'right') => {
        const item = cards.find(c => c.id === id)
        if (item) {
            onSwipe(item, direction)
            setCards((prev) => prev.filter((c) => c.id !== id))
        }
    }

    // If no cards left
    if (cards.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                <p className="text-lg">No more profiles to discover.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 text-sm text-indigo-600 hover:text-indigo-500"
                >
                    Refresh
                </button>
            </div>
        )
    }

    return (
        <div className="relative w-full max-w-sm h-[600px] mx-auto flex items-center justify-center perspective-1000">
            <AnimatePresence>
                {cards.map((item, index) => {
                    const isFront = index === cards.length - 1

                    return (
                        <motion.div
                            key={item.id}
                            style={{
                                zIndex: index,
                                x: isFront ? x : 0,
                                rotate: isFront ? rotate : 0,
                                opacity: isFront ? 1 : 1 - (cards.length - 1 - index) * 0.05,
                                scale: isFront ? 1 : 1 - (cards.length - 1 - index) * 0.05,
                                /* We only want background color change on the Front Card specifically visual feedback, 
                                   but SwipeCard has its own background. We might overlay or simple ignore for MVP. */
                            }}
                            className="absolute w-full h-full origin-bottom"
                            drag={isFront ? 'x' : false}
                            dragConstraints={{ left: 0, right: 0 }}
                            dragSnapToOrigin // Snaps back if not swiped far enough
                            onDragEnd={(_, info) => isFront && handleDragEnd(info, item.id)}
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: isFront ? 1 : 1 - (cards.length - 1 - index) * 0.05, opacity: 1 }}
                            exit={{
                                x: x.get() < 0 ? -1000 : 1000,
                                opacity: 0,
                                transition: { duration: 0.2 }
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        >
                            <SwipeCard
                                data={item}
                                type={type}
                                // Add a pointer-events-none overlay for color tint based on swipe direction if desired
                                className="cursor-grab active:cursor-grabbing"
                            />

                            {/* Swipe Indicator Overlays (Visible when dragging) */}
                            {isFront && (
                                <>
                                    <motion.div
                                        style={{ opacity: useTransform(x, [50, 150], [0, 1]) }}
                                        className="absolute top-8 left-8 border-4 border-green-500 text-green-500 rounded-lg px-4 py-2 text-4xl font-bold uppercase -rotate-12 bg-white/50 backdrop-blur-sm z-50 pointer-events-none"
                                    >
                                        LIKE
                                    </motion.div>
                                    <motion.div
                                        style={{ opacity: useTransform(x, [-50, -150], [0, 1]) }}
                                        className="absolute top-8 right-8 border-4 border-red-500 text-red-500 rounded-lg px-4 py-2 text-4xl font-bold uppercase rotate-12 bg-white/50 backdrop-blur-sm z-50 pointer-events-none"
                                    >
                                        NOPE
                                    </motion.div>
                                </>
                            )}
                        </motion.div>
                    )
                })}
            </AnimatePresence>
        </div>
    )
}
