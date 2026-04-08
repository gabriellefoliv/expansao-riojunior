import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function test() {
  console.log("-> FETCHING ALL INDICATORS...");
  // No filtering, just fetch to see if RLS allows anon read
  const { data: inds, error: errInds } = await supabase.from('indicators').select('*').limit(50);
  console.log("Error:", errInds);
  console.log("Data length:", inds?.length);
  const culturaInds = inds?.filter(i => String(i.eixo).toLowerCase().includes('cultura'));
  console.log("Cultura indicators:", JSON.stringify(culturaInds, null, 2));

  console.log("\n-> FETCHING EJS...");
  const { data: ejs, error: errEjs } = await supabase.from('ejs').select('*').limit(5);
  console.log("Error:", errEjs);
  console.log("Data:", ejs);
}

test();
