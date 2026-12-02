import { Component, computed, input } from "@angular/core";
import { splitWordForORP } from "@/utils";

@Component({
  selector: "rsvp-word",
  template: `
    <span class="before" aria-hidden="true">{{ parts().before }}</span>
    <span class="orp">{{ parts().orp }}</span>
    <span class="after" aria-hidden="true">{{ parts().after }}</span>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: baseline;
      width: 100%;
      overflow: hidden;
    }
    .before {
      text-align: right;
      white-space: pre;
      color: var(--fg-default);
    }
    .orp {
      color: var(--fg-orp, #ff6b6b);
      font-weight: 600;
    }
    .after {
      text-align: left;
      white-space: pre;
      color: var(--fg-default);
    }
  `,
  host: {
    "[attr.aria-label]": "word()",
  },
})
export class RsvpWord {
  public readonly word = input.required<string>();
  protected readonly parts = computed(() => splitWordForORP(this.word()));
}
