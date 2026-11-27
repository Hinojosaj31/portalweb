import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePortal } from '../../context/usePortal';

export function ActivitiesSection({ onInspectActivity }) {
  const { activities } = usePortal();
  const [selectedType, setSelectedType] = useState('Todas');

  const publishedActivities = useMemo(
    () =>
      activities
        .filter((a) => a.status === 'Publicada')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [activities],
  );

  const types = useMemo(() => {
    const unique = Array.from(new Set(publishedActivities.map((a) => a.type)));
    return ['Todas', ...unique];
  }, [publishedActivities]);

  const filtered = useMemo(() => {
    if (selectedType === 'Todas') return publishedActivities;
    return publishedActivities.filter((a) => a.type === selectedType);
  }, [publishedActivities, selectedType]);

  return (
    <section id="actividades" className="section section--alt">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Vida institucional</span>
            <h2 className="section-title">Actividades y Eventos del CETPRO</h2>
            <p className="section-subtitle">
              Ferias productivas, talleres abiertos a la comunidad, campañas solidarias y
              comunicados publicados desde el administrador.
            </p>
          </div>

          <div className="filter-pills">
            {types.map((type) => (
              <button
                key={type}
                type="button"
                className={`pill-btn ${selectedType === type ? 'is-active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="cms-panel empty-state">
            No hay actividades publicadas en esta categoría.
          </div>
        ) : (
          <div className="cards-grid cards-grid--two">
            {filtered.map((activity) => (
              <article key={activity.id} className="activity-card">
                <div className="activity-card__top">
                  <span className="activity-date-chip">
                    <Calendar size={14} />
                    {activity.date}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {activity.featured && <span className="badge badge--featured">Destacada</span>}
                    <span className="badge badge--waitlist">{activity.type}</span>
                  </div>
                </div>

                <div className="activity-card__body">
                  <h3 className="activity-card__title">{activity.title}</h3>
                  <p className="activity-card__desc">{activity.summary}</p>

                  <div className="meta-list">
                    <div className="meta-row">
                      <Clock size={15} />
                      <span>{activity.time}</span>
                    </div>
                    <div className="meta-row">
                      <MapPin size={15} />
                      <span>{activity.location}</span>
                    </div>
                    <div className="meta-row">
                      <Users size={15} />
                      <span>{activity.audience}</span>
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onInspectActivity(activity)}
                    >
                      Leer comunicado completo
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
