// How a frontend (Lovable, Bolt, v0, plain React...) calls the function. No Cannonball key anywhere in here.
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export async function searchProducts(q: string, state = "NSW") {
  const { data, error } = await supabase.functions.invoke(`cannonball/search?q=${encodeURIComponent(q)}&state=${state}&limit=10`, {
    method: "GET",
  });
  if (error) throw error;
  return data.data; // products, each with its price in every state; prices are integer cents
}
