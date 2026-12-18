import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useT } from '../i18n';

/** Shows a toast when a new version of the app is ready, or when offline caching is complete. */
export function UpdatePrompt() {
  const tr = useT();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker
  } = useRegisterSW();
  // the "ready offline" notice is informational: hide it after a few seconds
  useEffect(() => {
    if (!offlineReady) return;
    const id = setTimeout(() => setOfflineReady(false), 5000);
    return () => clearTimeout(id);
  }, [offlineReady, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  return (
    <div className="toast" role="status">
      <span>{needRefresh ? tr('updateReady') : tr('offlineReady')}</span>
      {needRefresh && <button onClick={() => updateServiceWorker(true)}>{tr('reload')}</button>}
      <button
        className="ghost"
        onClick={() => {
          setNeedRefresh(false);
          setOfflineReady(false);
        }}
      >
        {tr('close')}
      </button>
    </div>
  );
}
