export type FontCategory =
  | 'Sans'
  | 'Serif'
  | 'Display'
  | 'Mono'
  | 'Script'
  | 'Accessible';

export interface FontCatalogItem {
  label: string;
  value: string;
  category: FontCategory;
  googleFamily?: string; // Loaded lazily on demand when selected or hovered
}

export const FONT_CATEGORIES: FontCategory[] = [
  'Sans',
  'Serif',
  'Display',
  'Mono',
  'Script',
  'Accessible',
];

export const FONT_CATALOG: FontCatalogItem[] = [
  // Sans
  { label: 'DM Sans', value: '"DM Sans", system-ui, sans-serif', category: 'Sans' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif', category: 'Sans' },
  { label: 'IBM Plex Sans', value: '"IBM Plex Sans", system-ui, sans-serif', category: 'Sans', googleFamily: 'IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400' },
  { label: 'Manrope', value: '"Manrope", system-ui, sans-serif', category: 'Sans', googleFamily: 'Manrope:wght@400;500;600;700' },
  { label: 'Work Sans', value: '"Work Sans", system-ui, sans-serif', category: 'Sans', googleFamily: 'Work+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400' },
  { label: 'Outfit', value: '"Outfit", system-ui, sans-serif', category: 'Sans', googleFamily: 'Outfit:wght@400;500;600;700' },
  { label: 'Nunito Sans', value: '"Nunito Sans", system-ui, sans-serif', category: 'Sans', googleFamily: 'Nunito+Sans:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Lato', value: '"Lato", system-ui, sans-serif', category: 'Sans', googleFamily: 'Lato:ital,wght@0,400;0,700;1,400' },
  { label: 'Open Sans', value: '"Open Sans", system-ui, sans-serif', category: 'Sans', googleFamily: 'Open+Sans:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Source Sans 3', value: '"Source Sans 3", system-ui, sans-serif', category: 'Sans', googleFamily: 'Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Montserrat', value: '"Montserrat", system-ui, sans-serif', category: 'Sans', googleFamily: 'Montserrat:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Poppins', value: '"Poppins", system-ui, sans-serif', category: 'Sans', googleFamily: 'Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400' },
  { label: 'Rubik', value: '"Rubik", system-ui, sans-serif', category: 'Sans', googleFamily: 'Rubik:ital,wght@0,400;0,500;0,600;0,700;1,400' },
  { label: 'Raleway', value: '"Raleway", system-ui, sans-serif', category: 'Sans', googleFamily: 'Raleway:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif', category: 'Sans' },

  // Serif
  { label: 'Lora', value: '"Lora", Georgia, serif', category: 'Serif' },
  { label: 'Source Serif 4', value: '"Source Serif 4", Georgia, serif', category: 'Serif' },
  { label: 'Merriweather', value: '"Merriweather", Georgia, serif', category: 'Serif', googleFamily: 'Merriweather:ital,wght@0,400;0,700;1,400' },
  { label: 'EB Garamond', value: '"EB Garamond", Georgia, serif', category: 'Serif', googleFamily: 'EB+Garamond:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Libre Baskerville', value: '"Libre Baskerville", Georgia, serif', category: 'Serif', googleFamily: 'Libre+Baskerville:ital,wght@0,400;0,700;1,400' },
  { label: 'Crimson Pro', value: '"Crimson Pro", Georgia, serif', category: 'Serif', googleFamily: 'Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Spectral', value: '"Spectral", Georgia, serif', category: 'Serif', googleFamily: 'Spectral:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'PT Serif', value: '"PT Serif", Georgia, serif', category: 'Serif', googleFamily: 'PT+Serif:ital,wght@0,400;0,700;1,400' },
  { label: 'Cormorant Garamond', value: '"Cormorant Garamond", Georgia, serif', category: 'Serif', googleFamily: 'Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Vollkorn', value: '"Vollkorn", Georgia, serif', category: 'Serif', googleFamily: 'Vollkorn:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Georgia', value: 'Georgia, serif', category: 'Serif' },
  { label: 'Palatino', value: '"Palatino Linotype", "Book Antiqua", Palatino, serif', category: 'Serif' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif', category: 'Serif' },

  // Display & Slab
  { label: 'Playfair Display', value: '"Playfair Display", Georgia, serif', category: 'Display', googleFamily: 'Playfair+Display:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Fraunces', value: '"Fraunces", Georgia, serif', category: 'Display', googleFamily: 'Fraunces:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Archivo', value: '"Archivo", system-ui, sans-serif', category: 'Display', googleFamily: 'Archivo:wght@400;600;700' },
  { label: 'Oswald', value: '"Oswald", system-ui, sans-serif', category: 'Display', googleFamily: 'Oswald:wght@400;500;600;700' },
  { label: 'Bitter', value: '"Bitter", Georgia, serif', category: 'Display', googleFamily: 'Bitter:ital,wght@0,400;0,600;0,700;1,400' },
  { label: 'Zilla Slab', value: '"Zilla Slab", Georgia, serif', category: 'Display', googleFamily: 'Zilla+Slab:ital,wght@0,400;0,600;0,700;1,400' },

  // Monospace
  { label: 'JetBrains Mono', value: '"JetBrains Mono", ui-monospace, monospace', category: 'Mono' },
  { label: 'IBM Plex Mono', value: '"IBM Plex Mono", ui-monospace, monospace', category: 'Mono', googleFamily: 'IBM+Plex+Mono:wght@400;500;600' },
  { label: 'Fira Code', value: '"Fira Code", ui-monospace, monospace', category: 'Mono', googleFamily: 'Fira+Code:wght@400;500;600' },
  { label: 'Source Code Pro', value: '"Source Code Pro", ui-monospace, monospace', category: 'Mono', googleFamily: 'Source+Code+Pro:wght@400;500;600' },
  { label: 'Space Mono', value: '"Space Mono", ui-monospace, monospace', category: 'Mono', googleFamily: 'Space+Mono:wght@400;700' },
  { label: 'Courier New', value: '"Courier New", Courier, monospace', category: 'Mono' },

  // Script & Handwriting
  { label: 'Caveat', value: '"Caveat", cursive', category: 'Script', googleFamily: 'Caveat:wght@400;600;700' },
  { label: 'Dancing Script', value: '"Dancing Script", cursive', category: 'Script', googleFamily: 'Dancing+Script:wght@400;600;700' },
  { label: 'Kalam', value: '"Kalam", cursive', category: 'Script', googleFamily: 'Kalam:wght@400;700' },

  // Accessibility
  { label: 'Atkinson Hyperlegible', value: '"Atkinson Hyperlegible", system-ui, sans-serif', category: 'Accessible', googleFamily: 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400' },
  { label: 'Lexend', value: '"Lexend", system-ui, sans-serif', category: 'Accessible', googleFamily: 'Lexend:wght@400;500;600;700' },
];

const loadedFonts = new Set<string>();

export function ensureFontLoaded(fontLabelOrValue: string): void {
  if (typeof document === 'undefined') return;
  const match = FONT_CATALOG.find(
    (f) => f.label === fontLabelOrValue || f.value === fontLabelOrValue,
  );
  if (!match || !match.googleFamily || loadedFonts.has(match.label)) return;
  loadedFonts.add(match.label);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${match.googleFamily}&display=swap`;
  link.setAttribute('data-folio-font', match.label);
  document.head.appendChild(link);
}

export function loadFontsForDocument(content: unknown): void {
  if (!content) return;
  const text = JSON.stringify(content);
  for (const font of FONT_CATALOG) {
    if (font.googleFamily && text.includes(font.label)) {
      ensureFontLoaded(font.label);
    }
  }
}
