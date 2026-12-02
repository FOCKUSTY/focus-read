import { TvButton } from "@/app/components";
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
  selector: "home-component",
  templateUrl: "./home.html",
  imports: [TvButton],
})
export class Home implements OnDestroy {
  protected readonly _text = signal<string>(PLACEHOLDER);
  protected readonly _displayed_text = signal<string | null>(null);

  private _tokens: string[] = [];
  private _timer: ReturnType<typeof setTimeout> | null = null;

  public ngOnDestroy(): void {
    this.clearTimer();
  }

  protected onStartButtonClick(): void {
    this.clearTimer();

    const tokens = tokenize(this._text());
    if (tokens.length === 0) {
      this._displayed_text.set(null);
      return;
    }

    this._tokens = tokens;
    this.runCountdown(3, () => this.showText());
  }

  protected onStopButtonClick(): void {
    this.clearTimer();
    this._displayed_text.set(null);
  }

  private runCountdown(from: number, onDone: () => void): void {
    let remaining = from;
    this._displayed_text.set(
      `Начнём через ${remaining} ${pluralSeconds(remaining)}`,
    );

    const tick = () => {
      remaining--;
      if (remaining <= 0) {
        onDone();
        return;
      }

      this._displayed_text.set(
        `Начнём через ${remaining} ${pluralSeconds(remaining)}`,
      );
      this._timer = setTimeout(tick, 1000);
    };

    this._timer = setTimeout(tick, 1000);
  }

  private showText(): void {
    this.clearTimer();

    const tokens = this._tokens;
    const speed = wpmToMsPerWord(BASE_SPEED);

    let index = 0;
    const tick = () => {
      if (index >= tokens.length) {
        this.clearTimer();
        this._displayed_text.set(null);
        return;
      }
      this._displayed_text.set(tokens[index]);
      index++;
      this._timer = setTimeout(tick, speed);
    };

    tick();
  }

  private clearTimer(): void {
    if (this._timer === null) return;
    clearTimeout(this._timer);
    this._timer = null;
  }
}
