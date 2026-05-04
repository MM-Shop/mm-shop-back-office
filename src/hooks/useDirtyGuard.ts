import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';

/**
 * Block in-app navigation while `dirty` is true. Shows a native confirm. When the
 * user agrees, the navigation proceeds. Also wires `beforeunload` to catch tab
 * close / external nav.
 */
export function useDirtyGuard(dirty: boolean, message = 'Discard unsaved changes?') {
  useBlocker(({ currentLocation, nextLocation }) => {
    if (!dirty) return false;
    if (currentLocation.pathname === nextLocation.pathname) return false;
    return !window.confirm(message);
  });

  useEffect(() => {
    if (!dirty) return;
    function handler(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = '';
    }
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
}
