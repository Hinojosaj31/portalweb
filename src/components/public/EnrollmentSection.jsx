import { CheckCircle2, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePortal } from '../../context/usePortal';
import { SHIFTS } from '../../data/seedData';

export function EnrollmentSection({ preselectedCourse }) {
  const { courses, addEnrollment } = usePortal();

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.status === 'Publicado'),
    [courses],
  );

  const [form, setForm] = useState(() => ({
    fullName: '',
    dni: '',
    phone: '',
    email: '',
    courseId: preselectedCourse?.id || publishedCourses[0]?.id || '',
    shift: preselectedCourse?.shift || publishedCourses[0]?.shift || 'Tarde',
    notes: '',
  }));
  const [errors, setErrors] = useState({});
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const selectedCourseId = publishedCourses.some((c) => c.id === form.courseId)
    ? form.courseId
    : publishedCourses[0]?.id || '';

  const handleCourseChange = (courseId) => {
    const selected = publishedCourses.find((c) => c.id === courseId);
    setForm((prev) => ({
      ...prev,
      courseId,
      shift: selected ? selected.shift : prev.shift,
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (form.fullName.trim().length < 5) {
      nextErrors.fullName = 'Ingresa tus nombres y apellidos completos.';
    }
    if (!/^\d{8}$/.test(form.dni.trim())) {
      nextErrors.dni = 'El DNI debe tener exactamente 8 dígitos numéricos.';
    }
    if (!/^\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Ingresa un celular válido de 9 dígitos.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'El formato del correo electrónico no es válido.';
    }
    if (!selectedCourseId) {
      nextErrors.courseId = 'Selecciona un curso publicado.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const record = addEnrollment({
      ...form,
      courseId: selectedCourseId,
      status: 'Pendiente',
    });
    setSubmittedRecord(record);
    setForm((prev) => ({
      ...prev,
      fullName: '',
      dni: '',
      phone: '',
      email: '',
      notes: '',
    }));
  };

  return (
    <section id="inscripcion" className="section">
      <div className="container enrollment-wrap">
        <div className="enrollment-info">
          <span className="hero-pill" style={{ marginBottom: '14px' }}>
            Matrícula Virtual CETPRO
          </span>
          <h3>Reserva tu vacante en línea</h3>
          <p>
            Tu solicitud ingresa directamente al panel de control de secretaría (CMS), donde será
            revisada y aprobada según disponibilidad de vacantes.
          </p>

          <div className="steps-list">
            <div className="step-item">
              <span className="step-num">1</span>
              <div>
                <strong>Elige tu módulo y turno</strong>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
                  Disponibilidad en turnos Mañana, Tarde y Noche.
                </div>
              </div>
            </div>
            <div className="step-item">
              <span className="step-num">2</span>
              <div>
                <strong>Registra tus datos personales</strong>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
                  Generaremos un código de constancia al instante.
                </div>
              </div>
            </div>
            <div className="step-item">
              <span className="step-num">3</span>
              <div>
                <strong>Confirmación de matrícula</strong>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
                  Secretaría aprueba tu ficha en el sistema y te contacta por WhatsApp.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="form-card">
          {submittedRecord ? (
            <div className="confirmation-box">
              <CheckCircle2 size={54} color="#059669" style={{ marginInline: 'auto' }} />
              <h3 style={{ marginTop: '12px', fontSize: '1.45rem' }}>
                ¡Inscripción registrada correctamente!
              </h3>
              <p style={{ color: 'var(--slate-600)', marginTop: '8px' }}>
                Guarda tu código de seguimiento para validar tu matrícula en secretaría o revisar su
                estado desde el CMS:
              </p>
              <div className="confirmation-code">{submittedRecord.code}</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginBottom: '20px' }}>
                <strong>Postulante:</strong> {submittedRecord.fullName} ·{' '}
                <strong>Curso:</strong> {submittedRecord.courseTitle} ({submittedRecord.shift})
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSubmittedRecord(null)}
              >
                Registrar otra inscripción
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h3 style={{ marginBottom: '6px' }}>Formulario de Inscripción</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--slate-500)', marginBottom: '20px' }}>
                Completa los campos obligatorios (*) para enviar tu solicitud.
              </p>

              <div className="form-grid">
                <div className="form-field form-field--full">
                  <label className="form-label" htmlFor="ins-fullname">
                    Nombres y Apellidos *
                  </label>
                  <input
                    id="ins-fullname"
                    type="text"
                    className="input"
                    placeholder="Ej. Ana Lucía Torres Vega"
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  />
                  {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-dni">
                    Número de DNI *
                  </label>
                  <input
                    id="ins-dni"
                    type="text"
                    maxLength={8}
                    className="input"
                    placeholder="8 dígitos"
                    value={form.dni}
                    onChange={(e) => setForm((p) => ({ ...p, dni: e.target.value }))}
                  />
                  {errors.dni && <span className="form-error">{errors.dni}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-phone">
                    Celular / WhatsApp *
                  </label>
                  <input
                    id="ins-phone"
                    type="tel"
                    maxLength={9}
                    className="input"
                    placeholder="987654321"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                  {errors.phone && <span className="form-error">{errors.phone}</span>}
                </div>

                <div className="form-field form-field--full">
                  <label className="form-label" htmlFor="ins-email">
                    Correo electrónico (opcional)
                  </label>
                  <input
                    id="ins-email"
                    type="email"
                    className="input"
                    placeholder="correo@ejemplo.com"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-course">
                    Curso CETPRO *
                  </label>
                  <select
                    id="ins-course"
                    className="select"
                    value={selectedCourseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                  >
                    {publishedCourses.length === 0 && (
                      <option value="">No hay cursos publicados</option>
                    )}
                    {publishedCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title} ({course.shift})
                      </option>
                    ))}
                  </select>
                  {errors.courseId && <span className="form-error">{errors.courseId}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-shift">
                    Turno preferido *
                  </label>
                  <select
                    id="ins-shift"
                    className="select"
                    value={form.shift}
                    onChange={(e) => setForm((p) => ({ ...p, shift: e.target.value }))}
                  >
                    {SHIFTS.map((shift) => (
                      <option key={shift} value={shift}>
                        Turno {shift}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field form-field--full">
                  <label className="form-label" htmlFor="ins-notes">
                    Consulta o comentario adicional
                  </label>
                  <textarea
                    id="ins-notes"
                    rows={3}
                    className="textarea"
                    placeholder="Indica si cuentas con experiencia previa o alguna consulta sobre el horario..."
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={publishedCourses.length === 0}
                >
                  <Send size={17} />
                  Enviar inscripción
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
