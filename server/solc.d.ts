declare module 'solc' {
  const solc: {
    compile(input: string, callbacks?: unknown): string;
    version(): string;
  };
  export default solc;
}
