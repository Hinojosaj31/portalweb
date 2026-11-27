import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import { usePortal } from '../../context/usePortal';

export function Hero({ onSelectCourse }) {
  const { siteConfig, courses, activities, enrollmentCountsByCourse } = usePortal();

  const publishedCourses = courses.filter((c) => c.status === 'Publicado');
  const publishedActivities = activities.filter((a) => a.status === 'Publicada');

  const totalAvailableSeats = publishedCourses.reduce((acc, course) => {
    const counts = enrollmentCountsByCourse[course.id] || { approved: 0 };
    return acc + Math.max(0, course.capacity - counts.approved);
  }, 0);

  const featuredCourses = publishedCourses.filter((c) => c.featured).slice(0, 3);
  const highlightList =
    featuredCourses.length > 0 ? featuredCourses : publishedCourses.slice(0, 3);

  return (
    <section id="inicio" className="hero-section">
      <div className="container hero-grid">
        <div>
          <span className="hero-pill">
            <Sparkles size={15} />
            Turnos Mañana · Tarde · Noche
          </span>
          <h1 className="hero-title">{siteConfig.heroTitle}</h1>
          <p className="hero-desc">{siteConfig.heroDescription}</p>

          <div className="hero-actions">
            <a href="#cursos" className="btn btn-amber btn-lg">
              Ver cursos disponibles
              <ArrowRight size={18} />
            </a>
            <a href="#actividades" className="btn hero-btn-secondary btn-lg">
              <Calendar size={18} />
              Actividades del CETPRO
            </a>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat__value">{publishedCourses.length}</span>
              <span className="hero-stat__label">Cursos publicados</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat__value">{publishedActivities.length}</span>
              <span className="hero-stat__label">Actividades activas</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat__value">{totalAvailableSeats}</span>
              <span className="hero-stat__label">Vacantes disponibles</span>
            </div>
          </div>
        </div>

        <aside className="hero-card" aria-label="Cursos destacados">
          <h2 className="hero-card__title">Próximos inicios destacados</h2>
          <p className="hero-card__sub">
            Selecciona un módulo técnico para revisar detalles o reservar tu vacante.
          </p>

          {highlightList.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 12px' }}>
              No hay cursos publicados en este momento. Publícalos desde el Panel CMS.
            </div>
          ) : (
            <div className="hero-highlight-list">
              {highlightList.map((course) => {
                const approved = enrollmentCountsByCourse[course.id]?.approved || 0;
                const seatsLeft = Math.max(0, course.capacity - approved);
                return (
                  <div key={course.id} className="hero-highlight-item">
                    <div>
                      <h4>{course.title}</h4>
                      <span>
                        Turno {course.shift} · {course.durationHours} hrs · {seatsLeft} vacantes
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectCourse(course)}
                    >
                      Inscribirme
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
