import { RsvpWord, TvButton, ReadInput } from "@/app/components";
import { BASE_SPEED, PLACEHOLDER } from "@/constants";
import { tokenize, wpmToMsPerWord } from "@/utils";
import { Component, OnDestroy, signal } from "@angular/core";

function pluralSeconds(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return "секунд";
  if (mod10 === 1) return "секунду";
  if (mod10 >= 2 && mod10 <= 4) return "секунды";
  return "секунд";
}

@Component({
  selector: "read-component",
  templateUrl: "./read.html",
  imports: [TvButton, RsvpWord, ReadInput],
})
export class Read implements OnDestroy {
  protected readonly _text = signal<string>(PLACEHOLDER);
  protected readonly _displayed_text = signal<string | null>(null);
  protected readonly _countdown = signal<string | null>(null);
  protected readonly _reading = signal<boolean>(false);

  protected readonly _speed = signal<number>(BASE_SPEED);
  protected readonly _tokens_count = signal<number>(1);
  protected readonly _size = signal<number>(32);

  private _tokens: string[] = [];
  private _timer: ReturnType<typeof setTimeout> | null = null;

  public ngOnDestroy(): void {
    this.clearTimer();
  }

  protected onStartButtonClick(): void {
    const tokens = tokenize(this._text());
    if (tokens.length === 0) return;

    this._tokens = tokens;
    this.clearTimer();
    this._reading.set(true);
    this._displayed_text.set(null);
    this.runCountdown(3, () => this.showText());
  }

  protected onStopButtonClick(): void {
    this.clearTimer();
    this._reading.set(false);
    this._displayed_text.set(null);
    this._countdown.set(null);
  }

  private runCountdown(from: number, onDone: () => void): void {
    let remaining = from;
    this._countdown.set(
      `Начнём через ${remaining} ${pluralSeconds(remaining)}`,
    );

    const tick = () => {
      remaining--;
      if (remaining <= 0) {
        this._countdown.set(null);
        onDone();
        return;
      }
      this._countdown.set(
        `Начнём через ${remaining} ${pluralSeconds(remaining)}`,
      );
      this._timer = setTimeout(tick, 1000);
    };

    this._timer = setTimeout(tick, 1000);
  }

  private showText(): void {
    this.clearTimer();

    const tokens = this._tokens;
    const chunk = Math.max(1, Math.floor(this._tokens_count()));
    const msPerChunk = wpmToMsPerWord(this._speed()) * chunk;

    let index = 0;

    const tick = () => {
      if (index >= tokens.length) {
        this.clearTimer();
        this._displayed_text.set(null);
        this._reading.set(false);
        return;
      }

      const slice = tokens.slice(index, index + chunk);
      this._displayed_text.set(slice.join(" "));
      index += chunk;
      this._timer = setTimeout(tick, msPerChunk);
    };

    tick();
  }

  private clearTimer(): void {
    if (this._timer === null) return;
    clearTimeout(this._timer);
    this._timer = null;
  }
}
