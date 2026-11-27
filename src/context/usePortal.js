import { useContext } from 'react';
import { PortalStateContext } from './portalStateContext';

export function usePortal() {
  const context = useContext(PortalStateContext);
  if (!context) {
    throw new Error('usePortal debe usarse dentro de PortalProvider');
  }
  return context;
}
