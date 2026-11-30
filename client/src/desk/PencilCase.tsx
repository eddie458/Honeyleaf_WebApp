import { useEffect, useState } from 'react';
import { libraryUrl } from '../library/library';
import { useLibrary } from '../library/useLibrary';
import type { Mode } from '../data/bookStore';
import { t } from '../strings/en';
import type { DeskObjectSpec } from './DeskScene';
import s from './PencilCase.module.css';

const TOOLS: { mode: Mode; file: string; label: string }[] = [
  { mode: 'write', file: 'props/tool-fountain-pen.svg', label: t.desk.writeTool },
  { mode: 'decorate', file: 'props/tool-tweezers.svg', label: t.desk.decorateTool },
  { mode: 'draw', file: 'props/tool-pencil.svg', label: t.desk.drawTool },
  { mode: 'erase', file: 'props/tool-eraser.svg', label: t.desk.eraseTool },
];

/**
 * On phones and portrait tablets the desk objects are tucked into a pencil
 * case that slides up from the bottom.
 */
export function PencilCase({ objects, mode, onMode, stage }: { objects: Record<string, DeskObjectSpec>; mode: Mode; onMode(m: Mode): void; stage: { w: number; h: number } }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Mode | null>(null);
  const props = useLibrary((st) => st.props);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // The tool lifts at once: changing tools redoes the page, and that can wait a frame.
  const pick = (tool: Mode) => {
    setPicked(tool);
    requestAnimationFrame(() =>
      setTimeout(() => {
        onMode(tool);
        setPicked(null);
      }),
    );
  };
  const items = Object.entries(objects).filter(([, spec]) => spec.onActivate);
  return (
    <div className={s.case} data-open={open ? '' : undefined} style={{ width: stage.w, top: stage.h - 140 }}>
      <div className={s.tools} role="radiogroup" aria-label={t.desk.penTray}>
        {TOOLS.map((tool) => (
          <button key={tool.mode} type="button" role="radio" aria-checked={(picked ?? mode) === tool.mode} aria-label={tool.label} className={s.tool} data-tool={tool.mode} onClick={() => pick(tool.mode)}>
            <img src={libraryUrl(tool.file)} alt="" draggable={false} />
          </button>
        ))}
      </div>
      <button type="button" className={s.zip} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? t.desk.trayClose : t.desk.trayOpen}>
        <span className={s.pull} aria-hidden="true" />
        {t.desk.tray}
      </button>
      <div className={s.pocket}>
        <div className={s.slide}>
          <div className={s.felt} />
          <div className={s.tray} inert={!open}>
            {items.map(([id, spec]) => {
              const prop = props[id];
              return (
                <button
                  key={id}
                  type="button"
                  className={s.item}
                  onClick={() => {
                    spec.onActivate?.();
                    setOpen(false);
                  }}
                >
                  <img src={spec.src ?? (prop ? libraryUrl(prop.file) : '')} alt="" draggable={false} />
                  <span>{spec.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
