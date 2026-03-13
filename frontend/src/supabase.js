import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://lmrzktmttfennevhkppy.supabase.co'
const supabaseKey = 'sb_publishable_3NsaEGQo7I-T6mvBhd-sGQ_h5zUx629'

export const supabase = createClient(supabaseUrl, supabaseKey)