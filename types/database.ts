export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    role: 'talent' | 'partner'
                    full_name: string | null
                    headline: string | null
                    bio: string | null
                    skills: string[] | null
                    avatar_url: string | null
                    created_at: string
                }
                Insert: {
                    id: string
                    role: 'talent' | 'partner'
                    full_name?: string | null
                    headline?: string | null
                    bio?: string | null
                    skills?: string[] | null
                    avatar_url?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    role?: 'talent' | 'partner'
                    full_name?: string | null
                    headline?: string | null
                    bio?: string | null
                    skills?: string[] | null
                    avatar_url?: string | null
                    created_at?: string
                }
            }
            jobs: {
                Row: {
                    id: string
                    partner_id: string
                    title: string | null
                    company_name: string | null
                    salary_range: string | null
                    location_type: 'remote' | 'onsite' | 'hybrid' | null
                    description: string | null
                    tags: string[] | null
                }
                Insert: {
                    id?: string
                    partner_id: string
                    title?: string | null
                    company_name?: string | null
                    salary_range?: string | null
                    location_type?: 'remote' | 'onsite' | 'hybrid' | null
                    description?: string | null
                    tags?: string[] | null
                }
                Update: {
                    id?: string
                    partner_id?: string
                    title?: string | null
                    company_name?: string | null
                    salary_range?: string | null
                    location_type?: 'remote' | 'onsite' | 'hybrid' | null
                    description?: string | null
                    tags?: string[] | null
                }
            }
            swipes: {
                Row: {
                    id: number
                    swiper_id: string
                    target_id: string | null
                    direction: 'left' | 'right' | null
                    created_at: string
                }
                Insert: {
                    id?: number
                    swiper_id: string
                    target_id?: string | null
                    direction?: 'left' | 'right' | null
                    created_at?: string
                }
                Update: {
                    id?: number
                    swiper_id?: string
                    target_id?: string | null
                    direction?: 'left' | 'right' | null
                    created_at?: string
                }
            }
        }
        Views: {
            matches: {
                Row: {
                    talent_id: string | null
                    partner_id: string | null
                    job_id: string | null
                    matched_at: string | null
                }
            }
        }
    }
}
