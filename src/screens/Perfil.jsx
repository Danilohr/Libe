import { useState, useEffect } from "react";
import Avatar from "../components/Avatar";
import { getProfile, updateProfile, uploadAvatar } from "../services/profiles";
import { getProviderByProfileId, upsertProvider } from "../services/providers";

export default function Perfil({ user, onLogout, onProfileSaved }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    nome_completo: user?.name || "",
    email: user?.email || "",
    telefone: "",
    cidade: "",
    data_nascimento: "",
    foto_url: "",
    especialidade: "",
    kind: "",
    bio: "",
    formacao: "",
    experiencia: "",
    servicos: "",
    is_available: true,
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => {
    loadProfile();
  }, [user]);

  async function loadProfile() {
    try {
      const profile = await getProfile(user.id);
      if (profile) {
        setFormData({
          nome_completo: profile.nome_completo || user?.name || "",
          email: profile.email || user?.email || "",
          telefone: profile.telefone || "",
          cidade: profile.cidade || "",
          data_nascimento: profile.data_nascimento || "",
          foto_url: profile.foto_url || "",
          especialidade: profile.especialidade || "",
          kind: "",
          bio: "",
          formacao: "",
          experiencia: "",
          servicos: "",
          is_available: true,
        });

        if (user.tipo === "profissional") {
          const provider = await getProviderByProfileId(user.id);
          const defaultKind =
            profile.especialidade === "professor_interprete" || provider?.specialty === "professor_interprete"
              ? "interpreter"
              : "professional";

          if (provider) {
            setFormData((prev) => ({
              ...prev,
              especialidade: provider.specialty || prev.especialidade || "",
              kind: provider.kind || defaultKind,
              bio: provider.bio || "",
              formacao: provider.formacao || "",
              experiencia: provider.experiencia || "",
              servicos: provider.servicos || "",
              is_available: provider.is_available !== false,
            }));
          } else {
            setFormData((prev) => ({
              ...prev,
              kind: defaultKind,
            }));
          }
        }
      }
    } catch (error) {
      console.error("Erro ao carregar perfil:", error);
      setMessage({ type: "error", text: "Erro ao carregar perfil." });
    } finally {
      setLoading(false);
    }
  }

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
      let fotoUrl = formData.foto_url;
      let fotoUploadFailed = false;

      if (photoFile) {
        try {
          fotoUrl = await uploadAvatar(user.id, photoFile);
        } catch (uploadError) {
          console.error("Erro ao fazer upload da foto de perfil:", uploadError);
          fotoUploadFailed = true;
        }
      }

      const profileUpdates = {
        nome_completo: formData.nome_completo,
        email: formData.email,
        telefone: formData.telefone,
        cidade: formData.cidade,
        data_nascimento: formData.data_nascimento?.trim() ? formData.data_nascimento : null,
        foto_url: fotoUrl,
        especialidade: formData.especialidade,
      };

      await updateProfile(user.id, profileUpdates);

      if (user.tipo === "profissional") {
        const kind = formData.kind || (formData.especialidade === "professor_interprete" ? "interpreter" : "professional");
        
        await upsertProvider(user.id, {
          kind,
          specialty: formData.especialidade,
          bio: formData.bio,
          formacao: formData.formacao,
          experiencia: formData.experiencia,
          servicos: formData.servicos,
          is_available: formData.is_available,
        });
      }

      if (photoFile && !fotoUploadFailed) {
        setFormData((prev) => ({ ...prev, foto_url: fotoUrl }));
        setPhotoFile(null);
      }

      if (fotoUploadFailed) {
        setMessage({
          type: "warning",
          text: "Perfil salvo com sucesso, mas a foto não pôde ser enviada (o bucket 'avatars' pode requerer configuração).",
        });
      } else {
        setMessage({ type: "success", text: "Perfil salvo com sucesso!" });
      }
      
      if (onProfileSaved) {
        onProfileSaved({
          name: formData.nome_completo,
          foto_url: fotoUrl,
        });
      }
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      setMessage({ type: "error", text: "Erro ao salvar perfil. Tente novamente." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p style={s.info}>Carregando perfil...</p>;
  }

  return (
    <div style={s.wrapper}>
      <form style={s.form} onSubmit={handleSubmit}>
        <div style={s.avatarSection}>
          <Avatar fotoUrl={photoPreview || formData.foto_url} size={100} />
          <div>
            <input
              type="file"
              id="foto"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ display: "none" }}
            />
            <label htmlFor="foto" style={s.photoBtn}>
              Alterar foto
            </label>
            <p style={s.photoHint}>JPG, PNG (máx 2MB)</p>
          </div>
        </div>

        {message && (
          <div
            style={{
              ...s.message,
              background:
                message.type === "success"
                  ? "#dcfce7"
                  : message.type === "warning"
                  ? "#fef3c7"
                  : "#fee2e2",
              color:
                message.type === "success"
                  ? "#166534"
                  : message.type === "warning"
                  ? "#92400e"
                  : "#991b1b",
            }}
          >
            {message.text}
          </div>
        )}

        <div style={s.section}>
          <h3 style={s.sectionTitle}>Dados pessoais</h3>
          <Field label="Nome completo" name="nome_completo" value={formData.nome_completo} onChange={handleChange} required />
          <Field label="E-mail" name="email" type="email" value={formData.email} onChange={handleChange} required />
          <Field label="Telefone" name="telefone" value={formData.telefone} onChange={handleChange} />
          <Field label="Cidade" name="cidade" value={formData.cidade} onChange={handleChange} />
          <Field label="Data de nascimento" name="data_nascimento" type="date" value={formData.data_nascimento} onChange={handleChange} />
        </div>

        {user?.tipo === "profissional" && (
          <div style={s.section}>
            <h3 style={s.sectionTitle}>Dados profissionais</h3>
            <SelectField
              label="Especialidade"
              name="especialidade"
              value={formData.especialidade}
              onChange={handleChange}
              options={[
                { value: "", label: "Selecione" },
                { value: "psicologo", label: "Psicólogo" },
                { value: "fonoaudiologo", label: "Fonoaudiólogo" },
                { value: "professor_interprete", label: "Professor Intérprete" },
              ]}
            />
            <SelectField
              label="Tipo"
              name="kind"
              value={formData.kind}
              onChange={handleChange}
              options={[
                { value: "", label: "Selecione" },
                { value: "professional", label: "Profissional" },
                { value: "interpreter", label: "Intérprete" },
              ]}
            />
            <TextAreaField label="Bio" name="bio" value={formData.bio} onChange={handleChange} rows={3} />
            <TextAreaField label="Formação" name="formacao" value={formData.formacao} onChange={handleChange} rows={2} />
            <TextAreaField label="Experiência" name="experiencia" value={formData.experiencia} onChange={handleChange} rows={2} />
            <TextAreaField label="Serviços" name="servicos" value={formData.servicos} onChange={handleChange} rows={2} placeholder="Um serviço por linha" />
            <CheckboxField label="Disponível para atendimentos" name="is_available" checked={formData.is_available} onChange={handleChange} />
          </div>
        )}

        <div style={s.actions}>
          <button type="submit" style={s.saveBtn} disabled={saving}>
            {saving ? "Salvando..." : "Salvar"}
          </button>
          <button type="button" style={s.logoutBtn} onClick={onLogout}>
            Sair da conta
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, type = "text", value, onChange, required = false }) {
  return (
    <div style={s.field}>
      <label style={s.label}>
        {label}
        {required && <span style={s.required}> *</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        style={s.input}
      />
    </div>
  );
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div style={s.field}>
      <label style={s.label}>{label}</label>
      <select name={name} value={value} onChange={onChange} style={s.input}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextAreaField({ label, name, value, onChange, rows = 3, placeholder }) {
  return (
    <div style={s.field}>
      <label style={s.label}>{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        style={s.textarea}
      />
    </div>
  );
}

function CheckboxField({ label, name, checked, onChange }) {
  return (
    <div style={s.checkboxField}>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        style={s.checkbox}
      />
      <label style={s.checkboxLabel}>{label}</label>
    </div>
  );
}

const s = {
  wrapper: { display: "flex", flexDirection: "column", gap: 20, maxWidth: 600 },
  info: { fontSize: 14, color: "#888", textAlign: "center", padding: "40px 0" },
  form: { display: "flex", flexDirection: "column", gap: 24 },
  avatarSection: {
    display: "flex",
    alignItems: "center",
    gap: 20,
    padding: "24px",
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
    border: "1px solid #eee",
  },
  photoBtn: {
    display: "inline-block",
    padding: "8px 16px",
    background: "#29abe2",
    color: "#fff",
    borderRadius: 6,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  photoHint: { fontSize: 12, color: "#888", margin: "4px 0 0" },
  message: {
    padding: "12px 16px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    padding: "24px",
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
    border: "1px solid #eee",
  },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: "0 0 8px" },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: "#1a1a2e" },
  required: { color: "#ef4444", marginLeft: 2 },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #e8edf2",
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
  },
  textarea: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #e8edf2",
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
    resize: "vertical",
  },
  checkboxField: { display: "flex", alignItems: "center", gap: 8 },
  checkbox: { width: 18, height: 18, cursor: "pointer" },
  checkboxLabel: { fontSize: 14, color: "#1a1a2e", cursor: "pointer" },
  actions: { display: "flex", gap: 12 },
  saveBtn: {
    flex: 1,
    padding: "12px 28px",
    background: "#29abe2",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  logoutBtn: {
    padding: "12px 28px",
    background: "transparent",
    border: "1.5px solid #ef4444",
    color: "#ef4444",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 14,
    fontFamily: "'Inter', sans-serif",
    cursor: "pointer",
  },
};
