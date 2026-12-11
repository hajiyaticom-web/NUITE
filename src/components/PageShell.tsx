import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-14 text-center md:pt-20">
      {eyebrow && <p className="eyebrow mb-4 text-muted-foreground">{eyebrow}</p>}
      <h1 className="text-4xl leading-tight md:text-6xl">{title}</h1>
      {intro && <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">{intro}</p>}
    </div>
  );
}

export type TextSection = { heading: string; body: string[] };

/** Long-form text page (legal, shipping, FAQ). */
export function TextPage({
  eyebrow,
  title,
  intro,
  sections,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  sections: TextSection[];
  children?: ReactNode;
}) {
  return (
    <div>
      <PageHeader title={title} {...(eyebrow ? { eyebrow } : {})} {...(intro ? { intro } : {})} />
      <div className="mx-auto max-w-2xl space-y-10 px-4 pb-24">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-2xl">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-muted-foreground">
                {p}
              </p>
            ))}
          </section>
        ))}
        {children}
      </div>
    </div>
  );
}
