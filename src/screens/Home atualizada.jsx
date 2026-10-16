import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";

const PLACEHOLDER = [
  { id: "v1", titulo: "Módulo 1 — Introdução ao Curso",  youtube_url: null },
  { id: "v2", titulo: "Módulo 2 — Fundamentos Básicos",  youtube_url: null },
  { id: "v3", titulo: "Módulo 3 — Técnicas Avançadas",   youtube_url: null },
  { id: "v4", titulo: "Módulo 4 — Projeto Prático",      youtube_url: null },
  { id: "v5", titulo: "Módulo 5 — Dicas e Truques",      youtube_url: null },
  { id: "v6", titulo: "Módulo 6 — Conclusão e Revisão",  youtube_url: null },
];

function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

export default function Home() {
  const [aulas, setAulas] = useState(PLACEHOLDER);

  useEffect(() => {
    supabase
      .from("aulas_gravadas")
      .select("id, titulo, descricao, youtube_url")
      .order("created_at", { ascending: true })
      .then(({ data }) => { if (data && data.length) setAulas(data); })
      .catch(console.error);
  }, []);

  return (
    <div>
      <p style={s.sectionTitle}>APRENDENDO LIBRAS — BÁSICO</p>
      <div style={s.grid}>
        {aulas.map((a) => {
          const vid = getYouTubeId(a.youtube_url);
          const thumb = vid ? `https://img.youtube.com/vi/${vid}/mqdefault.jpg` : null;
          return (
            <a key={a.id} href={a.youtube_url ?? "#"} target={a.youtube_url ? "_blank" : "_self"} rel="noreferrer" style={s.card}>
              <div style={s.thumb}>
                {thumb ? <img src={thumb} alt={a.titulo} style={s.thumbImg} /> : <PlayIcon />}
                {vid && <span style={s.playOverlay}><PlayIcon big /></span>}
              </div>
              <div style={s.info}>
                <p style={s.title}>{a.titulo}</p>
                {a.descricao && <p style={s.desc}>{a.descricao}</p>}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function PlayIcon({ big }) {
  const size = big ? 40 : 32;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="#29abe2"><path d="M8 5v14l11-7z" /></svg>;
}

const s = {
  sectionTitle: { fontSize: 13, fontWeight: 700, color: "#1a1a2e", letterSpacing: 1, marginBottom: 20, textTransform: "uppercase" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 },
  card: { background: "#1c1c2e", borderRadius: 12, overflow: "hidden", textDecoration: "none", display: "block", transition: "transform 0.15s, box-shadow 0.15s", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" },
  thumb: { position: "relative", width: "100%", aspectRatio: "16/9", background: "#2a2a3e", display: "flex", alignItems: "center", justifyContent: "center" },
  thumbImg: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  playOverlay: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.3)", opacity: 0 },
  info: { padding: "12px 14px 14px" },
  title: { color: "#fff", fontSize: 13, fontWeight: 600, lineHeight: 1.4, margin: 0 },
  desc: { color: "#aaa", fontSize: 12, marginTop: 4, marginBottom: 0, lineHeight: 1.4 },
};
