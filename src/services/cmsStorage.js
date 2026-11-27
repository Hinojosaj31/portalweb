import {
  DEFAULT_SITE_CONFIG,
  INITIAL_ACTIVITIES,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
} from '../data/seedData';

const STORAGE_KEY = 'cetpro_portal_cms_v1';

export function getInitialPortalState() {
  return {
    siteConfig: { ...DEFAULT_SITE_CONFIG },
    courses: [...INITIAL_COURSES],
    activities: [...INITIAL_ACTIVITIES],
    enrollments: [...INITIAL_ENROLLMENTS],
  };
}

export function loadPortalState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getInitialPortalState();
    }
    const parsed = JSON.parse(raw);
    return {
      siteConfig: { ...DEFAULT_SITE_CONFIG, ...(parsed.siteConfig || {}) },
      courses: Array.isArray(parsed.courses) ? parsed.courses : [...INITIAL_COURSES],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [...INITIAL_ACTIVITIES],
      enrollments: Array.isArray(parsed.enrollments)
        ? parsed.enrollments
        : [...INITIAL_ENROLLMENTS],
    };
  } catch {
    return getInitialPortalState();
  }
}

export function savePortalState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota o modo privado sin romper la UI
  }
}

export function resetPortalStorage() {
  const initial = getInitialPortalState();
  savePortalState(initial);
  return initial;
}

export function createId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateEnrollmentCode(existingEnrollments) {
  const year = new Date().getFullYear();
  const nextNumber = existingEnrollments.length + 1;
  return `INS-${year}-${String(nextNumber).padStart(3, '0')}`;
}

export function exportEnrollmentsToCsv(enrollments) {
  const headers = [
    'Codigo',
    'Nombre Completo',
    'DNI',
    'Celular',
    'Correo',
    'Curso',
    'Turno',
    'Estado',
    'Fecha Registro',
    'Observaciones',
  ];

  const escapeCell = (value) => {
    const text = String(value ?? '').replace(/"/g, '""');
    return `"${text}"`;
  };

  const rows = enrollments.map((item) =>
    [
      item.code,
      item.fullName,
      item.dni,
      item.phone,
      item.email,
      item.courseTitle,
      item.shift,
      item.status,
      new Date(item.createdAt).toLocaleString('es-PE'),
      item.notes,
    ]
      .map(escapeCell)
      .join(','),
  );

  const csvContent = `\uFEFF${[headers.map(escapeCell).join(','), ...rows].join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `inscripciones-cetpro-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
