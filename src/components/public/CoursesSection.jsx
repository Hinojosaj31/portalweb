import { BookOpen, Clock, Search, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePortal } from '../../context/usePortal';
import { SHIFTS } from '../../data/seedData';

export function CoursesSection({ onInspectCourse, onEnrollCourse }) {
  const { courses, enrollmentCountsByCourse } = usePortal();
  const [search, setSearch] = useState('');
  const [selectedShift, setSelectedShift] = useState('Todos');
  const [selectedCategory, setSelectedCategory] = useState('Todas');

  const publishedCourses = useMemo(
    () => courses.filter((course) => course.status === 'Publicado'),
    [courses],
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedCourses.map((c) => c.category)));
    return ['Todas', ...unique];
  }, [publishedCourses]);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return publishedCourses.filter((course) => {
      const matchesShift = selectedShift === 'Todos' || course.shift === selectedShift;
      const matchesCategory =
        selectedCategory === 'Todas' || course.category === selectedCategory;
      const matchesQuery =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        course.instructor.toLowerCase().includes(query);
      return matchesShift && matchesCategory && matchesQuery;
    });
  }, [publishedCourses, search, selectedShift, selectedCategory]);

  return (
    <section id="cursos" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Oferta formativa</span>
            <h2 className="section-title">Cursos y Módulos CETPRO</h2>
            <p className="section-subtitle">
              Solo se muestran los cursos habilitados como <strong>Publicados</strong> desde el
              CMS. Filtra por especialidad o turno de estudio.
            </p>
          </div>
        </div>

        <div className="filters-bar">
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              type="search"
              className="input"
              placeholder="Buscar curso, especialidad o docente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills" aria-label="Filtrar por turno">
            {['Todos', ...SHIFTS].map((shift) => (
              <button
                key={shift}
                type="button"
                className={`pill-btn ${selectedShift === shift ? 'is-active' : ''}`}
                onClick={() => setSelectedShift(shift)}
              >
                {shift === 'Todos' ? 'Todos los turnos' : `Turno ${shift}`}
              </button>
            ))}
          </div>

          <div style={{ minWidth: '210px' }}>
            <select
              className="select"
              aria-label="Filtrar por especialidad"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Todas' ? 'Todas las especialidades' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="cms-panel empty-state">
            No se encontraron cursos publicados con esos filtros.
          </div>
        ) : (
          <div className="cards-grid">
            {filteredCourses.map((course) => {
              const counts = enrollmentCountsByCourse[course.id] || { approved: 0, pending: 0 };
              const seatsLeft = Math.max(0, course.capacity - counts.approved);
              const occupancyPct = Math.min(
                100,
                Math.round((counts.approved / Math.max(1, course.capacity)) * 100),
              );
              const bannerStyle = course.imageUrl
                ? {
                    backgroundImage: `linear-gradient(135deg, rgba(10, 25, 47, 0.82), rgba(15, 41, 66, 0.72)), url(${course.imageUrl})`,
                  }
                : {
                    background: `linear-gradient(135deg, ${course.accentColor || '#1d4ed8'}, #0f2942)`,
                  };

              return (
                <article key={course.id} className="course-card">
                  <div className="course-card__banner" style={bannerStyle}>
                    <div className="course-card__banner-top">
                      <span className="course-card__code">{course.code}</span>
                      <span className="badge badge--shift">Turno {course.shift}</span>
                    </div>
                    <span className="course-card__category">{course.category}</span>
                  </div>

                  <div className="course-card__body">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <h3 className="course-card__title">{course.title}</h3>
                      {course.featured && <span className="badge badge--featured">Destacado</span>}
                    </div>

                    <p className="course-card__desc">{course.description}</p>

                    <div className="meta-list">
                      <div className="meta-row">
                        <Clock size={15} />
                        <span>
                          {course.schedule} ({course.durationHours} h)
                        </span>
                      </div>
                      <div className="meta-row">
                        <UserCheck size={15} />
                        <span>
                          {course.instructor} · {course.modality}
                        </span>
                      </div>
                      <div className="meta-row">
                        <BookOpen size={15} />
                        <span>Inicio: {course.startDate}</span>
                      </div>
                    </div>

                    <div className="capacity-box">
                      <div className="capacity-box__top">
                        <span>
                          {seatsLeft > 0
                            ? `${seatsLeft} vacantes libres`
                            : 'Cupos completos (lista de espera)'}
                        </span>
                        <span>
                          {counts.approved}/{course.capacity}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${seatsLeft === 0 ? 'is-full' : ''}`}
                          style={{ width: `${occupancyPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="card-footer-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => onInspectCourse(course)}
                      >
                        Ver detalles
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onEnrollCourse(course)}
                      >
                        Inscribirme
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
