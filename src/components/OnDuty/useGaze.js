import { useCallback, useEffect, useRef } from 'react';
import { AXIS_X, VIEW_HEIGHT, VIEW_WIDTH } from './AB1/geometry';

const EYE_Y = 197;
const clamp = (value) => Math.max(-1, Math.min(1, value));

// Points AB-1's eyes at a spot on the screen by setting two custom properties on
// its SVG. No React state: this runs on every pointer move.
export default function useGaze() {
  const robotRef = useRef(null);
  const frameRef = useRef(0);

  const lookAt = useCallback((clientX, clientY) => {
    window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      const robot = robotRef.current;
      if (!robot) return;
      const box = robot.getBoundingClientRect();
      const x = box.left + box.width * (AXIS_X / VIEW_WIDTH);
      const y = box.top + box.height * (EYE_Y / VIEW_HEIGHT);
      robot.style.setProperty('--gaze-x', clamp((clientX - x) / (box.width * 0.9)).toFixed(3));
      robot.style.setProperty('--gaze-y', clamp((clientY - y) / (box.height * 0.6)).toFixed(3));
      robot.dataset.attentive = '';
    });
  }, []);

  const lookAtElement = useCallback((element) => {
    const box = element.getBoundingClientRect();
    lookAt(box.left + box.width / 2, box.top + box.height / 2);
  }, [lookAt]);

  // Back to whatever the current pose looks at by default.
  const lookAway = useCallback(() => {
    window.cancelAnimationFrame(frameRef.current);
    const robot = robotRef.current;
    if (!robot) return;
    robot.style.removeProperty('--gaze-x');
    robot.style.removeProperty('--gaze-y');
    delete robot.dataset.attentive;
  }, []);

  useEffect(() => () => window.cancelAnimationFrame(frameRef.current), []);

  return { robotRef, lookAt, lookAtElement, lookAway };
}
