import type { ComponentPropsWithoutRef } from 'react';

export default function DetectorInputLink(props: ComponentPropsWithoutRef<'a'>) {
  return (
    <a {...props} href="#detector-input" onClick={(event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const editor = document.getElementById('detector-input');
      if (!editor) return;
      event.preventDefault();
      editor.focus({ preventScroll: true });
      editor.scrollIntoView({ block: 'center', behavior: 'instant' });
    }} />
  );
}
