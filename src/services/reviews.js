import { supabase } from "./supabase";

export async function getProviderReviews(providerId) {
  const { data, error } = await supabase
    .from("provider_reviews")
    .select(`
      id,
      provider_id,
      reviewer_id,
      rating,
      comment,
      created_at,
      reviewer:profiles!reviewer_id (
        nome_completo
      )
    `)
    .eq("provider_id", providerId)
    .order("created_at", { ascending: false });
  
  if (error) throw error;
  return data;
}

export async function getProviderAverageRating(providerId) {
  const { data, error } = await supabase
    .from("provider_reviews")
    .select("rating")
    .eq("provider_id", providerId);
  
  if (error) throw error;
  
  if (!data || data.length === 0) return null;
  
  const sum = data.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  return (sum / data.length).toFixed(1);
}
