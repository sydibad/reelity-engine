/**
 * Scroll restoration controller (v1.5).
 *
 * Why this exists: the previous implementation fired `window.scrollTo(target)`
 * a few times and gave up after 40 attempts (~2 s). Two things defeated it:
 *
 *  1. **The framework resets scroll after we restore.** Next.js manages scroll
 *     on navigation and can call `scrollTo(0, 0)` on a frame *after* our last
 *     attempt, so the page lands at the top even though we "succeeded".
 *  2. **Giving up destroyed the saved value.** On failure it wrote the current
 *     offset (0) back to storage, so the original position was lost for good.
 *
 * The controller below fixes both by re-asserting the offset on *every* frame
 * until it has held steady for a few consecutive frames — which proves nothing
 * is still fighting us — and by never writing a worse value on failure.
 *
 * The environment is injected so the whole thing is unit-testable without a
 * browser: `setFakeScroll` in the tests simulates the framework resetting to 0
 * between frames and verifies the final resting position.
 */

export interface ScrollRestoreEnv {
  now(): number;
  getScrollY(): number;
  getViewportHeight(): number;
  getScrollHeight(): number;
  setScrollY(y: number): void;
  requestFrame(cb: () => void): number;
  cancelFrame(handle: number): void;
}

export interface ScrollRestoreOptions {
  /** Absolute offset to restore to. */
  target: number;
  /** Give up after this long. Generous: a slow fetch must not lose the position. */
  timeoutMs?: number;
  /** Pixel tolerance when deciding the offset "took". */
  tolerancePx?: number;
  /**
   * How many consecutive frames the offset must hold before we trust it. This
   * is what defeats a framework that resets scroll a frame or two later.
   */
  settleFrames?: number;
  /** Called exactly once when restoring ends, for any reason. */
  onDone?: (reached: boolean, finalY: number) => void;
}

const DEFAULTS = {
  timeoutMs: 5000,
  tolerancePx: 2,
  settleFrames: 3,
};

export class ScrollRestoreController {
  private env: ScrollRestoreEnv;
  private opts: Required<Omit<ScrollRestoreOptions, "onDone">> & {
    onDone?: (reached: boolean, finalY: number) => void;
  };
  private startedAt: number | null = null;
  private heldFrames = 0;
  private frame: number | null = null;
  private finished = false;

  constructor(env: ScrollRestoreEnv, options: ScrollRestoreOptions) {
    this.env = env;
    this.opts = {
      target: options.target,
      timeoutMs: options.timeoutMs ?? DEFAULTS.timeoutMs,
      tolerancePx: options.tolerancePx ?? DEFAULTS.tolerancePx,
      settleFrames: options.settleFrames ?? DEFAULTS.settleFrames,
      onDone: options.onDone,
    };
  }

  get isRunning(): boolean {
    return !this.finished && this.startedAt !== null;
  }

  /** Begin restoring. Safe to call once. */
  start(): void {
    if (this.startedAt !== null || this.finished) return;
    if (this.opts.target <= 0) {
      this.finish(true);
      return;
    }
    this.startedAt = this.env.now();
    this.tick();
  }

  /** One restore step. Exposed for tests; `start()` drives it automatically. */
  tick(): void {
    if (this.finished) return;

    const { env, opts } = this;
    const startedAt = this.startedAt ?? env.now();
    this.startedAt = startedAt;

    // Hard stop. Deliberately does NOT report the current offset as the new
    // position — the caller keeps the value it already had.
    if (env.now() - startedAt > opts.timeoutMs) {
      this.finish(false);
      return;
    }

    // Re-assert every frame. If something reset us to 0 since the last frame,
    // this puts us straight back before the user ever sees the jump.
    env.setScrollY(opts.target);

    const y = env.getScrollY();
    const onTarget = Math.abs(y - opts.target) <= opts.tolerancePx;

    // The document may still be growing as rows render; an offset we cannot
    // reach yet is not a failure, so it must not count towards settling.
    const tallEnough =
      env.getScrollHeight() >= opts.target + env.getViewportHeight() - 8;

    if (onTarget && tallEnough) {
      this.heldFrames++;
      if (this.heldFrames >= opts.settleFrames) {
        this.finish(true);
        return;
      }
    } else {
      this.heldFrames = 0;
    }

    this.schedule();
  }

  /** The user took over (wheel/touch/key). Stop immediately, never fight them. */
  cancelForUser(): void {
    if (this.finished) return;
    this.finish(Math.abs(this.env.getScrollY() - this.opts.target) <= this.opts.tolerancePx);
  }

  /** Stop without invoking onDone (unmount path). */
  stop(): void {
    this.finished = true;
    if (this.frame !== null) {
      this.env.cancelFrame(this.frame);
      this.frame = null;
    }
  }

  private schedule(): void {
    if (this.frame !== null) this.env.cancelFrame(this.frame);
    this.frame = this.env.requestFrame(() => {
      this.frame = null;
      this.tick();
    });
  }

  private finish(reached: boolean): void {
    if (this.finished) return;
    this.finished = true;
    if (this.frame !== null) {
      this.env.cancelFrame(this.frame);
      this.frame = null;
    }
    this.opts.onDone?.(reached, this.env.getScrollY());
  }
}

/**
 * Browser adapter. Takes the larger of `documentElement`/`body` scroll height
 * because which one reports the full document varies with layout.
 */
export function browserScrollEnv(): ScrollRestoreEnv {
  return {
    now: () => (typeof performance !== "undefined" ? performance.now() : Date.now()),
    getScrollY: () => window.scrollY,
    getViewportHeight: () => window.innerHeight,
    getScrollHeight: () =>
      Math.max(
        document.documentElement?.scrollHeight ?? 0,
        document.body?.scrollHeight ?? 0
      ),
    setScrollY: (y: number) => window.scrollTo({ top: y, behavior: "auto" }),
    requestFrame: (cb: () => void) => window.requestAnimationFrame(() => cb()),
    cancelFrame: (handle: number) => window.cancelAnimationFrame(handle),
  };
}
