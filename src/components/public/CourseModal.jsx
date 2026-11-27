import { BookOpen, Calendar, CheckCircle2, Clock, UserCheck, X } from 'lucide-react';
import { usePortal } from '../../context/usePortal';

export function CourseModal({ course, onClose, onEnroll }) {
  const { enrollmentCountsByCourse } = usePortal();

  if (!course) return null;

  const counts = enrollmentCountsByCourse[course.id] || { approved: 0, pending: 0 };
  const seatsLeft = Math.max(0, course.capacity - counts.approved);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={course.title}>
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="section-eyebrow" style={{ marginBottom: '2px' }}>
              {course.code} · {course.category}
            </span>
            <h3>{course.title}</h3>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ color: 'var(--slate-700)' }}>{course.description}</p>

          <div className="meta-list" style={{ background: 'var(--slate-50)', padding: '14px', borderRadius: '12px' }}>
            <div className="meta-row">
              <Clock size={16} />
              <span>
                <strong>Horario:</strong> {course.schedule} (Turno {course.shift})
              </span>
            </div>
            <div className="meta-row">
              <BookOpen size={16} />
              <span>
                <strong>Duración y modalidad:</strong> {course.durationHours} horas · {course.modality}
              </span>
            </div>
            <div className="meta-row">
              <UserCheck size={16} />
              <span>
                <strong>Docente:</strong> {course.instructor}
              </span>
            </div>
            <div className="meta-row">
              <Calendar size={16} />
              <span>
                <strong>Fecha de inicio:</strong> {course.startDate} ·{' '}
                <strong>Vacantes disponibles:</strong> {seatsLeft} de {course.capacity}
              </span>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: '8px' }}>Módulos y contenidos</h4>
            <ul className="module-list">
              {(course.modules || []).map((mod, idx) => (
                <li key={idx}>{mod}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 style={{ marginBottom: '6px' }}>Requisitos de matrícula</h4>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>{course.requirements}</p>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cerrar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEnroll(course);
            }}
          >
            <CheckCircle2 size={17} />
            Inscribirme en este curso
          </button>
        </div>
      </div>
    </div>
  );
}
