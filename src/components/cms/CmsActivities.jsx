import { Edit3, Eye, EyeOff, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePortal } from '../../context/usePortal';
import { ACTIVITY_TYPES } from '../../data/seedData';
import { StatusBadge } from '../common/StatusBadge';

const EMPTY_ACTIVITY = {
  title: '',
  type: ACTIVITY_TYPES[0],
  date: new Date().toISOString().slice(0, 10),
  time: '3:00 p.m. - 5:00 p.m.',
  location: 'Patio Central del CETPRO',
  audience: 'Estudiantes y público general',
  status: 'Publicada',
  featured: false,
  summary: '',
  details: '',
};

export function CmsActivities() {
  const {
    activities,
    saveActivity,
    toggleActivityStatus,
    toggleActivityFeatured,
    deleteActivity,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todas');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_ACTIVITY);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((act) => {
      const matchStatus = statusFilter === 'Todas' || act.status === statusFilter;
      const matchQuery =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.type.toLowerCase().includes(q) ||
        act.location.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [activities, search, statusFilter]);

  const openCreateModal = () => {
    setDraft({ ...EMPTY_ACTIVITY });
    setModalOpen(true);
  };

  const openEditModal = (act) => {
    setDraft({ ...act });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    saveActivity(draft);
    setModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="cms-panel">
        <div className="cms-panel__header">
          <div>
            <h3>Control de Actividades CETPRO</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Administra qué ferias, talleres o comunicados se publican en la página web.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} />
            Nueva Actividad
          </button>
        </div>

        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--slate-200)',
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <div className="search-input-wrap" style={{ maxWidth: '340px' }}>
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Buscar actividad, tipo o lugar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['Todas', 'Publicada', 'Borrador'].map((status) => (
              <button
                key={status}
                type="button"
                className={`pill-btn ${statusFilter === status ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">No hay actividades con esos criterios.</div>
        ) : (
          <div className="table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Actividad</th>
                  <th>Fecha y Lugar</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((act) => {
                  const isPublished = act.status === 'Publicada';
                  return (
                    <tr key={act.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--slate-950)' }}>
                          {act.title}
                        </div>
                        <small style={{ color: 'var(--slate-500)' }}>{act.audience}</small>
                      </td>
                      <td>
                        <div>
                          {act.date} · {act.time}
                        </div>
                        <small style={{ color: 'var(--slate-500)' }}>{act.location}</small>
                      </td>
                      <td>
                        <span className="badge badge--waitlist">{act.type}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <StatusBadge status={act.status} />
                          {act.featured && <span className="badge badge--featured">Destacada</span>}
                        </div>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className={`btn btn-sm ${isPublished ? 'btn-outline' : 'btn-success'}`}
                            onClick={() =>
                              toggleActivityStatus(
                                act.id,
                                isPublished ? 'Borrador' : 'Publicada',
                              )
                            }
                          >
                            {isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                            {isPublished ? 'Ocultar' : 'Publicar'}
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => toggleActivityFeatured(act.id)}
                            title="Destacar actividad"
                          >
                            <Star
                              size={14}
                              fill={act.featured ? '#f59e0b' : 'none'}
                              color={act.featured ? '#d97706' : 'currentColor'}
                            />
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditModal(act)}
                            title="Editar actividad"
                          >
                            <Edit3 size={14} />
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteActivity(act.id)}
                            title="Eliminar actividad"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Editor de actividad">
          <div className="modal-card modal-card--wide">
            <div className="modal-header">
              <h3>{draft.id ? 'Editar Actividad' : 'Nueva Actividad del CETPRO'}</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field form-field--full">
                    <label className="form-label">Título de la actividad *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      value={draft.title}
                      onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Tipo de actividad</label>
                    <select
                      className="select"
                      value={draft.type}
                      onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
                    >
                      {ACTIVITY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Estado de publicación</label>
                    <select
                      className="select"
                      value={draft.status}
                      onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                    >
                      <option value="Publicada">Publicada (visible en la web)</option>
                      <option value="Borrador">Borrador (oculta)</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Fecha</label>
                    <input
                      type="date"
                      className="input"
                      value={draft.date}
                      onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Hora</label>
                    <input
                      type="text"
                      className="input"
                      value={draft.time}
                      onChange={(e) => setDraft((p) => ({ ...p, time: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Lugar</label>
                    <input
                      type="text"
                      className="input"
                      value={draft.location}
                      onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Público objetivo</label>
                    <input
                      type="text"
                      className="input"
                      value={draft.audience}
                      onChange={(e) => setDraft((p) => ({ ...p, audience: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Resumen breve *</label>
                    <textarea
                      rows={2}
                      className="textarea"
                      required
                      value={draft.summary}
                      onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Detalle completo del comunicado</label>
                    <textarea
                      rows={3}
                      className="textarea"
                      value={draft.details}
                      onChange={(e) => setDraft((p) => ({ ...p, details: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(draft.featured)}
                        onChange={(e) => setDraft((p) => ({ ...p, featured: e.target.checked }))}
                      />
                      <span className="form-label">Destacar actividad</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {draft.id ? 'Guardar cambios' : 'Publicar actividad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
