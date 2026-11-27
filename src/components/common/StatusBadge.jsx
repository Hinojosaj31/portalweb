const STATUS_CLASS_MAP = {
  Publicado: 'badge--published',
  Publicada: 'badge--published',
  Borrador: 'badge--draft',
  Archivado: 'badge--archived',
  Pendiente: 'badge--pending',
  Aprobada: 'badge--approved',
  'En espera': 'badge--waitlist',
  Rechazada: 'badge--rejected',
};

export function StatusBadge({ status }) {
  const variantClass = STATUS_CLASS_MAP[status] || 'badge--archived';
  return <span className={`badge ${variantClass}`}>{status}</span>;
}
