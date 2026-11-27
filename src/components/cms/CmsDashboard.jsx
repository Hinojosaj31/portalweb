import { BookOpen, Calendar, Check, ClipboardList, Clock, Eye, X } from 'lucide-react';
import { usePortal } from '../../context/usePortal';
import { StatusBadge } from '../common/StatusBadge';

export function CmsDashboard({ onNavigate }) {
  const { courses, activities, enrollments, updateEnrollmentStatus } = usePortal();

  const publishedCourses = courses.filter((c) => c.status === 'Publicado').length;
  const publishedActivities = activities.filter((a) => a.status === 'Publicada').length;
  const pendingEnrollments = enrollments.filter((e) => e.status === 'Pendiente');
  const approvedEnrollments = enrollments.filter((e) => e.status === 'Aprobada').length;

  const totalSeats = courses
    .filter((c) => c.status === 'Publicado')
    .reduce((sum, c) => sum + Number(c.capacity || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Cursos Publicados</span>
            <BookOpen size={18} color="#1d4ed8" />
          </div>
          <div className="kpi-card__value">
            {publishedCourses} / {courses.length}
          </div>
          <div className="kpi-card__note">Visibles actualmente en el portal</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Actividades Activas</span>
            <Calendar size={18} color="#d97706" />
          </div>
          <div className="kpi-card__value">
            {publishedActivities} / {activities.length}
          </div>
          <div className="kpi-card__note">Eventos y comunicados publicados</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Pendientes por Revisar</span>
            <Clock size={18} color="#d97706" />
          </div>
          <div className="kpi-card__value">{pendingEnrollments.length}</div>
          <div className="kpi-card__note">Solicitudes esperando aprobación</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Matrículas Aprobadas</span>
            <ClipboardList size={18} color="#059669" />
          </div>
          <div className="kpi-card__value">{approvedEnrollments}</div>
          <div className="kpi-card__note">De {totalSeats} vacantes ofertadas</div>
        </div>
      </div>

      <div className="cms-panel">
        <div className="cms-panel__header">
          <div>
            <h3>Inscripciones pendientes recientes</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Aprueba o gestiona rápidamente las últimas solicitudes recibidas desde la web.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('enrollments')}
          >
            Ver todas las inscripciones
          </button>
        </div>

        {pendingEnrollments.length === 0 ? (
          <div className="empty-state">
            No tienes inscripciones pendientes por revisar en este momento.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Postulante</th>
                  <th>Curso / Turno</th>
                  <th>Contacto</th>
                  <th>Estado</th>
                  <th>Acciones rápidas</th>
                </tr>
              </thead>
              <tbody>
                {pendingEnrollments.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.code}</strong>
                    </td>
                    <td>
                      <div>{item.fullName}</div>
                      <small style={{ color: 'var(--slate-500)' }}>DNI: {item.dni}</small>
                    </td>
                    <td>
                      <div>{item.courseTitle}</div>
                      <small style={{ color: 'var(--slate-500)' }}>Turno {item.shift}</small>
                    </td>
                    <td>{item.phone}</td>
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
                        >
                          <Check size={14} />
                          Aprobar
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => updateEnrollmentStatus(item.id, 'Rechazada')}
                          title="Rechazar"
                        >
                          <X size={14} />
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

      <div className="cms-panel">
        <div className="cms-panel__header">
          <div>
            <h3>Control rápido de publicaciones</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Accede directamente a los gestores para publicar, ocultar o editar contenido.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('courses')}
            >
              <Eye size={15} />
              Gestionar Cursos
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('activities')}
            >
              <Calendar size={15} />
              Gestionar Actividades
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
