import { h } from './dom';

export function openModal(content: HTMLElement, onClose?: () => void) {
  const close = () => {
    overlay.remove();
    onClose?.();
  };
  const overlay = h('div', { class: 'modal-overlay', onclick: (e: Event) => e.target === overlay && close() },
    h('div', { class: 'panel modal' }, content),
  );
  document.body.append(overlay);
  return close;
}

export function confirmModal(message: string, yes: string, no: string): Promise<boolean> {
  return new Promise((resolve) => {
    let answered = false;
    const answer = (value: boolean) => {
      answered = true;
      close();
      resolve(value);
    };
    const close = openModal(
      h('div', { class: 'stack' },
        h('p', { class: 'modal-text' }, message),
        h('div', { class: 'row' },
          h('button', { class: 'btn btn-ghost', onclick: () => answer(false) }, no),
          h('button', { class: 'btn btn-gold', onclick: () => answer(true) }, yes),
        ),
      ),
      () => !answered && resolve(false),
    );
  });
}
