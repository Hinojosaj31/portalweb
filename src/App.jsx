import { useState } from 'react';
import { CmsAuthGate } from './components/cms/CmsAuthGate';
import { CmsLayout } from './components/cms/CmsLayout';
import { ToastContainer } from './components/common/ToastContainer';
import { ActivitiesSection } from './components/public/ActivitiesSection';
import { ActivityModal } from './components/public/ActivityModal';
import { CourseModal } from './components/public/CourseModal';
import { CoursesSection } from './components/public/CoursesSection';
import { EnrollmentSection } from './components/public/EnrollmentSection';
import { Footer } from './components/public/Footer';
import { Hero } from './components/public/Hero';
import { Navbar } from './components/public/Navbar';
import { PortalProvider } from './context/PortalContext';

function PortalShell() {
  const [viewMode, setViewMode] = useState('public');
  const [cmsUnlocked, setCmsUnlocked] = useState(false);
  const [inspectedCourse, setInspectedCourse] = useState(null);
  const [inspectedActivity, setInspectedActivity] = useState(null);
  const [enrollmentSelection, setEnrollmentSelection] = useState({ course: null, seq: 0 });

  const handleEnrollInCourse = (course) => {
    setEnrollmentSelection((prev) => ({ course, seq: prev.seq + 1 }));
    const el = document.getElementById('inscripcion');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (viewMode === 'cms') {
    if (!cmsUnlocked) {
      return (
        <>
          <CmsAuthGate
            onUnlock={() => setCmsUnlocked(true)}
            onBack={() => setViewMode('public')}
          />
          <ToastContainer />
        </>
      );
    }

    return (
      <>
        <CmsLayout
          onExitToPortal={() => setViewMode('public')}
          onLock={() => {
            setCmsUnlocked(false);
            setViewMode('public');
          }}
        />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <Navbar onOpenCms={() => setViewMode('cms')} />
      <main>
        <Hero onSelectCourse={handleEnrollInCourse} />
        <CoursesSection
          onInspectCourse={setInspectedCourse}
          onEnrollCourse={handleEnrollInCourse}
        />
        <ActivitiesSection onInspectActivity={setInspectedActivity} />
        <EnrollmentSection
          key={enrollmentSelection.seq}
          preselectedCourse={enrollmentSelection.course}
        />
      </main>
      <Footer onOpenCms={() => setViewMode('cms')} />

      <CourseModal
        course={inspectedCourse}
        onClose={() => setInspectedCourse(null)}
        onEnroll={handleEnrollInCourse}
      />
      <ActivityModal
        activity={inspectedActivity}
        onClose={() => setInspectedActivity(null)}
      />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <PortalShell />
    </PortalProvider>
  );
}
