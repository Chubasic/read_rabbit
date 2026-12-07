import { useContext } from 'preact/hooks';
export default function useData(usable: any) {
  // Promise-like
  if (usable && typeof usable.then === 'function') {
    if (usable.status === 'fulfilled') return usable.value;
    if (usable.status === 'rejected') throw usable.reason;
    if (!usable.status) {
      usable.status = 'pending';
      usable.then(
        (v: any) => { usable.status = 'fulfilled'; usable.value = v; },
        (e: any) => { usable.status = 'rejected'; usable.reason = e; }
      );
    }
    throw usable;
  }

  // Context
  if (usable && usable.Provider) return useContext(usable);

  throw new Error('use() needs a promise or a context');
}
