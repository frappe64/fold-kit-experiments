import { Effect, Schema, Stream } from 'effect';
import { Component, Mount } from 'effect/ui';
import type { Html } from 'effect/ui/html';

// Let the browser acknowledge activation immediately while the parent processes the message.
const syncChecked = Mount.make(
  'ArchitectureSettingChecked',
  { args: { checked: Schema.Boolean } },
  (input: HTMLInputElement, _, changes) =>
    Stream.runForEach(changes, ({ checked }) =>
      Effect.sync(() => {
        input.checked = checked;
      }),
    ).pipe(Effect.map(() => Component.noop)),
);

export function settingCheckbox<M>(h: Html.H<M>, checked: boolean, changed: M, disabled = false) {
  return h.input
    .attr('type', 'checkbox')
    .attr('checked', checked ? '' : undefined)
    .disabled(disabled)
    .onMount(syncChecked({ checked }))
    .on('change', changed);
}
