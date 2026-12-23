// C4: classes dos botões do Lovable (shadcn), copiadas do HTML renderizado.
export const btnBase = 'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';
export const btnPadrao = `${btnBase} rounded-md bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2`;
export const btnPadraoLg = `${btnBase} bg-primary text-primary-foreground hover:bg-primary/90 h-11 rounded-md px-8`;
export const btnContorno = `${btnBase} border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 rounded-md`;
export const btnContornoLg = `${btnBase} border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 rounded-md px-8`;
export const btnBrancoLg = `${btnBase} h-11 rounded-md px-8 bg-white text-[hsl(38_72%_30%)] hover:bg-white/90`;
export const btnVazadoBrancoLg = `${btnBase} border bg-background hover:text-accent-foreground h-11 rounded-md px-8 border-white text-white hover:bg-white/10`;

/** Idioma curto usado pelo WhatsAppCta. */
export const idiomaCurto = (i: string) => (i === 'en-GB' ? 'en' : i === 'de-CH' ? 'de' : i);
