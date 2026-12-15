import '../../lib/mr-logo.js';

/**
 * MR monogrammasi — animatsiyali, interaktiv <mr-logo> web component.
 * Yo'llar bo'ylab signal oqadi, sichqonchaga qarab buriladi, bosilganda "kompilyatsiya" effekti.
 */
export function MrLogo({ size = 36 }: { size?: number }) {
  return <mr-logo size={size} aria-hidden="true" class="block shrink-0" />;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'mr-logo': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        size?: number | string;
        wordmark?: boolean | '';
        class?: string;
      };
    }
  }
}
