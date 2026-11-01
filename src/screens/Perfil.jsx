import { useState, useEffect, useRef } from "react";
import { supabase } from "../services/supabase";

export default function Perfil({ user, onLogout, onProfileSaved, onAtualizarFoto }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [userId, setUserId] = useState(user?.id || null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    nome_completo: user?.name || "",
    email: user?.email || "",
    telefone: "",
    cidade: "",
    data_nascimento: "",
    foto_url: user?.foto_url || user?.avatar_url || "",
    tipo: user?.tipo || "aluno",
    especialidade: "professor_interprete",
    bio: "",
    formacao: "",
    experiencia: "",
    servicos: "",
    is_available: true,
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProfileData() {
      try {
        setLoading(true);

        let activeId = user?.id;
        let authUser = null;

        // Fallback: se user.id não veio via props, busca direto na sessão do Supabase
        if (!activeId) {
          const { data: authData } = await supabase.auth.getUser();
          if (authData?.user) {
            authUser = authData.user;
            activeId = authData.user.id;
          }
        }

        if (!activeId) {
          if (isMounted) setLoading(false);
          return;
        }

        if (isMounted) setUserId(activeId);

        // Busca dados da tabela profiles
        const { data: profileData, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", activeId)
          .maybeSingle();

        if (error) {
          console.warn("Aviso ao consultar tabela profiles:", error.message);
        }

        // Busca dados profissionais adicionais na tabela providers
        let providerData = null;
        try {
          const { data: prov } = await supabase
            .from("providers")
            .select("*")
            .eq("profile_id", activeId)
            .maybeSingle();
          providerData = prov;
        } catch (provErr) {
          console.warn("Aviso ao consultar tabela providers:", provErr.message);
        }

        if (isMounted) {
          setFormData({
            nome_completo:
              profileData?.nome_completo ||
              user?.name ||
              authUser?.user_metadata?.nome_completo ||
              authUser?.user_metadata?.name ||
              "",
            email: profileData?.email || user?.email || authUser?.email || "",
            telefone: profileData?.telefone || "",
            cidade: profileData?.cidade || "",
            data_nascimento: profileData?.data_nascimento || "",
            foto_url:
              profileData?.foto_url ||
              profileData?.avatar_url ||
              user?.foto_url ||
              user?.avatar_url ||
              "",
            tipo: profileData?.tipo || user?.tipo || "aluno",
            especialidade:
              providerData?.specialty ||
              profileData?.especialidade ||
              user?.especialidade ||
              "professor_interprete",
            bio: providerData?.bio || "",
            formacao: providerData?.formacao || "",
            experiencia: providerData?.experiencia || "",
            servicos: providerData?.servicos || "",
            is_available: providerData?.is_available ?? true,
          });
        }
      } catch (err) {
        console.error("Erro ao carregar perfil:", err.message);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProfileData();

    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.name, user?.email]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      let targetId = userId || user?.id;
      if (!targetId) {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          targetId = authData.user.id;
          setUserId(targetId);
        }
      }

      if (!targetId) {
        throw new Error("Sessão expirada ou utilizador não autenticado.");
      }

      let fotoUrl = formData.foto_url;

      if (photoFile) {
        const fileExt = photoFile.name.split(".").pop();
        const fileName = `avatar_${targetId}_${Date.now()}.${fileExt}`;

        let { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(fileName, photoFile, { upsert: true });

        let bucketUsado = "avatars";
        if (uploadError) {
          const fallbackUpload = await supabase.storage
            .from("posts-imagens")
            .upload(fileName, photoFile, { upsert: true });

          if (!fallbackUpload.error) {
            uploadError = null;
            bucketUsado = "posts-imagens";
          }
        }

        if (uploadError) {
          console.warn("Aviso ao fazer upload da foto:", uploadError.message);
        } else {
          const { data: publicUrlData } = supabase.storage
            .from(bucketUsado)
            .getPublicUrl(fileName);

          fotoUrl = publicUrlData.publicUrl;
        }
      }

      // 1. Atualiza profiles (apenas campos editáveis permitidos)
      // Omitindo tipo e status para não disparar restrições de permissão do banco
      const profileUpdates = {
        nome_completo: formData.nome_completo?.trim(),
        telefone: formData.telefone?.trim() || null,
        cidade: formData.cidade?.trim() || null,
        data_nascimento: formData.data_nascimento?.trim() ? formData.data_nascimento : null,
        foto_url: fotoUrl || null,
        avatar_url: fotoUrl || null,
        especialidade: formData.especialidade || null,
      };

      const { data: updatedData, error: updateError } = await supabase
        .from("profiles")
        .update(profileUpdates)
        .eq("id", targetId)
        .select();

      if (updateError) throw updateError;

      // Se a linha ainda não existia em profiles (caso raro), insere o registro inicial
      if (!updatedData || updatedData.length === 0) {
        const { error: insertError } = await supabase
          .from("profiles")
          .insert([{
            id: targetId,
            email: formData.email,
            tipo: user?.tipo || "aluno",
            status: "aprovado",
            ...profileUpdates,
          }]);

        if (insertError) throw insertError;
      }

      // 2. Se for profissional, sincroniza com a tabela providers
      const isProfissional =
        user?.tipo?.toLowerCase().includes("prof") ||
        user?.tipo?.toLowerCase().includes("interp") ||
        formData.tipo?.toLowerCase().includes("prof") ||
        formData.tipo?.toLowerCase().includes("interp") ||
        Boolean(formData.bio || formData.formacao || formData.experiencia || formData.servicos);

      if (isProfissional) {
        try {
          const kindValue = formData.especialidade?.includes("interprete")
            ? "interpreter"
            : "professional";

          const { data: existingProvider } = await supabase
            .from("providers")
            .select("id")
            .eq("profile_id", targetId)
            .maybeSingle();

          const providerFields = {
            specialty: formData.especialidade || null,
            bio: formData.bio?.trim() || null,
            formacao: formData.formacao?.trim() || null,
            experiencia: formData.experiencia?.trim() || null,
            servicos: formData.servicos?.trim() || null,
            is_available: Boolean(formData.is_available),
            kind: kindValue,
          };

          if (existingProvider) {
            await supabase
              .from("providers")
              .update(providerFields)
              .eq("profile_id", targetId);
          } else {
            await supabase
              .from("providers")
              .insert({ profile_id: targetId, ...providerFields });
          }
        } catch (provErr) {
          console.warn("Aviso ao salvar tabela providers:", provErr.message);
        }
      }

      setFormData((prev) => ({ ...prev, foto_url: fotoUrl }));
      setPhotoFile(null);
      setMessage({ type: "success", text: "Perfil salvo com sucesso!" });

      if (typeof onProfileSaved === "function") {
        onProfileSaved({
          name: formData.nome_completo,
          foto_url: fotoUrl,
          avatar_url: fotoUrl,
        });
      }

      if (typeof onAtualizarFoto === "function") {
        onAtualizarFoto(fotoUrl);
      }
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      setMessage({ type: "error", text: "Erro ao salvar perfil: " + error.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div style={{ padding: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 32,
          height: 32,
          border: "3px solid #e2e8f0",
          borderTopColor: "#2563eb",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite"
        }} />
        <span style={{ color: "#64748b", fontSize: 14 }}>Carregando perfil...</span>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!userId && !user?.id) {
    return (
      <div style={{ padding: 24, textAlign: "center", color: "#64748b" }}>
        <p>Não foi possível carregar as credenciais da sua sessão.</p>
        {onLogout && (
          <button 
            onClick={onLogout} 
            style={{ marginTop: 12, padding: "8px 16px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
          >
            Fazer login novamente
          </button>
        )}
      </div>
    );
  }

  const isProfissional =
    user?.tipo?.toLowerCase().includes("prof") ||
    user?.tipo?.toLowerCase().includes("interp") ||
    formData.tipo?.toLowerCase().includes("prof") ||
    formData.tipo?.toLowerCase().includes("interp");

  const tipoExibicao = isProfissional ? "Profissional" : "Aluno / Paciente";

  return (
    <div style={s.wrapper}>
      {/* Top Header com Título e Email */}
      <div style={s.topBar}>
        <h1 style={s.pageTitle}>Perfil</h1>
        <span style={s.userEmailTop}>{formData.email}</span>
      </div>

      {/* Card Superior com Foto e Identificação */}
      <div style={s.cardPhoto}>
        <div style={s.avatarContainer} onClick={() => fileInputRef.current?.click()} title="Alterar foto">
          {photoPreview || formData.foto_url ? (
            <img src={photoPreview || formData.foto_url} alt="Avatar" style={s.avatarImg} />
          ) : (
            <div style={s.avatarFallback}>
              <svg width={36} height={36} fill="#64748b" viewBox="0 0 24 24">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
          )}
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handlePhotoChange} 
          accept="image/*" 
          style={{ display: "none" }} 
        />

        <div style={s.photoInfo}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={s.photoBtn}
          >
            Alterar foto
          </button>
          <span style={s.photoHint}>JPG, PNG (máx 2MB)</span>
        </div>
      </div>

      {message && (
        <div style={{
          ...s.message,
          background: message.type === "success" ? "#dcfce7" : "#fee2e2",
          color: message.type === "success" ? "#166534" : "#991b1b",
          border: message.type === "success" ? "1px solid #bbf7d0" : "1px solid #fecaca",
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} style={s.form}>
        {/* Card 1: Dados Pessoais */}
        <div style={s.sectionCard}>
          <h3 style={s.sectionTitle}>Dados pessoais</h3>

          <div style={s.field}>
            <label style={s.label}>Nome completo <span style={s.required}>*</span></label>
            <input
              type="text"
              name="nome_completo"
              value={formData.nome_completo}
              onChange={handleChange}
              required
              style={s.input}
              placeholder="Seu nome completo"
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>E-mail <span style={s.required}>*</span></label>
            <input
              type="email"
              name="email"
              value={formData.email}
              disabled
              style={{ ...s.input, background: "#f8fafc", color: "#64748b", cursor: "not-allowed" }}
            />
          </div>

          <div style={s.grid2}>
            <div style={s.field}>
              <label style={s.label}>Telefone</label>
              <input
                type="text"
                name="telefone"
                placeholder="(00) 00000-0000"
                value={formData.telefone}
                onChange={handleChange}
                style={s.input}
              />
            </div>

            <div style={s.field}>
              <label style={s.label}>Cidade</label>
              <input
                type="text"
                name="cidade"
                placeholder="Belo Horizonte"
                value={formData.cidade}
                onChange={handleChange}
                style={s.input}
              />
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Data de nascimento</label>
            <input
              type="date"
              name="data_nascimento"
              value={formData.data_nascimento}
              onChange={handleChange}
              style={s.input}
            />
          </div>
        </div>

        {/* Card 2: Dados Profissionais (visível se profissional) */}
        {isProfissional && (
          <div style={s.sectionCard}>
            <h3 style={s.sectionTitle}>Dados profissionais</h3>

            <div style={s.field}>
              <label style={s.label}>Especialidade</label>
              <select
                name="especialidade"
                value={formData.especialidade}
                onChange={handleChange}
                style={s.select}
              >
                <option value="professor_interprete">Professor intérprete</option>
                <option value="interprete">Intérprete de Libras</option>
                <option value="psicologo">Psicólogo</option>
                <option value="fonoaudiologo">Fonoaudiólogo</option>
              </select>
            </div>

            <div style={s.field}>
              <label style={s.label}>Tipo</label>
              <select
                name="tipo_display"
                value={formData.especialidade?.includes("interprete") ? "interprete" : "profissional"}
                disabled
                style={{ ...s.select, background: "#f8fafc", color: "#64748b", cursor: "not-allowed" }}
              >
                <option value="interprete">Intérprete</option>
                <option value="profissional">Profissional</option>
              </select>
            </div>

            <div style={s.field}>
              <label style={s.label}>Bio</label>
              <textarea
                name="bio"
                rows={3}
                placeholder="Descreva brevemente sua atuação e propósito no atendimento..."
                value={formData.bio}
                onChange={handleChange}
                style={s.textarea}
              />
            </div>

            <div style={s.field}>
              <label style={s.label}>Formação</label>
              <textarea
                name="formacao"
                rows={2}
                placeholder="Graduação, especializações, pós-graduações e certificações..."
                value={formData.formacao}
                onChange={handleChange}
                style={s.textarea}
              />
            </div>

            <div style={s.field}>
              <label style={s.label}>Experiência</label>
              <textarea
                name="experiencia"
                rows={2}
                placeholder="Histórico de atendimento e experiência clínica/acadêmica..."
                value={formData.experiencia}
                onChange={handleChange}
                style={s.textarea}
              />
            </div>

            <div style={s.field}>
              <label style={s.label}>Serviços</label>
              <textarea
                name="servicos"
                rows={2}
                placeholder="Serviços ofertados (ex: Atendimento psicológico individual, tradução Libras)..."
                value={formData.servicos}
                onChange={handleChange}
                style={s.textarea}
              />
            </div>

            <label style={s.checkboxContainer}>
              <input
                type="checkbox"
                name="is_available"
                checked={formData.is_available}
                onChange={handleChange}
                style={{ width: 16, height: 16, cursor: "pointer" }}
              />
              <span>Disponível para atendimentos</span>
            </label>
          </div>
        )}

        {/* Botões de Ação */}
        <div style={s.actionsBar}>
          <button type="submit" disabled={saving} style={s.saveBtn}>
            {saving ? "Salvando..." : "Salvar"}
          </button>
          {onLogout && (
            <button type="button" onClick={onLogout} style={s.logoutBtn}>
              Sair da conta
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const s = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
    maxWidth: 720,
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: "#0f172a",
    margin: 0,
  },
  userEmailTop: {
    fontSize: 13,
    color: "#64748b",
  },
  cardPhoto: {
    background: "#ffffff",
    borderRadius: 12,
    padding: "20px 24px",
    display: "flex",
    alignItems: "center",
    gap: 20,
    border: "1px solid #e2e8f0",
    boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: "50%",
    cursor: "pointer",
    overflow: "hidden",
    flexShrink: 0,
    background: "#f1f5f9",
    border: "2px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarFallback: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  photoInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 4,
  },
  photoBtn: {
    background: "#0284c7",
    color: "#ffffff",
    border: "none",
    padding: "7px 16px",
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  photoHint: {
    fontSize: 11,
    color: "#94a3b8",
  },
  message: {
    padding: "12px 16px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  sectionCard: {
    background: "#ffffff",
    borderRadius: 12,
    padding: "24px 28px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    border: "1px solid #e2e8f0",
    boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#1e293b",
    margin: "0 0 4px 0",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "#334155",
  },
  required: {
    color: "#ef4444",
  },
  input: {
    padding: "9px 12px",
    borderRadius: 6,
    border: "1px solid #cbd5e1",
    fontSize: 13,
    fontFamily: '"Inter", system-ui, sans-serif',
    outline: "none",
  },
  select: {
    padding: "9px 12px",
    borderRadius: 6,
    border: "1px solid #cbd5e1",
    fontSize: 13,
    fontFamily: '"Inter", system-ui, sans-serif',
    outline: "none",
    backgroundColor: "#ffffff",
    cursor: "pointer",
  },
  textarea: {
    padding: "9px 12px",
    borderRadius: 6,
    border: "1px solid #cbd5e1",
    fontSize: 13,
    fontFamily: '"Inter", system-ui, sans-serif',
    outline: "none",
    resize: "vertical",
    minHeight: 64,
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
  },
  checkboxContainer: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    color: "#334155",
    marginTop: 4,
  },
  actionsBar: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
  },
  saveBtn: {
    padding: "9px 24px",
    background: "#0284c7",
    color: "#ffffff",
    border: "none",
    borderRadius: 6,
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  },
  logoutBtn: {
    padding: "9px 20px",
    background: "#ffffff",
    color: "#ef4444",
    border: "1px solid #ef4444",
    borderRadius: 6,
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  },
};
