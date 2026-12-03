import type { Timer } from "./timer.utils";

export class TimersHandler {
  public timers: Timer[] = [];

  private _index = 0;
  private _current: Timer | null = null;

  public get index(): number {
    return this._index;
  }

  public get current(): Timer | null {
    return this._current;
  }

  public get active(): boolean {
    return this._current?.active ?? false;
  }

  /** Добавляет таймер в конец последовательности. Удобно для чейнинга. */
  public add(timer: Timer): Timer {
    this.timers.push(timer);
    return timer;
  }

  /** Запускает таймер по текущему индексу. Если таймер уже идёт — no-op. */
  public execute(): void {
    const timer = this.timers[this._index];
    if (timer === undefined) return;
    this._current = timer;
    timer.execute();
  }

  /** Сдвигает индекс на +1 и запускает. На последнем — no-op. */
  public next(): void {
    if (this._index >= this.timers.length - 1) return;
    this._current?.clear();
    this._index += 1;
    this.execute();
  }

  /** Сдвигает индекс на -1 и запускает. На первом — no-op. */
  public previous(): void {
    if (this._index <= 0) return;
    this._current?.clear();
    this._index -= 1;
    this.execute();
  }

  /** Переходит к конкретному индексу и запускает. Вне диапазона — no-op. */
  public to(index: number): void {
    if (index < 0 || index >= this.timers.length) return;
    if (index === this._index) return;
    this._current?.clear();
    this._index = index;
    this.execute();
  }

  /** Останавливает текущий таймер, не сдвигая индекс. */
  public clear(): void {
    this._current?.clear();
    this._current = null;
  }

  /** Останавливает и сбрасывает на нулевую фазу. Для `ngOnDestroy`. */
  public reset(): void {
    this.clear();
    this._index = 0;
  }
}
