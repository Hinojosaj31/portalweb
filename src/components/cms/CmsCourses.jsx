import { Edit3, Eye, EyeOff, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePortal } from '../../context/usePortal';
import { COURSE_CATEGORIES, SHIFTS } from '../../data/seedData';
import { StatusBadge } from '../common/StatusBadge';

const EMPTY_COURSE = {
  code: '',
  title: '',
  category: COURSE_CATEGORIES[0],
  shift: 'Tarde',
  schedule: '',
  durationHours: 200,
  modality: 'Presencial',
  instructor: '',
  capacity: 20,
  startDate: new Date().toISOString().slice(0, 10),
  status: 'Publicado',
  featured: false,
  accentColor: '#1d4ed8',
  imageUrl: '',
  description: '',
  requirements: 'Copia de DNI vigente.',
  modulesText: '',
};

export function CmsCourses() {
  const {
    courses,
    enrollmentCountsByCourse,
    saveCourse,
    toggleCourseStatus,
    toggleCourseFeatured,
    deleteCourse,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_COURSE);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchStatus = statusFilter === 'Todos' || course.status === statusFilter;
      const matchQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [courses, search, statusFilter]);

  const openCreateModal = () => {
    setDraft({
      ...EMPTY_COURSE,
      code: `MOD-${String(courses.length + 1).padStart(3, '0')}`,
    });
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setDraft({
      ...course,
      modulesText: (course.modules || []).join('\n'),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;

    const modules = draft.modulesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    saveCourse({
      ...draft,
      capacity: Number(draft.capacity) || 20,
      durationHours: Number(draft.durationHours) || 120,
      modules,
    });
    setModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="cms-panel">
        <div className="cms-panel__header">
          <div>
            <h3>Control de Cursos CETPRO</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Publica, pasa a borrador o edita los módulos técnicos visibles para los postulantes.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} />
            Nuevo Curso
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
              placeholder="Buscar por nombre, código o área..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['Todos', 'Publicado', 'Borrador', 'Archivado'].map((status) => (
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
          <div className="empty-state">No hay cursos que coincidan con el filtro.</div>
        ) : (
          <div className="table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Curso</th>
                  <th>Turno / Horario</th>
                  <th>Vacantes</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course) => {
                  const counts = enrollmentCountsByCourse[course.id] || {
                    approved: 0,
                    pending: 0,
                  };
                  const isPublished = course.status === 'Publicado';

                  return (
                    <tr key={course.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--slate-950)' }}>
                          {course.title}
                        </div>
                        <small style={{ color: 'var(--slate-500)' }}>
                          {course.code} · {course.category} · {course.instructor}
                        </small>
                      </td>
                      <td>
                        <div>Turno {course.shift}</div>
                        <small style={{ color: 'var(--slate-500)' }}>{course.schedule}</small>
                      </td>
                      <td>
                        <div>
                          <strong>{counts.approved}</strong> / {course.capacity} aprobados
                        </div>
                        <small style={{ color: 'var(--slate-500)' }}>
                          {counts.pending} pendientes
                        </small>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <StatusBadge status={course.status} />
                          {course.featured && <span className="badge badge--featured">Destacado</span>}
                        </div>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className={`btn btn-sm ${isPublished ? 'btn-outline' : 'btn-success'}`}
                            onClick={() =>
                              toggleCourseStatus(
                                course.id,
                                isPublished ? 'Borrador' : 'Publicado',
                              )
                            }
                            title={
                              isPublished
                                ? 'Ocultar del portal público (Borrador)'
                                : 'Publicar en el portal'
                            }
                          >
                            {isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                            {isPublished ? 'Ocultar' : 'Publicar'}
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => toggleCourseFeatured(course.id)}
                            title="Marcar o quitar destacado en portada"
                          >
                            <Star
                              size={14}
                              fill={course.featured ? '#f59e0b' : 'none'}
                              color={course.featured ? '#d97706' : 'currentColor'}
                            />
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditModal(course)}
                            title="Editar curso"
                          >
                            <Edit3 size={14} />
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteCourse(course.id)}
                            title="Eliminar curso"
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
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Editor de curso">
          <div className="modal-card modal-card--wide">
            <div className="modal-header">
              <h3>{draft.id ? 'Editar Curso CETPRO' : 'Crear Nuevo Curso CETPRO'}</h3>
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
                  <div className="form-field">
                    <label className="form-label">Código modular *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      value={draft.code}
                      onChange={(e) => setDraft((p) => ({ ...p, code: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Estado de publicación *</label>
                    <select
                      className="select"
                      value={draft.status}
                      onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                    >
                      <option value="Publicado">Publicado (visible en la web)</option>
                      <option value="Borrador">Borrador (oculto)</option>
                      <option value="Archivado">Archivado</option>
                    </select>
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Nombre del curso o módulo *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      value={draft.title}
                      onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Especialidad / Familia productiva</label>
                    <select
                      className="select"
                      value={draft.category}
                      onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                    >
                      {COURSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Turno</label>
                    <select
                      className="select"
                      value={draft.shift}
                      onChange={(e) => setDraft((p) => ({ ...p, shift: e.target.value }))}
                    >
                      {SHIFTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Horario</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Lun, Mié y Vie · 2:00 p.m. - 5:30 p.m."
                      value={draft.schedule}
                      onChange={(e) => setDraft((p) => ({ ...p, schedule: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Docente responsable</label>
                    <input
                      type="text"
                      className="input"
                      value={draft.instructor}
                      onChange={(e) => setDraft((p) => ({ ...p, instructor: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Duración (horas)</label>
                    <input
                      type="number"
                      min="10"
                      className="input"
                      value={draft.durationHours}
                      onChange={(e) => setDraft((p) => ({ ...p, durationHours: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Vacantes máximas</label>
                    <input
                      type="number"
                      min="1"
                      className="input"
                      value={draft.capacity}
                      onChange={(e) => setDraft((p) => ({ ...p, capacity: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Modalidad</label>
                    <select
                      className="select"
                      value={draft.modality}
                      onChange={(e) => setDraft((p) => ({ ...p, modality: e.target.value }))}
                    >
                      <option value="Presencial">Presencial</option>
                      <option value="Semipresencial">Semipresencial</option>
                      <option value="Virtual">Virtual</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Fecha de inicio</label>
                    <input
                      type="date"
                      className="input"
                      value={draft.startDate}
                      onChange={(e) => setDraft((p) => ({ ...p, startDate: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Color de portada</label>
                    <input
                      type="color"
                      className="input"
                      style={{ height: '42px', padding: '4px' }}
                      value={draft.accentColor}
                      onChange={(e) => setDraft((p) => ({ ...p, accentColor: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">URL de imagen (opcional)</label>
                    <input
                      type="url"
                      className="input"
                      placeholder="https://..."
                      value={draft.imageUrl}
                      onChange={(e) => setDraft((p) => ({ ...p, imageUrl: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Descripción del curso</label>
                    <textarea
                      rows={3}
                      className="textarea"
                      value={draft.description}
                      onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Módulos / Temario (uno por línea)</label>
                    <textarea
                      rows={3}
                      className="textarea"
                      placeholder={'Módulo 1: Fundamentos\nMódulo 2: Práctica guiada'}
                      value={draft.modulesText}
                      onChange={(e) => setDraft((p) => ({ ...p, modulesText: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Requisitos</label>
                    <input
                      type="text"
                      className="input"
                      value={draft.requirements}
                      onChange={(e) => setDraft((p) => ({ ...p, requirements: e.target.value }))}
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(draft.featured)}
                        onChange={(e) => setDraft((p) => ({ ...p, featured: e.target.checked }))}
                      />
                      <span className="form-label">Destacar en la portada principal</span>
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
                  {draft.id ? 'Guardar cambios' : 'Crear curso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
