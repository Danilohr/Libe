import { supabase } from "./supabase";

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId, updates, isAdmin = false) {
  // Garante que campos protegidos (tipo, status, id) nunca sejam enviados por utilizadores comuns
  const safeUpdates = { ...updates };
  if (!isAdmin) {
    delete safeUpdates.tipo;
    delete safeUpdates.status;
  }
  delete safeUpdates.id;

  const { data, error } = await supabase
    .from("profiles")
    .update(safeUpdates)
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadAvatar(userId, file) {
  const fileExt = file.name.split(".").pop();
  const fileName = `${userId}/avatar.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(fileName, file, { upsert: true });
  
  if (uploadError) throw uploadError;
  
  const { data: { publicUrl } } = supabase.storage
    .from("avatars")
    .getPublicUrl(fileName);
  
  return publicUrl;
}
