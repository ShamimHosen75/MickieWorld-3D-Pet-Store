import { philosophyThemes } from '../config/chapters';

export function BrandStory() {
  return (
    <section id="story" aria-labelledby="story-title" className="py-24">
      <div className="wrap grid gap-12 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div className="reveal relative">
          <img src="/branding/logo-full.webp" alt="The MickieWorld logo: a happy ginger-and-white cat with a little bird" width={720} height={540} loading="lazy" className="w-full max-w-md mix-blend-multiply" />
        </div>
        <div>
          <p className="reveal marker text-secondary">Our philosophy</p>
          <h2 id="story-title" className="reveal display mt-3 text-[clamp(2rem,5vw,3.6rem)]" data-delay="60">
            A little care.
            <br />
            <span className="editorial">A lot of love.</span>
          </h2>
          <p className="reveal mt-6 max-w-xl leading-relaxed text-ink-soft" data-delay="120">
            At MickieWorld, we believe pets are more than companions. They are the little moments of joy that make our homes feel complete.
          </p>
          <p className="reveal mt-4 max-w-xl leading-relaxed text-ink-soft" data-delay="160">
            Our world brings together everyday essentials, thoughtful products, and a little extra love for every kind of pet.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {philosophyThemes.map((t, i) => (
              <li key={t.title} className="reveal rounded-xl border border-line bg-white/50 p-4" data-delay={200 + i * 60}>
                <p className="text-sm font-bold">{t.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{t.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
