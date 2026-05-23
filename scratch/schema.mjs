import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function getSchema() {
  const { data, error } = await supabase
    .from('ejs')
    .select('*')
    .limit(1);
    
  console.log("Error querying ejs:", error);
  // Supabase postgREST sometimes returns empty array, but we can't get schema easily with anon key.
  // Instead, let's look at a server-side route or Prisma/Supabase types in the codebase to see if there are types.
}

getSchema();
