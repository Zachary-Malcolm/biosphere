import { INITIAL_ANIMAL_CELL, useAnimalCell } from './store';

afterEach(() => useAnimalCell.setState({ ...INITIAL_ANIMAL_CELL }));

describe('animal cell selection store', () => {
  it('selects a concept with or without a clicked instance', () => {
    useAnimalCell.getState().select('mitochondrion', [1, 2, 3]);
    expect(useAnimalCell.getState().selection).toEqual({
      conceptId: 'mitochondrion',
      instance: { point: [1, 2, 3] },
    });
    useAnimalCell.getState().select('golgi');
    expect(useAnimalCell.getState().selection).toEqual({ conceptId: 'golgi' });
  });

  it('clears, and ignores repeated hover/clear without notifying', () => {
    const listener = vi.fn();
    const unsub = useAnimalCell.subscribe(listener);
    useAnimalCell.getState().clear();
    useAnimalCell.getState().hover(null);
    expect(listener).not.toHaveBeenCalled();
    useAnimalCell.getState().hover('ribosome');
    useAnimalCell.getState().hover('ribosome');
    expect(listener).toHaveBeenCalledTimes(1);
    unsub();
  });

  it('starts with the cutaway on and teaching scale', () => {
    expect(useAnimalCell.getState()).toMatchObject({ cutaway: true, trueScale: false, selection: null });
  });
});
