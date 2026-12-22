import type { ComponentPropsWithoutRef } from 'react';

export default function DetectorInputLink(props: ComponentPropsWithoutRef<'a'>) {
  return (
    <a {...props} href="#detector-input" onClick={(event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const editor = document.getElementById('detector-input');
      if (!editor) return;
      event.preventDefault();
      const focusEditor = () => {
        editor.focus({ preventScroll: true });
        editor.scrollIntoView({ block: 'center', behavior: 'instant' });
      };
      const textTab = document.getElementById('home-text-tab');
      if (textTab?.getAttribute('aria-pressed') === 'false') {
        textTab.click();
        textTab.scrollIntoView({ block: 'nearest', inline: 'start' });
        requestAnimationFrame(focusEditor);
      } else {
        focusEditor();
      }
    }} />
  );
}
