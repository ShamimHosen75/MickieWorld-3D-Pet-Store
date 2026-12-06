import { Plus } from 'lucide-react';
import { faqs } from '../data/faqs';

export function Faqs() {
  return (
    <section id="faqs" aria-labelledby="faq-title" className="scroll-mt-20 py-20">
      <div className="wrap grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <div className="reveal">
          <p className="marker text-secondary">Good to know</p>
          <h2 id="faq-title" className="display mt-3 text-[clamp(1.9rem,4.5vw,3rem)]">
            Little questions.
            <br />
            <span className="editorial">Honest answers.</span>
          </h2>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-5 pr-8 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
