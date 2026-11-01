import { supabase } from "./supabase";

export async function getProviderByProfileId(profileId) {
  const { data, error } = await supabase
    .from("providers")
    .select("*")
    .eq("profile_id", profileId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertProvider(profileId, providerData) {
  const existing = await getProviderByProfileId(profileId);
  
  if (existing) {
    const { data, error } = await supabase
      .from("providers")
      .update(providerData)
      .eq("profile_id", profileId)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from("providers")
      .insert({ profile_id: profileId, ...providerData })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export function getProviderData(profile) {
  if (!profile || !profile.providers) return null;
  return Array.isArray(profile.providers) ? (profile.providers[0] || null) : profile.providers;
}


export async function getApprovedProfessionals() {
  const { data, error } = await supabase.rpc(
    "get_approved_professionals"
  );

  if (error) throw error;

  return (data || []).map((row) => {
    const {
      provider_id,
      kind,
      specialty,
      bio,
      formacao,
      experiencia,
      servicos,
      is_available,
      ...profile
    } = row;

    return {
      ...profile,
      providers: provider_id
        ? [{
            id: provider_id,
            kind,
            specialty,
            bio,
            formacao,
            experiencia,
            servicos,
            is_available,
          }]
        : [],
    };
  });
}

