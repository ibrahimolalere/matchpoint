'use client'

import { AuthForm } from '@/components/ui/AuthForm'

export default function SignupPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-black">
            <AuthForm view="sign-up" />
        </div>
    )
}
