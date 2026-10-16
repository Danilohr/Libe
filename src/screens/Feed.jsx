import {
    Heart,
    ImagePlus,
    MessageSquare,
    Send,
    Trash2,
    UserCircle,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [perfilUsuario, setPerfilUsuario] = useState(null);
  const [comentarios, setComentarios] = useState({});
  const [textoComentario, setTextoComentario] = useState({});

  const [comentariosAbertos, setComentariosAbertos] = useState({});
  const [curtidasInfo, setCurtidasInfo] = useState({});

  const [modalAberto, setModalAberto] = useState(false);
  const [novoConteudo, setNovoConteudo] = useState("");
  const [novaImagem, setNovaImagem] = useState(null);
  const [carregandoPublicacao, setCarregandoPublicacao] = useState(false);

  const carregarFeedInicial = async () => {
    setCarregando(true);
    await buscarDadosGerais();
    setCarregando(false);
  };

  const buscarDadosGerais = async () => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      let userId = null;
      if (authData.user) {
        userId = authData.user.id;
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .maybeSingle();
        setPerfilUsuario(profile);
      }

      // Buscar posts com o nome e especialidade do autor
      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select(
          `
          *,
          profiles:autor_id (nome_completo, especialidade, tipo)
        `,
        )
        .order("created_at", { ascending: false });

      if (postsError) throw postsError;
      setPosts(postsData || []);

      // Buscar comentários com o nome de quem comentou
      const { data: comsData, error: comsError } = await supabase
        .from("comentarios")
        .select(
          `
          *,
          profiles:autor_id (nome_completo)
        `,
        )
        .order("created_at", { ascending: true });

      if (!comsError && comsData) {
        const agrupados = {};
        comsData.forEach((c) => {
          if (!agrupados[c.post_id]) agrupados[c.post_id] = [];
          agrupados[c.post_id].push(c);
        });
        setComentarios(agrupados);
      }

      // Buscar curtidas
      const { data: likesData, error: likesError } = await supabase
        .from("curtidas")
        .select("*");

      if (!likesError && likesData) {
        const infoLikes = {};
        likesData.forEach((l) => {
          if (!infoLikes[l.post_id]) {
            infoLikes[l.post_id] = { total: 0, curtiuEu: false };
          }
          infoLikes[l.post_id].total += 1;
          if (userId && l.user_id === userId) {
            infoLikes[l.post_id].curtiuEu = true;
          }
        });
        setCurtidasInfo(infoLikes);
      }
    } catch (err) {
      console.error("Erro ao carregar feed:", err.message);
    }
  };

  useEffect(() => {
    carregarFeedInicial();
  }, []);

  const handleToggleCurtida = async (postId) => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return;
      const userId = authData.user.id;

      const estadoAtual = curtidasInfo[postId] || { total: 0, curtiuEu: false };
      const jaCurtiu = estadoAtual.curtiuEu;

      setCurtidasInfo((prev) => ({
        ...prev,
        [postId]: {
          total: jaCurtiu ? estadoAtual.total - 1 : estadoAtual.total + 1,
          curtiuEu: !jaCurtiu,
        },
      }));

      if (jaCurtiu) {
        await supabase
          .from("curtidas")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", userId);
      } else {
        await supabase
          .from("curtidas")
          .insert([{ post_id: postId, user_id: userId }]);
      }
    } catch (err) {
      console.error("Erro ao processar curtida:", err.message);
      buscarDadosGerais();
    }
  };

  const toggleComentarios = (postId) => {
    setComentariosAbertos((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const handleCriarComentario = async (postId) => {
    const texto = textoComentario[postId];
    if (!texto || !texto.trim()) return;

    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return;

      const userId = authData.user.id;
      const nomeAutor = perfilUsuario?.nome_completo || "Utilizador";

      const novoComentarioLocal = {
        id: "temp_" + Date.now(),
        post_id: postId,
        autor_id: userId,
        comentario: texto.trim(),
        created_at: new Date().toISOString(),
        profiles: { nome_completo: nomeAutor },
      };

      setComentarios((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), novoComentarioLocal],
      }));

      setTextoComentario((prev) => ({ ...prev, [postId]: "" }));

      const { error } = await supabase.from("comentarios").insert([
        {
          post_id: postId,
          autor_id: userId,
          comentario: texto.trim(),
        },
      ]);

      if (error) throw error;
    } catch (err) {
      alert("Erro ao comentar: " + err.message);
      buscarDadosGerais();
    }
  };

  const handleCriarPost = async (e) => {
    e.preventDefault();
    if (!novoConteudo.trim() && !novaImagem) return;

    setCarregandoPublicacao(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) throw new Error("Não autenticado");

      let imagemUrl = null;

      if (novaImagem) {
        const fileExt = novaImagem.name.split(".").pop();
        const fileName = `${authData.user.id}_${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("posts-imagens")
          .upload(fileName, novaImagem);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("posts-imagens")
          .getPublicUrl(fileName);

        imagemUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase.from("posts").insert([
        {
          autor_id: authData.user.id,
          conteudo: novoConteudo.trim(),
          imagem_url: imagemUrl,
        },
      ]);

      if (insertError) throw insertError;

      setNovoConteudo("");
      setNovaImagem(null);
      setModalAberto(false);
      await buscarDadosGerais();
    } catch (err) {
      alert("Erro ao publicar: " + err.message);
    } finally {
      setCarregandoPublicacao(false);
    }
  };

  const apagarPost = async (postId, imageUrl) => {
    if (!window.confirm("Tem certeza que deseja apagar esta publicação?"))
      return;
    try {
      const { error: dbError } = await supabase
        .from("posts")
        .delete()
        .eq("id", postId);
      if (dbError) throw dbError;

      if (imageUrl) {
        const urlParts = imageUrl.split("/");
        const fileName = urlParts[urlParts.length - 1];
        await supabase.storage.from("posts-imagens").remove([fileName]);
      }

      await buscarDadosGerais();
    } catch (err) {
      alert("Erro ao apagar: " + err.message);
    }
  };

  const podePublicar =
    perfilUsuario &&
    (perfilUsuario.tipo === "profissional" ||
      perfilUsuario.tipo === "admin" ||
      perfilUsuario.tipo === "administrador") &&
    perfilUsuario.status === "aprovado";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f1f5f9",
        fontFamily: '"Inter", sans-serif',
        paddingBottom: "40px",
      }}
    >
      <header
        style={{
          backgroundColor: "#ffffff",
          padding: "16px 40px",
          borderBottom: "1px solid #e2e8f0",
          position: "sticky",
          top: 0,
          zIndex: 40,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "20px",
            fontWeight: "700",
            color: "#0f172a",
          }}
        >
          Feed da Comunidade
        </h1>

        {podePublicar && (
          <button
            onClick={() => setModalAberto(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 16px",
              backgroundColor: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "14px",
            }}
          >
            <ImagePlus size={18} />
            Nova Publicação
          </button>
        )}
      </header>

      <main
        style={{ padding: "40px 20px", maxWidth: "680px", margin: "0 auto" }}
      >
        {carregando ? (
          <p style={{ textAlign: "center", color: "#64748b", padding: "40px" }}>
            A carregar publicações...
          </p>
        ) : posts.length === 0 ? (
          <p
            style={{
              textAlign: "center",
              color: "#64748b",
              padding: "40px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
            }}
          >
            Ainda não existem publicações no feed.
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          >
            {posts.map((post) => {
              const autor = post.profiles || {};
              const listaComentarios = comentarios[post.id] || [];
              const ehAutor =
                perfilUsuario && perfilUsuario.id === post.autor_id;

              const infoCurtida = curtidasInfo[post.id] || {
                total: 0,
                curtiuEu: false,
              };
              const abertoComentarios = comentariosAbertos[post.id] || false;

              return (
                <article
                  key={post.id}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "16px",
                    border: "1px solid #e2e8f0",
                    overflow: "hidden",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                  }}
                >
                  <div
                    style={{
                      padding: "20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <UserCircle size={40} color="#94a3b8" />
                    <div>
                      <h4
                        style={{
                          margin: "0 0 2px 0",
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "#0f172a",
                        }}
                      >
                        {autor.nome_completo || "Profissional"}
                      </h4>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12px",
                          color: "#64748b",
                          textTransform: "capitalize",
                        }}
                      >
                        {autor.especialidade ? `${autor.especialidade} • ` : ""}
                        {new Date(post.created_at).toLocaleDateString("pt-PT", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    {ehAutor && (
                      <button
                        onClick={() => apagarPost(post.id, post.imagem_url)}
                        style={{
                          marginLeft: "auto",
                          background: "none",
                          border: "none",
                          color: "#ef4444",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div style={{ padding: "20px" }}>
                    {post.conteudo && (
                      <p
                        style={{
                          margin: "0 0 16px 0",
                          fontSize: "15px",
                          color: "#334155",
                          lineHeight: "1.6",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {post.conteudo}
                      </p>
                    )}

                    {post.imagem_url && (
                      <img
                        src={post.imagem_url}
                        alt="Imagem da publicação"
                        style={{
                          width: "100%",
                          maxHeight: "500px",
                          objectFit: "cover",
                          borderRadius: "12px",
                          border: "1px solid #e2e8f0",
                        }}
                        loading="lazy"
                      />
                    )}
                  </div>

                  <div
                    style={{
                      padding: "12px 20px",
                      borderTop: "1px solid #f1f5f9",
                      display: "flex",
                      alignItems: "center",
                      gap: "20px",
                      backgroundColor: "#fafafa",
                    }}
                  >
                    <button
                      onClick={() => handleToggleCurtida(post.id)}
                      style={{
                        background: "none",
                        border: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "600",
                        color: infoCurtida.curtiuEu ? "#e11d48" : "#64748b",
                      }}
                    >
                      <Heart
                        size={20}
                        fill={infoCurtida.curtiuEu ? "#e11d48" : "none"}
                      />
                      <span>{infoCurtida.total}</span>
                    </button>

                    <button
                      onClick={() => toggleComentarios(post.id)}
                      style={{
                        background: "none",
                        border: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#64748b",
                      }}
                    >
                      <MessageSquare size={20} />
                      <span>{listaComentarios.length} Comentários</span>
                    </button>
                  </div>

                  {abertoComentarios && (
                    <div
                      style={{
                        backgroundColor: "#f8fafc",
                        padding: "16px 20px",
                        borderTop: "1px solid #e2e8f0",
                      }}
                    >
                      {listaComentarios.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                            marginBottom: "16px",
                          }}
                        >
                          {listaComentarios.map((com) => (
                            <div
                              key={com.id}
                              style={{
                                backgroundColor: "#ffffff",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                border: "1px solid #e2e8f0",
                              }}
                            >
                              <p
                                style={{
                                  margin: "0 0 4px 0",
                                  fontSize: "13px",
                                  fontWeight: "600",
                                  color: "#0f172a",
                                }}
                              >
                                {com.profiles?.nome_completo || "Utilizador"}
                              </p>
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "13px",
                                  color: "#334155",
                                }}
                              >
                                {com.comentario}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div style={{ display: "flex", gap: "8px" }}>
                        <input
                          type="text"
                          placeholder="Escreva um comentário..."
                          value={textoComentario[post.id] || ""}
                          onChange={(e) =>
                            setTextoComentario({
                              ...textoComentario,
                              [post.id]: e.target.value,
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              handleCriarComentario(post.id);
                          }}
                          style={{
                            flex: 1,
                            padding: "9px 12px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            fontSize: "14px",
                            outline: "none",
                            backgroundColor: "#ffffff",
                          }}
                        />
                        <button
                          onClick={() => handleCriarComentario(post.id)}
                          style={{
                            padding: "9px 16px",
                            backgroundColor: "#1e3a8a",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Send size={18} />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {modalAberto && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: "20px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "500px",
              padding: "24px",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "700" }}>
                Criar Nova Publicação
              </h2>
              <button
                onClick={() => setModalAberto(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleCriarPost}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <textarea
                placeholder="Escreva uma dica de saúde, artigo ou novidade..."
                value={novoConteudo}
                onChange={(e) => setNovoConteudo(e.target.value)}
                rows="5"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "15px",
                  resize: "none",
                  outline: "none",
                }}
              />

              <div
                style={{
                  border: "2px dashed #cbd5e1",
                  borderRadius: "12px",
                  padding: "16px",
                  textAlign: "center",
                }}
              >
                {novaImagem ? (
                  <div
                    style={{ position: "relative", display: "inline-block" }}
                  >
                    <img
                      src={URL.createObjectURL(novaImagem)}
                      alt="Pré-visualização"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "150px",
                        borderRadius: "8px",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setNovaImagem(null)}
                      style={{
                        position: "absolute",
                        top: "-8px",
                        right: "-8px",
                        backgroundColor: "#ef4444",
                        color: "#fff",
                        borderRadius: "50%",
                        border: "none",
                        width: "24px",
                        height: "24px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label
                    style={{
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      color: "#64748b",
                      fontSize: "14px",
                    }}
                  >
                    <ImagePlus size={32} color="#94a3b8" />
                    <span>Clique para adicionar uma imagem</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        e.target.files[0] && setNovaImagem(e.target.files[0])
                      }
                      style={{ display: "none" }}
                    />
                  </label>
                )}
              </div>

              <button
                type="submit"
                disabled={carregandoPublicacao}
                style={{
                  width: "100%",
                  padding: "12px",
                  backgroundColor: "#2563eb",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "16px",
                  opacity: carregandoPublicacao ? 0.7 : 1,
                }}
              >
                {carregandoPublicacao ? "Publicando..." : "Publicar"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
