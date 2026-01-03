'use client'

import { AuthForm } from '@/components/ui/AuthForm'

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-black">
            <AuthForm view="sign-in" />
        </div>
    )
}
