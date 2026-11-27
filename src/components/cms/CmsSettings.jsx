import { Download, RotateCcw, Save, Upload } from 'lucide-react';
import { useState } from 'react';
import { usePortal } from '../../context/usePortal';

export function CmsSettings() {
  const {
    siteConfig,
    courses,
    activities,
    enrollments,
    updateSiteConfig,
    importFullState,
    resetAllData,
    notify,
  } = usePortal();

  const [form, setForm] = useState({ ...siteConfig });

  const handleSave = (e) => {
    e.preventDefault();
    updateSiteConfig(form);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      siteConfig,
      courses,
      activities,
      enrollments,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-cetpro-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        importFullState(parsed);
        if (parsed.siteConfig) {
          setForm((prev) => ({ ...prev, ...parsed.siteConfig }));
        }
      } catch {
        notify('El archivo JSON seleccionado no tiene un formato válido.', 'info');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <form className="cms-panel" onSubmit={handleSave}>
        <div className="cms-panel__header">
          <div>
            <h3>Contenido Institucional y Portada</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Personaliza lo que se publica en la portada, el aviso superior y los datos de contacto.
            </p>
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            Guardar cambios
          </button>
        </div>

        <div style={{ padding: '22px' }}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Nombre del CETPRO</label>
              <input
                type="text"
                className="input"
                value={form.institutionName}
                onChange={(e) => setForm((p) => ({ ...p, institutionName: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Subtítulo institucional</label>
              <input
                type="text"
                className="input"
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label">Título principal (Hero)</label>
              <input
                type="text"
                className="input"
                value={form.heroTitle}
                onChange={(e) => setForm((p) => ({ ...p, heroTitle: e.target.value }))}
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label">Descripción de portada</label>
              <textarea
                rows={2}
                className="textarea"
                value={form.heroDescription}
                onChange={(e) => setForm((p) => ({ ...p, heroDescription: e.target.value }))}
              />
            </div>

            <div className="form-field form-field--full">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(form.announcementEnabled)}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, announcementEnabled: e.target.checked }))
                  }
                />
                <span className="form-label">Mostrar barra de aviso superior en la web</span>
              </label>
            </div>

            <div className="form-field form-field--full">
              <label className="form-label">Texto de aviso superior</label>
              <input
                type="text"
                className="input"
                value={form.announcementText}
                onChange={(e) => setForm((p) => ({ ...p, announcementText: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Dirección</label>
              <input
                type="text"
                className="input"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Teléfono / WhatsApp</label>
              <input
                type="text"
                className="input"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Correo de informes</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label">PIN de acceso al CMS</label>
              <input
                type="text"
                className="input"
                value={form.cmsPin}
                onChange={(e) => setForm((p) => ({ ...p, cmsPin: e.target.value }))}
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label">Horario de atención</label>
              <input
                type="text"
                className="input"
                value={form.officeHours}
                onChange={(e) => setForm((p) => ({ ...p, officeHours: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </form>

      <div className="cms-panel">
        <div className="cms-panel__header">
          <div>
            <h3>Respaldo de Datos (localStorage)</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Descarga o restaura toda tu información de cursos, actividades e inscripciones en JSON.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJson}>
              <Download size={15} />
              Descargar respaldo JSON
            </button>
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              Importar respaldo
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                style={{ display: 'none' }}
              />
            </label>
            <button type="button" className="btn btn-danger btn-sm" onClick={resetAllData}>
              <RotateCcw size={15} />
              Restaurar datos demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
