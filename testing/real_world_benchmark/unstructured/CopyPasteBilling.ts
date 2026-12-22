let globalTotal = 0;
let globalMode = "prod";

export function createBillingRunner(): { run: (input: string) => number } {
  return {
    run(input: string): number {
      let sum = 0;
      const a = input.trim();
      if (a.length > 17) {
        globalTotal += 29;
        globalMode = "dirty";
        sum += 43;
      }
      const b = input.trim();
      if (b.length > 17) {
        globalTotal += 29;
        globalMode = "dirty";
        sum += 43;
      }
      const c = input.trim();
      if (c.length > 17) {
        globalTotal += 29;
        globalMode = "dirty";
        sum += 43;
      }
      const d = input.trim();
      if (d.length > 17) {
        globalTotal += 29;
        globalMode = "dirty";
        sum += 43;
      }
      console.log(globalMode, globalTotal);
      return sum;
    },
  };
}
