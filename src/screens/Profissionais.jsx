import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";


export default function Profissionais() {
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, nome_completo, especialidade, status")
      .eq("tipo", "profissional")
      .eq("status", "aprovado")
      .order("nome_completo", { ascending: true })
      .then(({ data }) => setLista(data ?? []))
      .catch(console.error)
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div>
      <p style={s.sub}>Intérpretes e especialistas aprovados na plataforma</p>

      {carregando && <p style={s.info}>Carregando...</p>}
      {!carregando && lista.length === 0 && <p style={s.info}>Nenhum profissional disponível no momento.</p>}

      <div style={s.grid}>
        {lista.map((p) => (
          <div key={p.id} style={s.card}>
            <div style={s.avatar}>
              <svg width={28} height={28} fill="#fff" viewBox="0 0 24 24">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={s.nome}>{p.nome_completo}</p>
              <p style={s.esp}>{p.especialidade ?? "Intérprete de Libras"}</p>
            </div>
            <span style={s.badge}>Disponível</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  sub:  { fontSize: 14, color: "#666", marginBottom: 24 },
  info: { fontSize: 14, color: "#888", textAlign: "center", padding: "40px 0" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 },
  card: { background: "#fff", borderRadius: 12, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #eee" },
  avatar: { width: 52, height: 52, borderRadius: "50%", background: "#29abe2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  nome: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: 0 },
  esp:  { fontSize: 13, color: "#666", margin: "3px 0 0" },
  badge: { fontSize: 11, fontWeight: 700, color: "#fff", background: "#22c55e", padding: "4px 10px", borderRadius: 20, flexShrink: 0 },
};
