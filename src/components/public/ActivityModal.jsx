import { Calendar, Clock, MapPin, Users, X } from 'lucide-react';

export function ActivityModal({ activity, onClose }) {
  if (!activity) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={activity.title}>
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="section-eyebrow" style={{ marginBottom: '2px' }}>
              {activity.type}
            </span>
            <h3>{activity.title}</h3>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="meta-list" style={{ background: 'var(--slate-50)', padding: '14px', borderRadius: '12px' }}>
            <div className="meta-row">
              <Calendar size={16} />
              <span>
                <strong>Fecha:</strong> {activity.date}
              </span>
            </div>
            <div className="meta-row">
              <Clock size={16} />
              <span>
                <strong>Horario:</strong> {activity.time}
              </span>
            </div>
            <div className="meta-row">
              <MapPin size={16} />
              <span>
                <strong>Lugar:</strong> {activity.location}
              </span>
            </div>
            <div className="meta-row">
              <Users size={16} />
              <span>
                <strong>Dirigido a:</strong> {activity.audience}
              </span>
            </div>
          </div>

          <p style={{ fontWeight: 600, color: 'var(--slate-800)' }}>{activity.summary}</p>
          <p style={{ color: 'var(--slate-600)' }}>{activity.details || activity.summary}</p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
