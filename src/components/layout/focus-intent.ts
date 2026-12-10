/**
 * Lets a control say where focus should go after the navigation it starts,
 * instead of the default (the page `h1`, see RouteFocus):
 * - a CSS selector: focus that element once the new page is rendered;
 * - `null`: keep focus where it is (e.g. on the sort select).
 */
type FocusIntent = { selector: string | null };

let pending: FocusIntent | undefined;

export function setFocusIntent(selector: string | null) {
  pending = { selector };
}

export function consumeFocusIntent() {
  const intent = pending;
  pending = undefined;
  return intent;
}
