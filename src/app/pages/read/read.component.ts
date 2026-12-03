import { RsvpWord, TvButton, ReadInput } from "@/app/components";
import { BASE_SPEED, PLACEHOLDER } from "@/constants";
import {
  plural,
  Timer,
  TimersHandler,
  tokenize,
  wpmToMsPerWord,
} from "@/utils";
import { Component, HostListener, OnDestroy, signal } from "@angular/core";

function pluralSeconds(n: number): string {
  return plural(n, ["секунду", "секунды", "секунд"]);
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
  protected readonly _paused = signal<boolean>(false);

  private readonly _timers_handler = new TimersHandler();

  public ngOnDestroy(): void {
    this._timers_handler.reset();
  }

  protected onStartButtonClick(): void {
    const tokens = tokenize(this._text());
    if (tokens.length === 0) return;

    this._timers_handler.reset();
    this._reading.set(true);
    this._paused.set(false);
    this._displayed_text.set(null);
    this._countdown.set(null);

    this._timers_handler.add(
      new Timer(
        { delay: 1000, firstWithout: true, maxIterations: 4 },
        {
          tick: ({ iteration }) => {
            const remaining = 3 - iteration;
            this._countdown.set(
              `Начнём через ${remaining} ${pluralSeconds(remaining)}`,
            );
          },
          onDone: () => {
            this._countdown.set(null);
            this._timers_handler.next();
          },
        },
      ),
    );

    const chunk = Math.max(1, Math.floor(this._tokens_count()));
    const speed = wpmToMsPerWord(this._speed()) * chunk;
    const totalChunks = Math.ceil(tokens.length / chunk);
    this._timers_handler.add(
      new Timer(
        { delay: speed, firstWithout: true, maxIterations: totalChunks },
        {
          tick: ({ iteration }) => {
            const slice = tokens.slice(
              iteration * chunk,
              iteration * chunk + chunk,
            );
            this._displayed_text.set(slice.join(" "));
          },
          onDone: () => {
            this._reading.set(false);
            this._paused.set(false);
            this._displayed_text.set(null);
          },
        },
      ),
    );

    this._timers_handler.execute();
  }

  protected onStopButtonClick(): void {
    this._timers_handler.reset();
    this._reading.set(false);
    this._paused.set(false);
    this._displayed_text.set(null);
    this._countdown.set(null);
  }

  @HostListener("document:keydown", ["$event"])
  protected onKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;

    if (
      target?.tagName === "INPUT" ||
      target?.tagName === "TEXTAREA" ||
      target?.tagName === "BUTTON" ||
      target?.isContentEditable
    ) {
      return;
    }

    if (event.code === "Escape") {
      if (this._reading()) {
        event.preventDefault();
        this.onStopButtonClick();
      }

      return;
    }

    if (this._countdown() !== null) return;
    if (!this._reading()) return;

    event.preventDefault();
    this.executeTimerControl(event.code);
  }

  private togglePause(): void {
    const timer = this._timers_handler.current;
    if (!timer) return;

    if (timer.paused) {
      timer.resume();
    } else {
      timer.pause();
    }
  }

  private timerControl(timer: Timer): Record<string, Function> {
    return {
      Space: () => {
        this.togglePause();
      },
      ArrowLeft: () => {
        timer.step(-1);
      },
      ArrowRight: () => {
        timer.step(1);
      },
    };
  }

  private executeTimerControl(eventCode: string) {
    const timer = this._timers_handler.current;
    if (!timer) return;

    const control = this.timerControl(timer)[eventCode];
    return control?.();
  }
}
