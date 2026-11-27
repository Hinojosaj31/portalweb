import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { usePortal } from '../../context/usePortal';

export function CmsAuthGate({ onUnlock, onBack }) {
  const { siteConfig } = usePortal();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const expectedPin = siteConfig.cmsPin || '2026';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === expectedPin) {
      setError('');
      onUnlock();
      return;
    }
    setError('PIN incorrecto. Verifica el código configurado o usa el acceso demo.');
  };

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '12px',
            color: 'var(--brand)',
          }}
        >
          <ShieldCheck size={28} />
          <span className="section-eyebrow" style={{ marginBottom: 0 }}>
            Administración CMS
          </span>
        </div>

        <h2 style={{ fontSize: '1.5rem', marginBottom: '6px' }}>{siteConfig.institutionName}</h2>
        <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem', marginBottom: '20px' }}>
          Controla los cursos publicados, actividades del CETPRO e inscripciones en línea.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="cms-pin">
              PIN de acceso administrativo
            </label>
            <input
              id="cms-pin"
              type="password"
              className="input"
              placeholder={`PIN actual demo: ${expectedPin}`}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              autoFocus
            />
            {error && <span className="form-error">{error}</span>}
          </div>

          <button type="submit" className="btn btn-primary">
            <KeyRound size={17} />
            Ingresar al CMS
          </button>

          <button type="button" className="btn btn-amber" onClick={onUnlock}>
            Entrar directo (Acceso Demo)
          </button>

          <button type="button" className="btn btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} />
            Volver al portal público
          </button>
        </form>
      </div>
    </div>
  );
}
