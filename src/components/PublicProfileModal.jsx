import { useState, useEffect } from "react";
import Avatar from "./Avatar";
import { getProviderReviews, getProviderAverageRating } from "../services/reviews";

export default function PublicProfileModal({ profile, onClose }) {
  const [reviews, setReviews] = useState(null);
  const [average, setAverage] = useState(null);

  const provider = Array.isArray(profile?.providers) ? profile.providers[0] : profile?.providers;
  const specialty = provider?.specialty || profile?.especialidade || "Intérprete de Libras";

  useEffect(() => {
    if (provider?.id) {
      loadReviews();
    }
  }, [provider]);

  async function loadReviews() {
    try {
      const [reviewsData, avgData] = await Promise.all([
        getProviderReviews(provider.id),
        getProviderAverageRating(provider.id),
      ]);
      setReviews(reviewsData);
      setAverage(avgData);
    } catch (error) {
      console.error("Erro ao carregar avaliações:", error);
    }
  }

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <button style={s.closeBtn} onClick={onClose}>✕</button>

        <div style={s.header}>
          <Avatar fotoUrl={profile.foto_url} size={80} />
          <div>
            <h2 style={s.name}>{profile.nome_completo}</h2>
            <p style={s.specialty}>{specialty}</p>
            {profile.cidade && <p style={s.location}>{profile.cidade}</p>}
          </div>
        </div>

        {provider?.bio && (
          <div style={s.section}>
            <h3 style={s.sectionTitle}>Sobre</h3>
            <p style={s.text}>{provider.bio}</p>
          </div>
        )}

        {provider?.formacao && (
          <div style={s.section}>
            <h3 style={s.sectionTitle}>Formação</h3>
            <p style={s.text}>{provider.formacao}</p>
          </div>
        )}

        {provider?.experiencia && (
          <div style={s.section}>
            <h3 style={s.sectionTitle}>Experiência</h3>
            <p style={s.text}>{provider.experiencia}</p>
          </div>
        )}

        {provider?.servicos && (
          <div style={s.section}>
            <h3 style={s.sectionTitle}>Serviços</h3>
            <p style={s.text}>{provider.servicos}</p>
          </div>
        )}

        <div style={s.section}>
          <h3 style={s.sectionTitle}>Avaliações</h3>
          {average ? (
            <div style={s.rating}>
              <span style={s.ratingValue}>{average}</span>
              <span style={s.ratingLabel}>/ 5.0</span>
            </div>
          ) : (
            <p style={s.text}>Sem avaliações</p>
          )}

          {reviews && reviews.length > 0 && (
            <div style={s.reviewsList}>
              {reviews.map((review, idx) => {
                const authorName =
                  review.reviewer?.nome_completo ||
                  review.profiles?.nome_completo ||
                  review.author?.nome_completo ||
                  "Anônimo";
                const rating = review.rating ?? review.nota;
                const comment = review.comment ?? review.comentario;
                return (
                  <div key={review.id || idx} style={s.reviewItem}>
                    <div style={s.reviewHeader}>
                      <span style={s.reviewAuthor}>{authorName}</span>
                      <span style={s.reviewRating}>{rating}/5</span>
                    </div>
                    {comment && <p style={s.reviewComment}>{comment}</p>}
                    <p style={s.reviewDate}>
                      {new Date(review.created_at).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: 20,
  },
  modal: {
    background: "#fff",
    borderRadius: 12,
    maxWidth: 520,
    width: "100%",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "28px",
    position: "relative",
  },
  closeBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "none",
    background: "#f0f0f0",
    cursor: "pointer",
    fontSize: 18,
    fontWeight: 700,
    color: "#666",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 20,
    marginBottom: 24,
  },
  name: {
    fontSize: 20,
    fontWeight: 700,
    color: "#1a1a2e",
    margin: 0,
  },
  specialty: {
    fontSize: 14,
    color: "#29abe2",
    fontWeight: 600,
    margin: "4px 0 0",
  },
  location: {
    fontSize: 13,
    color: "#888",
    margin: "2px 0 0",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#1a1a2e",
    margin: "0 0 8px",
  },
  text: {
    fontSize: 14,
    color: "#555",
    lineHeight: 1.6,
    margin: 0,
    whiteSpace: "pre-wrap",
  },
  rating: {
    display: "flex",
    alignItems: "baseline",
    gap: 4,
    marginBottom: 16,
  },
  ratingValue: {
    fontSize: 24,
    fontWeight: 700,
    color: "#29abe2",
  },
  ratingLabel: {
    fontSize: 14,
    color: "#888",
  },
  reviewsList: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  reviewItem: {
    padding: "12px",
    background: "#f8f9fa",
    borderRadius: 8,
  },
  reviewHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  reviewAuthor: {
    fontSize: 13,
    fontWeight: 600,
    color: "#1a1a2e",
  },
  reviewRating: {
    fontSize: 13,
    fontWeight: 700,
    color: "#29abe2",
  },
  reviewComment: {
    fontSize: 13,
    color: "#555",
    margin: "0 0 4px",
  },
  reviewDate: {
    fontSize: 11,
    color: "#999",
    margin: 0,
  },
};
