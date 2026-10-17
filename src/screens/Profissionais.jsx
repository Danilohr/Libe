import { useState, useEffect } from "react";
import { getApprovedProfessionals } from "../services/providers";
import ProfessionalCard from "../components/ProfessionalCard";
import ProfessionalFilters from "../components/ProfessionalFilters";
import PublicProfileModal from "../components/PublicProfileModal";

export default function Profissionais() {
  const [allProfessionals, setAllProfessionals] = useState([]);
  const [filteredProfessionals, setFilteredProfessionals] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [filters, setFilters] = useState({ kind: "all", specialty: "all" });

  useEffect(() => {
    loadProfessionals();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, allProfessionals]);

  async function loadProfessionals() {
    setCarregando(true);
    setErro(null);
    try {
      const data = await getApprovedProfessionals();
      setAllProfessionals(data || []);
      setFilteredProfessionals(data || []);
    } catch (error) {
      console.error("Erro ao carregar profissionais:", error);
      setErro("Não foi possível carregar os profissionais. Verifique a sua conexão ou tente novamente mais tarde.");
    } finally {
      setCarregando(false);
    }
  }

  function applyFilters() {
    let filtered = [...allProfessionals];

    if (filters.kind !== "all") {
      filtered = filtered.filter((p) => {
        const provider = Array.isArray(p.providers) ? p.providers[0] : p.providers;
        return provider?.kind === filters.kind;
      });
    }

    if (filters.specialty !== "all") {
      filtered = filtered.filter((p) => {
        const provider = Array.isArray(p.providers) ? p.providers[0] : p.providers;
        const specialty = provider?.specialty || p.especialidade;
        return specialty === filters.specialty;
      });
    }

    setFilteredProfessionals(filtered);
  }

  const availableSpecialties = [
    ...new Set(
      allProfessionals
        .map((p) => {
          const provider = Array.isArray(p.providers) ? p.providers[0] : p.providers;
          return provider?.specialty || p.especialidade;
        })
        .filter(Boolean)
    ),
  ];

  return (
    <div>
      <p style={s.sub}>Intérpretes e especialistas aprovados na plataforma</p>

      {!carregando && allProfessionals.length > 0 && (
        <ProfessionalFilters
          filters={filters}
          onChange={setFilters}
          availableSpecialties={availableSpecialties}
        />
      )}

      {carregando && <p style={s.info}>Carregando...</p>}
      {erro && <p style={{ ...s.info, color: "#dc3545" }}>{erro}</p>}
      {!carregando && !erro && filteredProfessionals.length === 0 && (
        <p style={s.info}>
          {allProfessionals.length === 0
            ? "Nenhum profissional disponível no momento."
            : "Nenhum profissional encontrado com os filtros selecionados."}
        </p>
      )}

      <div style={s.grid}>
        {filteredProfessionals.map((p) => (
          <ProfessionalCard
            key={p.id}
            profile={p}
            onClick={() => setSelectedProfile(p)}
          />
        ))}
      </div>

      {selectedProfile && (
        <PublicProfileModal
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </div>
  );
}

const s = {
  sub: { fontSize: 14, color: "#666", marginBottom: 24 },
  info: { fontSize: 14, color: "#888", textAlign: "center", padding: "40px 0" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 },
};
