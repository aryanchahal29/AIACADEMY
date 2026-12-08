import { ACADEMY_CONFIG } from "@/config/academy";

export function ToolsMarquee() {
  const items = ACADEMY_CONFIG.toolsMarquee.items;

  return (
    <section
      aria-label="Tools and technologies taught"
      className="marquee-wrapper relative overflow-hidden border-y border-[var(--surface-border)] py-6"
    >
      <div className="mx-auto mb-3 max-w-7xl px-5 sm:px-8">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--surface-muted)] uppercase">
          {ACADEMY_CONFIG.toolsMarquee.label}
        </p>
      </div>

      <div className="relative overflow-hidden">
        <div className="animate-marquee items-center gap-8 px-4">
          {[...items, ...items].map((tool, index) => (
            <div
              key={`${tool}-${index}`}
              className="flex shrink-0 items-center gap-8"
              aria-hidden={index >= items.length}
            >
              <span className="font-serif text-2xl tracking-tight text-[var(--surface-fg)] sm:text-3xl">
                {tool}
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#D4FF3F]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
