import { useEffect } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SimControls } from './SimControls';
import { useSimulation } from './useSimulation';
import { demoDecay } from './models/demoDecay';
import type { SimRuntime } from './runtime';

let exposed: SimRuntime<unknown, object, object> | null = null;
function Harness({ shortcuts = true }: { shortcuts?: boolean }) {
  const { runtime, snapshot } = useSimulation(demoDecay, {
    seed: 1,
    params: { initialTokens: 100, halfLife: 5 },
    scheduler: { request: () => 0, cancel: () => {} },
  });
  useEffect(() => {
    exposed = runtime as never;
  }, [runtime]);
  return (
    <>
      <SimControls runtime={runtime} snapshot={snapshot} shortcuts={shortcuts} />
      <input aria-label="Notes" />
    </>
  );
}

describe('<SimControls>', () => {
  it('has labelled buttons with play/pause, step, reset and speed toggles', async () => {
    render(<Harness />);
    const play = screen.getByRole('button', { name: 'Play' });
    await userEvent.click(play);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));

    await userEvent.click(screen.getByRole('button', { name: 'Step' }));
    expect(exposed!.getSnapshot().steps).toBe(1);
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(exposed!.getSnapshot().steps).toBe(0);

    const one = screen.getByRole('button', { name: '1 times speed' });
    const two = screen.getByRole('button', { name: '2 times speed' });
    expect(one).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(two);
    expect(two).toHaveAttribute('aria-pressed', 'true');
    expect(one).toHaveAttribute('aria-pressed', 'false');
  });

  it('supports documented keyboard shortcuts', async () => {
    render(<Harness />);
    expect(screen.getByText(/Keyboard:/)).toBeInTheDocument();
    await userEvent.keyboard(' ');
    expect(exposed!.getSnapshot().paused).toBe(false);
    await userEvent.keyboard('.');
    expect(exposed!.getSnapshot()).toMatchObject({ paused: true, steps: 1 });
    await userEvent.keyboard(']');
    expect(exposed!.getSnapshot().speed).toBe(2);
    // '[[' is user-event's escape for one literal '[' key.
    await userEvent.keyboard('[[[[');
    expect(exposed!.getSnapshot().speed).toBe(0.5);
    await userEvent.keyboard('r');
    expect(exposed!.getSnapshot().steps).toBe(0);
  });

  it('does not hijack keys while typing in a field', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('textbox', { name: 'Notes' }));
    await userEvent.keyboard(' r.');
    expect(exposed!.getSnapshot()).toMatchObject({ paused: true, steps: 0 });
  });

  it('pressing Space on a focused button toggles once, not twice', async () => {
    render(<Harness />);
    screen.getByRole('button', { name: 'Play' }).focus();
    await userEvent.keyboard(' ');
    expect(exposed!.getSnapshot().paused).toBe(false);
  });

  it('shows simulation time and hides shortcut help when shortcuts are off', () => {
    render(<Harness shortcuts={false} />);
    expect(screen.queryByText(/Keyboard:/)).toBeNull();
    act(() => exposed!.stepOnce());
    expect(screen.getByText(/t = 0\.0/)).toBeInTheDocument();
  });
});
