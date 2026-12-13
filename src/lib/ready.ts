// Coordinates the intro: components wait for the preloader before animating in.
export const READY_EVENT = "app:ready";

export const isReady = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.ready === "true";

export const whenReady = () =>
  new Promise<void>((resolve) => {
    if (isReady()) return resolve();
    window.addEventListener(READY_EVENT, () => resolve(), { once: true });
  });

export const markReady = () => {
  document.documentElement.dataset.ready = "true";
  window.dispatchEvent(new Event(READY_EVENT));
};
