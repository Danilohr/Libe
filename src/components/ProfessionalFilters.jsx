export default function ProfessionalFilters({ filters, onChange, availableSpecialties }) {
  return (
    <div style={s.wrapper}>
      <div style={s.filterGroup}>
        <label style={s.label}>Tipo:</label>
        <select
          style={s.select}
          value={filters.kind}
          onChange={(e) => onChange({ ...filters, kind: e.target.value })}
        >
          <option value="all">Todos</option>
          <option value="professional">Profissional</option>
          <option value="interpreter">Intérprete</option>
        </select>
      </div>

      <div style={s.filterGroup}>
        <label style={s.label}>Especialidade:</label>
        <select
          style={s.select}
          value={filters.specialty}
          onChange={(e) => onChange({ ...filters, specialty: e.target.value })}
        >
          <option value="all">Todas</option>
          {availableSpecialties.map((spec) => (
            <option key={spec} value={spec}>
              {spec}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

const s = {
  wrapper: {
    display: "flex",
    gap: 16,
    marginBottom: 24,
    flexWrap: "wrap",
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: "#1a1a2e",
  },
  select: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #e8edf2",
    background: "#fff",
    fontSize: 14,
    color: "#1a1a2e",
    fontFamily: "'Inter', sans-serif",
    cursor: "pointer",
  },
};
