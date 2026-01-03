'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useSearchParams } from 'next/navigation'
import { Send, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Message {
    id: number
    sender_id: string
    receiver_id: string
    content: string
    created_at: string
}

function ChatContent() {
    const searchParams = useSearchParams()
    const otherUserId = searchParams.get('id')

    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [otherUserName, setOtherUserName] = useState('Chat')
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!otherUserId) return
        loadChat()

        // Subscribe to new messages
        const channel = supabase
            .channel('chat_room')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    // Filter broadly then check in callback, or use specific filter if RLS allows
                    filter: `receiver_id=eq.${currentUserId}`
                },
                (payload) => {
                    const newMsg = payload.new as Message
                    if (newMsg.sender_id === otherUserId || newMsg.receiver_id === otherUserId) {
                        setMessages((prev) => [...prev, newMsg])
                        scrollToBottom()
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [otherUserId, currentUserId])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    const loadChat = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            setCurrentUserId(user.id)

            if (otherUserId) {
                // Get Other User Name
                const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', otherUserId).single()
                if (profile) setOtherUserName(profile.full_name || 'User')

                // Get Messages
                const { data, error } = await supabase
                    .from('messages')
                    .select('*')
                    .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
                    .order('created_at', { ascending: true })

                if (error) console.error(error)
                if (data) {
                    setMessages(data)
                    setTimeout(scrollToBottom, 100)
                }
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || !currentUserId || !otherUserId) return

        const content = newMessage
        setNewMessage('')  // Optimistic clear

        // Optimistic UI
        const tempId = Date.now()
        const optimisticMsg = {
            id: tempId,
            sender_id: currentUserId,
            receiver_id: otherUserId,
            content: content,
            created_at: new Date().toISOString()
        }
        setMessages((prev) => [...prev, optimisticMsg])
        scrollToBottom()

        const { error } = await supabase.from('messages').insert({
            sender_id: currentUserId,
            receiver_id: otherUserId,
            content: content
        })

        if (error) {
            console.error('Failed to send', error)
        }
    }

    if (!otherUserId) return <div className="p-4">Invalid chat user</div>

    return (
        <div className="flex flex-col h-screen bg-zinc-50 dark:bg-black pt-16 lg:pt-0">

            {/* Header */}
            <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 p-4 flex items-center gap-4 fixed top-0 w-full lg:relative lg:top-auto z-10 safe-top">
                <Link href="/matches" className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="font-bold">{otherUserName}</h1>
                    <p className="text-xs text-zinc-500">Online</p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20 lg:pb-4">
                {loading ? (
                    <div className="text-center text-zinc-500 mt-10">Loading chat...</div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.sender_id === currentUserId
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${isMe
                                        ? 'bg-indigo-600 text-white rounded-br-none'
                                        : 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-bl-none'
                                    }`}>
                                    <p>{msg.content}</p>
                                </div>
                            </div>
                        )
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 p-4 fixed bottom-0 w-full lg:relative safe-bottom">
                <form onSubmit={sendMessage} className="flex gap-2 max-w-2xl mx-auto">
                    <input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-full outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    )
}

export default function ChatPage() {
    return (
        <Suspense fallback={<div>Loading conversation...</div>}>
            <ChatContent />
        </Suspense>
    )
}
