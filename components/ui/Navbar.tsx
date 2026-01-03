'use client'

import Link from 'next/link'
import { Flame, MessageSquare, User } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'

export function Navbar() {
    const pathname = usePathname()

    const isActive = (path: string) => pathname === path

    return (
        <nav className="fixed bottom-0 left-0 right-0 lg:top-0 lg:bottom-auto bg-white/80 dark:bg-black/80 backdrop-blur-md border-t lg:border-t-0 lg:border-b border-zinc-200 dark:border-zinc-800 z-50">
            <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">

                {/* Logo (Hidden on mobile if needed, or small) */}
                <Link href="/" className="hidden lg:flex items-center gap-2 font-bold text-xl tracking-tighter text-indigo-600 dark:text-indigo-400">
                    <Flame className="fill-current" />
                    <span>MatchPoint</span>
                </Link>

                {/* Mobile / Main Nav Items */}
                <div className="flex items-center justify-between w-full lg:w-auto lg:gap-8">
                    <NavItem href="/discover" icon={Flame} label="Discover" active={isActive('/discover')} />
                    <NavItem href="/matches" icon={MessageSquare} label="Matches" active={isActive('/matches')} />
                    <NavItem href="/profile" icon={User} label="Profile" active={isActive('/profile')} />
                </div>

            </div>
        </nav>
    )
}

function NavItem({ href, icon: Icon, label, active }: { href: string, icon: any, label: string, active: boolean }) {
    return (
        <Link
            href={href}
            className={clsx(
                "flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200",
                active ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            )}
        >
            <Icon className={clsx("w-6 h-6", active && "fill-current")} />
            <span className="text-[10px] font-medium mt-0.5">{label}</span>
        </Link>
    )
}
