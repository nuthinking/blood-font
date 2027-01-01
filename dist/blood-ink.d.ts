export type InkLevel = "auto" | "flat" | "filter" | "flow" | "grains";
/** Apply a level to an element. Resolves to the level that was actually used. */
export function ink(
  element: HTMLElement,
  level?: InkLevel,
): Promise<Exclude<InkLevel, "auto">>;
/** Remove the effect and return the element to plain text. */
export function clear(element: HTMLElement): void;
/** Whether this browser can run the WebGL grains. */
export function canGrains(): boolean;
