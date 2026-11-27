import {
  Check,
  Clock,
  Download,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePortal } from '../../context/usePortal';
import { SHIFTS } from '../../data/seedData';
import { exportEnrollmentsToCsv } from '../../services/cmsStorage';
import { StatusBadge } from '../common/StatusBadge';

export function CmsEnrollments() {
  const {
    courses,
    enrollments,
    addEnrollment,
    updateEnrollmentStatus,
    deleteEnrollment,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [courseFilter, setCourseFilter] = useState('Todos');
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const [manualForm, setManualForm] = useState({
    fullName: '',
    dni: '',
    phone: '',
    email: '',
    courseId: courses[0]?.id || '',
    shift: courses[0]?.shift || 'Tarde',
    status: 'Aprobada',
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrollments.filter((item) => {
      const matchStatus = statusFilter === 'Todos' || item.status === statusFilter;
      const matchCourse = courseFilter === 'Todos' || item.courseId === courseFilter;
      const matchQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.dni.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q);
      return matchStatus && matchCourse && matchQuery;
    });
  }, [enrollments, search, statusFilter, courseFilter]);

  const counts = useMemo(
    () => ({
      total: enrollments.length,
      pending: enrollments.filter((e) => e.status === 'Pendiente').length,
      approved: enrollments.filter((e) => e.status === 'Aprobada').length,
      waitlist: enrollments.filter((e) => e.status === 'En espera').length,
    }),
    [enrollments],
  );

  const handleCreateManual = (e) => {
    e.preventDefault();
    if (!manualForm.fullName.trim() || !manualForm.dni.trim()) return;
    addEnrollment(manualForm);
    setManualModalOpen(false);
    setManualForm({
      fullName: '',
      dni: '',
      phone: '',
      email: '',
      courseId: courses[0]?.id || '',
      shift: courses[0]?.shift || 'Tarde',
      status: 'Aprobada',
      notes: '',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Total Postulantes</span>
          </div>
          <div className="kpi-card__value">{counts.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Pendientes</span>
          </div>
          <div className="kpi-card__value" style={{ color: '#d97706' }}>
            {counts.pending}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Aprobadas</span>
          </div>
          <div className="kpi-card__value" style={{ color: '#059669' }}>
            {counts.approved}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>En lista de espera</span>
          </div>
          <div className="kpi-card__value" style={{ color: '#1d4ed8' }}>
            {counts.waitlist}
          </div>
        </div>
      </div>

      <div className="cms-panel">
        <div className="cms-panel__header">
          <div>
            <h3>Control de Inscripciones CMS</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Aprueba matrículas, gestiona lista de espera, registra inscripciones presenciales o
              exporta el padrón a Excel (CSV).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => exportEnrollmentsToCsv(filtered)}
            >
              <Download size={15} />
              Exportar CSV ({filtered.length})
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setManualModalOpen(true)}
            >
              <Plus size={15} />
              Registro manual
            </button>
          </div>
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
          <div className="search-input-wrap" style={{ maxWidth: '290px' }}>
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Buscar DNI, código o nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ maxWidth: '240px' }}
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            aria-label="Filtrar por curso"
          >
            <option value="Todos">Todos los cursos</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <div className="filter-pills">
            {['Todos', 'Pendiente', 'Aprobada', 'En espera', 'Rechazada'].map((status) => (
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
          <div className="empty-state">No hay inscripciones que coincidan con los filtros.</div>
        ) : (
          <div className="table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Código / Fecha</th>
                  <th>Postulante</th>
                  <th>Curso y Turno</th>
                  <th>Contacto</th>
                  <th>Estado</th>
                  <th>Control</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.code}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                        {new Date(item.createdAt).toLocaleDateString('es-PE')}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(item)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          fontWeight: 700,
                          color: 'var(--brand)',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        {item.fullName}
                      </button>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                        DNI: {item.dni}
                      </div>
                    </td>
                    <td>
                      <div>{item.courseTitle}</div>
                      <small style={{ color: 'var(--slate-500)' }}>Turno {item.shift}</small>
                    </td>
                    <td>
                      <div>{item.phone}</div>
                      <small style={{ color: 'var(--slate-500)' }}>{item.email || '—'}</small>
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => updateEnrollmentStatus(item.id, 'Aprobada')}
                          title="Aprobar matrícula"
                          disabled={item.status === 'Aprobada'}
                        >
                          <Check size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => updateEnrollmentStatus(item.id, 'En espera')}
                          title="Pasar a lista de espera"
                          disabled={item.status === 'En espera'}
                        >
                          <Clock size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => updateEnrollmentStatus(item.id, 'Rechazada')}
                          title="Rechazar"
                          disabled={item.status === 'Rechazada'}
                        >
                          <X size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => deleteEnrollment(item.id)}
                          title="Eliminar registro"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {manualModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Registro manual">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Registrar Inscripción Presencial</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setManualModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateManual}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field form-field--full">
                    <label className="form-label">Nombres y Apellidos *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      value={manualForm.fullName}
                      onChange={(e) => setManualForm((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">DNI *</label>
                    <input
                      type="text"
                      maxLength={8}
                      className="input"
                      required
                      value={manualForm.dni}
                      onChange={(e) => setManualForm((p) => ({ ...p, dni: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Celular *</label>
                    <input
                      type="tel"
                      className="input"
                      required
                      value={manualForm.phone}
                      onChange={(e) => setManualForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Curso</label>
                    <select
                      className="select"
                      value={manualForm.courseId}
                      onChange={(e) => {
                        const course = courses.find((c) => c.id === e.target.value);
                        setManualForm((p) => ({
                          ...p,
                          courseId: e.target.value,
                          shift: course ? course.shift : p.shift,
                        }));
                      }}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Turno</label>
                    <select
                      className="select"
                      value={manualForm.shift}
                      onChange={(e) => setManualForm((p) => ({ ...p, shift: e.target.value }))}
                    >
                      {SHIFTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Estado inicial</label>
                    <select
                      className="select"
                      value={manualForm.status}
                      onChange={(e) => setManualForm((p) => ({ ...p, status: e.target.value }))}
                    >
                      <option value="Aprobada">Aprobada</option>
                      <option value="Pendiente">Pendiente</option>
                      <option value="En espera">En espera</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Correo (opcional)</label>
                    <input
                      type="email"
                      className="input"
                      value={manualForm.email}
                      onChange={(e) => setManualForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                  <div className="form-field form-field--full">
                    <label className="form-label">Observaciones de secretaría</label>
                    <textarea
                      rows={2}
                      className="textarea"
                      value={manualForm.notes}
                      onChange={(e) => setManualForm((p) => ({ ...p, notes: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setManualModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar inscripción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRecord && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Ficha de postulante">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <span className="section-eyebrow" style={{ marginBottom: '2px' }}>
                  {selectedRecord.code}
                </span>
                <h3>{selectedRecord.fullName}</h3>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedRecord(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>
                  <strong>DNI:</strong> {selectedRecord.dni} · <strong>Celular:</strong>{' '}
                  {selectedRecord.phone}
                </span>
                <StatusBadge status={selectedRecord.status} />
              </div>
              <p>
                <strong>Curso:</strong> {selectedRecord.courseTitle} (Turno {selectedRecord.shift})
              </p>
              <p>
                <strong>Correo:</strong> {selectedRecord.email || 'No registrado'}
              </p>
              <div className="form-field">
                <label className="form-label">Notas / Observaciones</label>
                <textarea
                  rows={3}
                  className="textarea"
                  value={selectedRecord.notes}
                  onChange={(e) =>
                    setSelectedRecord((prev) => ({ ...prev, notes: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedRecord(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  updateEnrollmentStatus(
                    selectedRecord.id,
                    selectedRecord.status,
                    selectedRecord.notes,
                  );
                  setSelectedRecord(null);
                }}
              >
                Guardar nota
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
