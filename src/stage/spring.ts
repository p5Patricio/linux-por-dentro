/** A set of named values that settle on their targets like parts on a soft spring. */
export class Springs {
  private value: Record<string, number> = {};
  private velocity: Record<string, number> = {};
  private target: Record<string, number> = {};
  private readonly stiffness = 70;
  private readonly damping = 14.5;

  set(targets: Record<string, number>, snap: boolean) {
    for (const [key, t] of Object.entries(targets)) {
      this.target[key] = t;
      if (snap || !(key in this.value)) {
        this.value[key] = t;
        this.velocity[key] = 0;
      }
    }
  }

  get(key: string): number {
    return this.value[key] ?? 0;
  }

  /** Advances the values. Returns false once everything is at rest. */
  step(seconds: number): boolean {
    const steps = Math.max(1, Math.ceil(seconds / (1 / 120)));
    const dt = seconds / steps;
    let moving = false;
    for (const key in this.target) {
      const t = this.target[key]!;
      let x = this.value[key]!;
      let v = this.velocity[key]!;
      if (x === t && v === 0) continue;
      for (let i = 0; i < steps; i++) {
        v += ((t - x) * this.stiffness - v * this.damping) * dt;
        x += v * dt;
      }
      if (Math.abs(t - x) < 0.0008 && Math.abs(v) < 0.004) {
        x = t;
        v = 0;
      } else {
        moving = true;
      }
      this.value[key] = x;
      this.velocity[key] = v;
    }
    return moving;
  }
}
