import { Mail, MapPin, Phone } from 'lucide-react';
import { usePortal } from '../../context/usePortal';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ onOpenCms }) {
  const { siteConfig } = usePortal();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 className="footer-title">{siteConfig.institutionName}</h3>
            <p style={{ fontSize: '0.9rem', maxWidth: '380px' }}>{siteConfig.subtitle}</p>
          </div>

          <div>
            <h4 className="footer-title">Contacto e Informes</h4>
            <div className="meta-list" style={{ color: '#cbd5e1' }}>
              <div className="meta-row">
                <MapPin size={15} />
                <span>{siteConfig.address}</span>
              </div>
              <div className="meta-row">
                <Phone size={15} />
                <span>{siteConfig.phone}</span>
              </div>
              <div className="meta-row">
                <Mail size={15} />
                <span>{siteConfig.email}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Horario de Atención</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '14px' }}>{siteConfig.officeHours}</p>
            <button type="button" className="btn btn-amber btn-sm" onClick={onOpenCms}>
              Administrar portal (CMS)
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} {siteConfig.institutionName}. Portal Académico & CMS.
          </span>
          <span>Turnos Mañana, Tarde y Noche</span>
        </div>
      </div>
    </footer>
  );
}
