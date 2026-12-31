/** Film grain + subtle paper fibre laid over every scene. */
export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="grain pointer-events-none fixed inset-0 z-[85] opacity-[0.09] mix-blend-soft-light"
    />
  );
}
