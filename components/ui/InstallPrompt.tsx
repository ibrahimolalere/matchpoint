'use client'

import { useEffect, useState } from 'react'
import { X, Share } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function InstallPrompt() {
    const [show, setShow] = useState(false)
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null)

    useEffect(() => {
        // Listen for 'beforeinstallprompt'
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault()
            setDeferredPrompt(e)
            setShow(true)
        })

        // Check if iOS (simple check)
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
        // Check if already standalone
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone

        if (isIOS && !isStandalone) {
            // Show iOS instructions eventually
            // setShow(true) // For MVP maybe just focus on Android/Desktop install prompt
        }
    }, [])

    const handleInstall = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt()
            const { outcome } = await deferredPrompt.userChoice
            if (outcome === 'accepted') {
                setShow(false)
            }
            setDeferredPrompt(null)
        }
    }

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-20 left-4 right-4 bg-zinc-900 text-white p-4 rounded-xl shadow-2xl z-50 flex items-center justify-between"
                >
                    <div>
                        <p className="font-bold">Install App</p>
                        <p className="text-xs text-zinc-400">Add to Home Screen for best experience</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShow(false)}
                            className="p-2 text-zinc-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleInstall}
                            className="px-4 py-2 bg-indigo-600 rounded-lg text-sm font-bold"
                        >
                            Install
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
