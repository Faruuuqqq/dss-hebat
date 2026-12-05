'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
export function Dialog({ title, sub, children, onClose, dirty = false, variant }: {
  title: string;
  sub?: string;
  children: ReactNode;
  onClose: () => void;
  dirty?: boolean;
  variant?: 'compare';
}) {
  const ref = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog)
      return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previous?.isConnected)
        previous.focus();
    };
  }, []);
  function close() {
    if (!dirty || window.confirm('Buang perubahan yang belum disimpan?'))
      onClose();
  }
  return <dialog
    ref={ref}
    className={`sip-dialog${variant === 'compare' ? ' compare-dialog351' : ''}`}
    aria-labelledby={id}
    onCancel={e => {
      e.preventDefault();
      close();
    }}
  >
    <div className="dialog-head">
      <div>
        <p className="kicker">SIPRIO / Ruang kerja</p>
        <h2 id={id}>
          {title}
        </h2>
        {sub && <p>
          {sub}
        </p>}
      </div>
      <button type="button" className="ws-icon" aria-label="Tutup dialog" onClick={close}>
        <X size={22} />
      </button>
    </div>
    <div className="dialog-body">
      {children}
    </div>
  </dialog>;
}
