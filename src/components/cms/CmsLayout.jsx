import {
  BookOpen,
  Calendar,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
} from 'lucide-react';
import { useState } from 'react';
import { usePortal } from '../../context/usePortal';
import { CmsActivities } from './CmsActivities';
import { CmsCourses } from './CmsCourses';
import { CmsDashboard } from './CmsDashboard';
import { CmsEnrollments } from './CmsEnrollments';
import { CmsSettings } from './CmsSettings';

const TAB_TITLES = {
  dashboard: 'Resumen General del Portal',
  courses: 'Publicación de Cursos CETPRO',
  activities: 'Publicación de Actividades',
  enrollments: 'Control de Inscripciones',
  settings: 'Configuración del Portal',
};

export function CmsLayout({ onExitToPortal, onLock }) {
  const { siteConfig, courses, activities, enrollments } = usePortal();
  const [activeTab, setActiveTab] = useState('dashboard');

  const pendingCount = enrollments.filter((e) => e.status === 'Pendiente').length;

  const navItems = [
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'courses', label: 'Cursos', icon: BookOpen, count: courses.length },
    { id: 'activities', label: 'Actividades', icon: Calendar, count: activities.length },
    {
      id: 'enrollments',
      label: 'Inscripciones',
      icon: ClipboardList,
      count: pendingCount || enrollments.length,
    },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="cms-shell">
      <aside className="cms-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingInline: '6px' }}>
          <span className="brand-mark__badge" style={{ width: '38px', height: '38px' }}>
            <GraduationCap size={20} />
          </span>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem' }}>CMS CETPRO</strong>
            <small style={{ color: '#94a3b8', fontSize: '0.74rem' }}>
              {siteConfig.institutionName}
            </small>
          </div>
        </div>

        <nav className="cms-nav" aria-label="Menú CMS">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`cms-nav-btn ${activeTab === item.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <span className="cms-nav-btn__left">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && <span className="cms-count-pill">{item.count}</span>}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-amber"
            style={{ width: '100%' }}
            onClick={onExitToPortal}
          >
            <ExternalLink size={16} />
            Ver Portal Público
          </button>
          <button
            type="button"
            className="cms-nav-btn"
            style={{ color: '#fca5a5' }}
            onClick={onLock}
          >
            <span className="cms-nav-btn__left">
              <LogOut size={16} />
              <span>Cerrar sesión CMS</span>
            </span>
          </button>
        </div>
      </aside>

      <div className="cms-main">
        <header className="cms-topbar">
          <div>
            <span className="section-eyebrow" style={{ marginBottom: '2px' }}>
              Panel de control
            </span>
            <h2 style={{ fontSize: '1.35rem' }}>{TAB_TITLES[activeTab]}</h2>
          </div>

          <button type="button" className="btn btn-outline btn-sm" onClick={onExitToPortal}>
            <ExternalLink size={15} />
            Ir al sitio público
          </button>
        </header>

        <main className="cms-content">
          {activeTab === 'dashboard' && <CmsDashboard onNavigate={setActiveTab} />}
          {activeTab === 'courses' && <CmsCourses />}
          {activeTab === 'activities' && <CmsActivities />}
          {activeTab === 'enrollments' && <CmsEnrollments />}
          {activeTab === 'settings' && <CmsSettings />}
        </main>
      </div>
    </div>
  );
}
