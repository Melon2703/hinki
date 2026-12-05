export function motionTiming(
  durationToken: `--motion-duration-${number}`,
  easingToken: `--motion-easing-${string}`,
) {
  const style = getComputedStyle(document.documentElement);
  const duration = style.getPropertyValue(durationToken).trim();
  const milliseconds = Number.parseFloat(duration);
  return {
    // Production CSS may serialize a value such as 200ms as .2s.
    duration: duration.endsWith("ms") ? milliseconds : milliseconds * 1000,
    easing: style.getPropertyValue(easingToken).trim(),
  };
}
