import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const DashboardVisibilityContext = createContext<boolean>(true);

export function DashboardAnimationProvider({
  isVisible,
  children,
}: {
  isVisible: boolean;
  children: ReactNode;
}) {
  return createElement(
    DashboardVisibilityContext.Provider,
    { value: isVisible },
    children
  );
}

export function useCountUp(target: number, durationMs = 750): number {
  const isVisible = useContext(DashboardVisibilityContext);
  const [value, setValue] = useState(0);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const startValue = prevTargetRef.current;
    prevTargetRef.current = target;

    if (startValue === target) {
      setValue(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(startValue + (target - startValue) * eased);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isVisible, target, durationMs]);

  return isVisible ? value : 0;
}
