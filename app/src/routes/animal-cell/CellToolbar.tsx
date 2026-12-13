import { useEffect, useId, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useAnimalCell } from '../../scenes/animal-cell/store';

/** View controls over the stage. Below 600 px they collapse into a "View" menu (finding #9). */
export function CellToolbar({ onReset }: { onReset: () => void }) {
  const narrow = useMediaQuery('(max-width: 599px)');
  const cutaway = useAnimalCell((s) => s.cutaway);
  const trueScale = useAnimalCell((s) => s.trueScale);
  const setCutaway = useAnimalCell((s) => s.setCutaway);
  const setTrueScale = useAnimalCell((s) => s.setTrueScale);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const buttons = (
    <>
      <button type="button" className="btn" onClick={onReset}>
        Reset view
      </button>
      <button type="button" className="btn" aria-pressed={cutaway} onClick={() => setCutaway(!cutaway)}>
        Cutaway
      </button>
      <button type="button" className="btn" aria-pressed={trueScale} onClick={() => setTrueScale(!trueScale)}>
        True scale
      </button>
    </>
  );

  if (!narrow) {
    return (
      <div className="cell-toolbar" role="toolbar" aria-label="View controls">
        {buttons}
      </div>
    );
  }
  return (
    <div className="cell-toolbar cell-toolbar--narrow" ref={wrap}>
      <button
        type="button"
        className="btn"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        View
      </button>
      {open && (
        <div id={menuId} className="cell-toolbar__menu" role="group" aria-label="View controls">
          {buttons}
        </div>
      )}
    </div>
  );
}

export function ScaleBadge() {
  const trueScale = useAnimalCell((s) => s.trueScale);
  return (
    <div className="scale-badge" aria-live="polite">
      {trueScale
        ? 'True scale: microtubules (~25 nm across) and ribosomes at real size, almost invisible'
        : 'Teaching scale: ribosomes and microtubules drawn ~4× larger · cell ≈ 20 µm'}
    </div>
  );
}
