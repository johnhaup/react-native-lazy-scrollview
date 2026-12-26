import React from 'react';
import { create } from 'react-test-renderer';
import { useLazyContextValues } from '../useLazyContextValues';

jest.mock('react-native', () => ({ StatusBar: {} }));
jest.mock('react-native-reanimated', () => ({
  useSharedValue: (value) => ({ value }),
  useScrollViewOffset: () => ({ value: 0 }),
  useDerivedValue: (read) => ({ value: read() }),
}));

// Replay layout effects on the same shared values, as Strict Mode does.
jest.mock('react', () => {
  const react = jest.requireActual('react');
  return {
    ...react,
    useLayoutEffect: (setup, deps) =>
      react.useLayoutEffect(() => {
        setup()?.();
        return setup();
      }, deps),
  };
});

it('allows visibility callbacks after effect replay until actual unmount', () => {
  let unmounted;
  function Probe() {
    const { value } = useLazyContextValues({ ref: jest.fn() });
    unmounted = value.isScrollUnmounted;
    return null;
  }
  const tree = create(<Probe />);
  expect(unmounted.value).toBe(false);
  tree.unmount();
  expect(unmounted.value).toBe(true);
});
