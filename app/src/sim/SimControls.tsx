import { useEffect, useId } from 'react';
import { SPEED_STEPS, type SimRuntime, type RuntimeSnapshot } from './runtime';
import './sim.css';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRuntime = SimRuntime<any, any, any>;

const formatSpeed = (s: number) => (s === 0.25 ? '¼×' : s === 0.5 ? '½×' : `${s}×`);

/** Keys that should never be hijacked: typing, and native activation of focused controls. */
function isInteractive(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A', 'SUMMARY'].includes(target.tagName);
}

/**
 * Play/pause, step, reset and speed for a simulation. Every control is a real <button> with a
 * text label; speed buttons are toggles (aria-pressed). Keyboard shortcuts are listed on screen.
 */
export function SimControls({
  runtime,
  snapshot,
  shortcuts = true,
  label = 'Simulation controls',
}: {
  runtime: AnyRuntime;
  snapshot: RuntimeSnapshot<unknown, unknown>;
  shortcuts?: boolean;
  label?: string;
}) {
  const helpId = useId();

  useEffect(() => {
    if (!shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isInteractive(e.target)) return;
      switch (e.key) {
        case ' ':
          runtime.togglePlay();
          break;
        case '.':
          runtime.stepOnce();
          break;
        case 'r':
        case 'R':
          runtime.reset();
          break;
        case '[':
          runtime.nudgeSpeed(-1);
          break;
        case ']':
          runtime.nudgeSpeed(1);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runtime, shortcuts]);

  const { paused, speed, simTime } = snapshot;

  return (
    <div
      className="sim-controls"
      role="group"
      aria-label={label}
      aria-describedby={shortcuts ? helpId : undefined}
    >
      <div className="sim-controls__row">
        <button
          type="button"
          className="btn btn--primary sim-controls__play"
          onClick={() => runtime.togglePlay()}
        >
          <span aria-hidden="true" className="sim-controls__icon">
            {paused ? '▶' : '❚❚'}
          </span>
          {paused ? 'Play' : 'Pause'}
        </button>
        <button type="button" className="btn" onClick={() => runtime.stepOnce()}>
          Step
        </button>
        <button type="button" className="btn" onClick={() => runtime.reset()}>
          Reset
        </button>
        <span className="sim-controls__time" aria-label={`Model time ${simTime.toFixed(1)}`}>
          t = {simTime.toFixed(1)}
        </span>
      </div>
      <div className="sim-controls__row" role="group" aria-label="Speed">
        <span className="sim-controls__label" aria-hidden="true">
          Speed
        </span>
        {SPEED_STEPS.map((s) => (
          <button
            key={s}
            type="button"
            className="btn sim-controls__speed"
            aria-pressed={speed === s}
            aria-label={`${s} times speed`}
            onClick={() => runtime.setSpeed(s)}
          >
            {formatSpeed(s)}
          </button>
        ))}
      </div>
      {shortcuts && (
        <p id={helpId} className="sim-controls__help">
          Keyboard: <kbd>Space</kbd> play/pause · <kbd>.</kbd> step · <kbd>R</kbd> reset · <kbd>[</kbd>{' '}
          <kbd>]</kbd> slower/faster
        </p>
      )}
    </div>
  );
}
