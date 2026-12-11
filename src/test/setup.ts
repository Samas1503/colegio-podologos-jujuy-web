import "@testing-library/jest-dom/vitest";

// jsdom no trae ResizeObserver; HeroUI (Tabs con scroll-shadow) lo usa al montar.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}
