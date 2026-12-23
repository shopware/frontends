declare module "#imports" {
  export function useLocalePath(): (
    route: string | { path: string; query?: Record<string, unknown> },
  ) => string;
}

export {};
