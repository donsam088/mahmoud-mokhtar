// Icons come from the sprite at the top of index.html (Lucide, ISC licence).
export const icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// Every icon-only button carries its name for screen readers and as a hover hint.
export const name = (el, text) => { el.setAttribute('aria-label', text); el.title = text; };
