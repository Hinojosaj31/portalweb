import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createId,
  generateEnrollmentCode,
  loadPortalState,
  resetPortalStorage,
  savePortalState,
} from '../services/cmsStorage';
import { PortalStateContext } from './portalStateContext';

export function PortalProvider({ children }) {
  const [state, setState] = useState(() => loadPortalState());
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    savePortalState(state);
  }, [state]);

  const notify = useCallback((message, type = 'success') => {
    const id = createId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // --- Cursos CMS ---
  const saveCourse = useCallback(
    (courseData) => {
      const isEdit = Boolean(courseData.id);
      setState((prev) => {
        const nextCourses = isEdit
          ? prev.courses.map((c) => (c.id === courseData.id ? { ...c, ...courseData } : c))
          : [{ ...courseData, id: createId('cur') }, ...prev.courses];
        return { ...prev, courses: nextCourses };
      });
      notify(isEdit ? 'Curso actualizado correctamente.' : 'Nuevo curso creado en el CMS.');
    },
    [notify],
  );

  const toggleCourseStatus = useCallback(
    (courseId, nextStatus) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === courseId
            ? {
                ...c,
                status: nextStatus || (c.status === 'Publicado' ? 'Borrador' : 'Publicado'),
              }
            : c,
        ),
      }));
      notify('Estado de publicación del curso actualizado.');
    },
    [notify],
  );

  const toggleCourseFeatured = useCallback(
    (courseId) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === courseId ? { ...c, featured: !c.featured } : c,
        ),
      }));
      notify('Destacado de curso actualizado.');
    },
    [notify],
  );

  const deleteCourse = useCallback(
    (courseId) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== courseId),
      }));
      notify('Curso eliminado del catálogo.', 'info');
    },
    [notify],
  );

  // --- Actividades CMS ---
  const saveActivity = useCallback(
    (activityData) => {
      const isEdit = Boolean(activityData.id);
      setState((prev) => {
        const nextActivities = isEdit
          ? prev.activities.map((a) => (a.id === activityData.id ? { ...a, ...activityData } : a))
          : [{ ...activityData, id: createId('act') }, ...prev.activities];
        return { ...prev, activities: nextActivities };
      });
      notify(
        isEdit ? 'Actividad actualizada correctamente.' : 'Nueva actividad creada en el CMS.',
      );
    },
    [notify],
  );

  const toggleActivityStatus = useCallback(
    (activityId, nextStatus) => {
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === activityId
            ? {
                ...a,
                status: nextStatus || (a.status === 'Publicada' ? 'Borrador' : 'Publicada'),
              }
            : a,
        ),
      }));
      notify('Visibilidad de la actividad actualizada.');
    },
    [notify],
  );

  const toggleActivityFeatured = useCallback(
    (activityId) => {
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === activityId ? { ...a, featured: !a.featured } : a,
        ),
      }));
      notify('Actividad destacada actualizada.');
    },
    [notify],
  );

  const deleteActivity = useCallback(
    (activityId) => {
      setState((prev) => ({
        ...prev,
        activities: prev.activities.filter((a) => a.id !== activityId),
      }));
      notify('Actividad eliminada.', 'info');
    },
    [notify],
  );

  // --- Inscripciones CMS ---
  const addEnrollment = useCallback(
    (payload) => {
      const course = state.courses.find((c) => c.id === payload.courseId);
      const code = generateEnrollmentCode(state.enrollments);
      const createdRecord = {
        id: createId('ins'),
        code,
        fullName: payload.fullName.trim(),
        dni: payload.dni.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        courseId: payload.courseId,
        courseTitle: course ? course.title : payload.courseTitle || 'Curso CETPRO',
        shift: payload.shift || (course ? course.shift : 'Mañana'),
        notes: (payload.notes || '').trim(),
        status: payload.status || 'Pendiente',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        enrollments: [createdRecord, ...prev.enrollments],
      }));
      notify('Inscripción registrada con éxito.');
      return createdRecord;
    },
    [notify, state.courses, state.enrollments],
  );

  const updateEnrollmentStatus = useCallback(
    (enrollmentId, status, notes) => {
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.map((item) =>
          item.id === enrollmentId
            ? {
                ...item,
                status,
                notes: notes !== undefined ? notes : item.notes,
              }
            : item,
        ),
      }));
      notify(`Inscripción marcada como "${status}".`);
    },
    [notify],
  );

  const deleteEnrollment = useCallback(
    (enrollmentId) => {
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.filter((e) => e.id !== enrollmentId),
      }));
      notify('Registro de inscripción eliminado.', 'info');
    },
    [notify],
  );

  // --- Configuración del Portal CMS ---
  const updateSiteConfig = useCallback(
    (partialConfig) => {
      setState((prev) => ({
        ...prev,
        siteConfig: { ...prev.siteConfig, ...partialConfig },
      }));
      notify('Configuración institucional guardada.');
    },
    [notify],
  );

  const importFullState = useCallback(
    (importedData) => {
      setState((prev) => ({
        siteConfig: { ...prev.siteConfig, ...(importedData.siteConfig || {}) },
        courses: Array.isArray(importedData.courses) ? importedData.courses : prev.courses,
        activities: Array.isArray(importedData.activities)
          ? importedData.activities
          : prev.activities,
        enrollments: Array.isArray(importedData.enrollments)
          ? importedData.enrollments
          : prev.enrollments,
      }));
      notify('Respaldo importado correctamente.');
    },
    [notify],
  );

  const resetAllData = useCallback(() => {
    const fresh = resetPortalStorage();
    setState(fresh);
    notify('Datos iniciales del CETPRO restaurados.', 'info');
  }, [notify]);

  const enrollmentCountsByCourse = useMemo(() => {
    const map = {};
    for (const ins of state.enrollments) {
      if (!map[ins.courseId]) {
        map[ins.courseId] = { total: 0, approved: 0, pending: 0 };
      }
      if (ins.status !== 'Rechazada') {
        map[ins.courseId].total += 1;
      }
      if (ins.status === 'Aprobada') {
        map[ins.courseId].approved += 1;
      }
      if (ins.status === 'Pendiente') {
        map[ins.courseId].pending += 1;
      }
    }
    return map;
  }, [state.enrollments]);

  const value = useMemo(
    () => ({
      siteConfig: state.siteConfig,
      courses: state.courses,
      activities: state.activities,
      enrollments: state.enrollments,
      enrollmentCountsByCourse,
      toasts,
      notify,
      dismissToast,
      saveCourse,
      toggleCourseStatus,
      toggleCourseFeatured,
      deleteCourse,
      saveActivity,
      toggleActivityStatus,
      toggleActivityFeatured,
      deleteActivity,
      addEnrollment,
      updateEnrollmentStatus,
      deleteEnrollment,
      updateSiteConfig,
      importFullState,
      resetAllData,
    }),
    [
      state,
      enrollmentCountsByCourse,
      toasts,
      notify,
      dismissToast,
      saveCourse,
      toggleCourseStatus,
      toggleCourseFeatured,
      deleteCourse,
      saveActivity,
      toggleActivityStatus,
      toggleActivityFeatured,
      deleteActivity,
      addEnrollment,
      updateEnrollmentStatus,
      deleteEnrollment,
      updateSiteConfig,
      importFullState,
      resetAllData,
    ],
  );

  return <PortalStateContext.Provider value={value}>{children}</PortalStateContext.Provider>;
}
