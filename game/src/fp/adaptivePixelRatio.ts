const MIN_RATIO = 0.75;
const MAX_RATIO = 1.25;
const STEP = 0.125;

/** Controls the gameplay drawing buffer using foreground animation-frame timestamps (ms). */
export class AdaptivePixelRatio {
  private ceiling = 1;
  private current = 1;
  private previousTime: number | undefined;
  private elapsed = 0;
  private frames = 0;
  private longest = 0;
  private slowWindows = 0;
  private fastWindows = 0;

  constructor(deviceRatio: number) {
    this.setDisplayRatio(deviceRatio);
  }

  get ratio(): number { return this.current; }

  setDisplayRatio(deviceRatio: number) {
    const ceiling = Math.min(MAX_RATIO, deviceRatio);
    if (ceiling === this.ceiling) return;
    this.ceiling = ceiling;
    this.current = Math.min(this.ceiling, Math.max(MIN_RATIO, this.current));
    this.resetTiming();
  }

  resetTiming() {
    this.previousTime = undefined;
    this.elapsed = this.frames = this.longest = 0;
    this.slowWindows = this.fastWindows = 0;
  }

  sample(now: number): number {
    const previous = this.previousTime;
    this.previousTime = now;
    if (previous === undefined || now <= previous) return this.current;

    const interval = now - previous;
    this.elapsed += interval;
    this.longest = Math.max(this.longest, interval);
    this.frames++;
    // Drop the worst interval so one shader compile or scheduler stall cannot decide a window.
    const usableTime = this.elapsed - this.longest;
    if (this.frames < 8 || usableTime < 500) return this.current;
    const mean = usableTime / (this.frames - 1);
    this.elapsed = this.frames = this.longest = 0;

    this.slowWindows = mean > 22 ? this.slowWindows + 1 : 0;
    this.fastWindows = mean < 18 ? this.fastWindows + 1 : 0;
    if (this.slowWindows >= 2 || this.fastWindows >= 8) {
      const next = this.current + (this.slowWindows >= 2 ? -STEP : STEP);
      this.current = Math.min(this.ceiling, Math.max(MIN_RATIO, next));
      this.resetTiming();
    }
    return this.current;
  }
}
