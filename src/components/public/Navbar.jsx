import { GraduationCap, Lock, Menu, Megaphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePortal } from '../../context/usePortal';

export function Navbar({ onOpenCms }) {
  const { siteConfig } = usePortal();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {siteConfig.announcementEnabled && siteConfig.announcementText && (
        <div className="announcement-bar">
          <div className="container announcement-bar__inner">
            <Megaphone size={16} />
            <span>{siteConfig.announcementText}</span>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="container site-header__inner">
          <a href="#inicio" className="brand-mark" onClick={closeMenu}>
            <span className="brand-mark__badge" aria-hidden="true">
              <GraduationCap size={22} />
            </span>
            <span>
              <span className="brand-mark__title">{siteConfig.institutionName}</span>
              <span className="brand-mark__sub">{siteConfig.subtitle}</span>
            </span>
          </a>

          <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Principal">
            <a href="#inicio" className="nav-link" onClick={closeMenu}>
              Inicio
            </a>
            <a href="#cursos" className="nav-link" onClick={closeMenu}>
              Cursos CETPRO
            </a>
            <a href="#actividades" className="nav-link" onClick={closeMenu}>
              Actividades
            </a>
            <a href="#inscripcion" className="nav-link" onClick={closeMenu}>
              Inscripciones
            </a>
          </nav>

          <div className="header-actions">
            <a href="#inscripcion" className="btn btn-primary btn-sm">
              Postular ahora
            </a>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onOpenCms}
              title="Abrir panel de control CMS e inscripciones"
            >
              <Lock size={15} />
              <span>Panel CMS</span>
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Abrir menú"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
