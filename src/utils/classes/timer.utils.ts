export type TimerTimeout = ReturnType<typeof setTimeout>;

export type TimerParameters = {
  iteration: number;
  maxIteration: number;
  delay: number;
};

export type OnTimerDone = (parameters: TimerParameters) => void;
export type TimerTick = (parameters: TimerParameters) => void;

export type TimerSettings = {
  readonly delay: number;
  /** Будет ли первый запуск сразу или через delay миллисекунд */
  readonly firstWithout: boolean;
  /** максимальное количество итераций включительно */
  readonly maxIterations?: number;
};

export type TimerMethods = {
  readonly onDone: OnTimerDone;
  readonly tick: TimerTick;
};

export class Timer {
  private readonly maxIterations: number;

  private _paused: boolean = false;
  private _iteration: number = 0;
  private _timer: TimerTimeout | null = null;

  public constructor(
    private readonly settings: TimerSettings,
    private readonly methods: TimerMethods,
  ) {
    this.maxIterations = this.settings.maxIterations ?? 1;
  }

  public get active(): boolean {
    return this._timer !== null;
  }

  public get paused(): boolean {
    return this._paused;
  }

  public get finished(): boolean {
    return (
      !this.active && !this._paused && this._iteration >= this.maxIterations
    );
  }

  public execute() {
    if (this._timer !== null) {
      return;
    }

    this._iteration = 0;
    return this.run(this.settings.firstWithout);
  }

  public pause() {
    if (this._paused) {
      return;
    }

    if (this._timer === null) {
      return;
    }

    this.clear();
    this._paused = true;
  }

  public resume(skipDelay?: boolean) {
    if (!this._paused) {
      return;
    }

    this._paused = false;
    return this.run(skipDelay);
  }

  public clear() {
    if (this._timer !== null) {
      clearTimeout(this._timer);
      this._timer = null;
    }

    this._paused = false;
  }

  /** Текущий индекс уже показанного слова (-1, если ничего не показано). */
  public get displayed(): number {
    return this._iteration - 1;
  }

  /** Шаг на `delta` слов: -1 назад, +1 вперёд. */
  public step(delta: number): void {
    this.seek(this.displayed + delta);
  }

  /** Показать слово по индексу, сохраняя play/pause-состояние. */
  public seek(displayedIndex: number): void {
    if (this.finished) {
      return;
    }

    const playing = this.active;
    const paused = this._paused;
    if (!playing && !paused) {
      return;
    }

    if (this._timer !== null) {
      clearTimeout(this._timer);
      this._timer = null;
    }

    this._iteration = Math.max(
      0,
      Math.min(displayedIndex, this.maxIterations - 1),
    );
    this.runIteration();

    if (playing) {
      return this.startTimeout();
    }

    this._paused = true;
  }

  private startTimeout() {
    if (!this.validateIteration()) {
      return this.methods.onDone(this.parameters);
    }

    this._timer = setTimeout(() => {
      this._timer = null;
      this.runIteration();
      this.startTimeout();
    }, this.settings.delay);
  }

  private validateIteration() {
    if (this.maxIterations <= this._iteration) {
      return false;
    }

    return true;
  }

  private run(skipDelay?: boolean) {
    if (skipDelay === true) {
      this.runIteration();
    }

    return this.startTimeout();
  }

  private runIteration() {
    if (!this.validateIteration()) {
      return;
    }

    this.methods.tick(this.parameters);
    this._iteration += 1;
  }

  private get parameters(): TimerParameters {
    return {
      delay: this.settings.delay,
      maxIteration: this.maxIterations,
      iteration: this._iteration,
    };
  }
}
