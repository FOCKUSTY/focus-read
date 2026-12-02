import { Component, EventEmitter, input, Input, Output } from "@angular/core";

@Component({
  selector: "read-input",
  templateUrl: "./read-input.html",
})
export class ReadInput {
  @Input({ required: true })
  public label!: string;

  @Input({ required: true })
  public value!: string;

  @Input({ required: true })
  public valueSuffix!: string;

  public min = input.required<number>();
  public max = input.required<number>();
  public step = input.required<number>();

  @Output()
  public input = new EventEmitter<InputEvent>();

  public onInput(event: InputEvent): void {
    this.input.emit(event);
  }
}
