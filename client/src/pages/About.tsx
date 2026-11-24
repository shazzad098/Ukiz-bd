import { ArrowRight, BadgeCheck, Droplets, PackageCheck } from "lucide-react";
import { Link } from "wouter";
import StorefrontLayout from "@/components/StorefrontLayout";

export default function About() {
  return (
    <StorefrontLayout eyebrow="The house" title="Try before you commit.">
      <section className="container pb-14">
        <div className="grid gap-6 md:grid-cols-2 md:items-stretch">
          <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#e9e3d7]">
            <img
              src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=88"
              alt="UKIZ-BD fragrance atelier"
              className="h-full min-h-[320px] w-full object-cover md:min-h-[440px]"
            />
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-white p-6 sm:p-8 md:p-10">
            <div>
              <div className="eyebrow">Who we are</div>
              <h2 className="mt-2 font-serif text-3xl leading-[1.1] tracking-[-.025em] sm:text-4xl">
                An online perfume decant shop in Bangladesh.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#7a746a]">
                UKIZ-BD offers authentic Middle-Eastern, designer &amp; niche
                fragrances in smaller trial sizes. Everyone deserves to smell
                exceptional — without gambling on a full bottle.
              </p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#7a746a]">
                We source original, authentic designer and niche fragrances and
                decant them into precise 3ml, 5ml, 10ml and 15ml sizes — just
                the fragrances you love, matched to your personality.
              </p>
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-black/[0.07] pt-4 text-[10px] uppercase tracking-[.12em] text-[#a39a8c]">
              <span>Dhaka / Bangladesh</span>
              <span>Est. 2026</span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 py-12 md:grid-cols-3 md:py-16">
          <div className="border-t border-black/[0.08] pt-4">
            <div className="eyebrow">01 / 100% Original</div>
            <h3 className="mt-2 font-serif text-2xl">
              No fakes, no imitations.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#7a746a]">
              100% original juice, sourced from authentic bottles. What reaches
              you is exactly what the house created.
            </p>
          </div>
          <div className="border-t border-black/[0.08] pt-4">
            <div className="eyebrow">02 / Precise decants</div>
            <h3 className="mt-2 font-serif text-2xl">
              3ml · 5ml · 10ml · 15ml.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#7a746a]">
              Every decant is filled fresh, measured precisely and sealed
              carefully — then delivered with care to your doorstep.
            </p>
          </div>
          <div className="border-t border-black/[0.08] pt-4">
            <div className="eyebrow">03 / Try first</div>
            <h3 className="mt-2 font-serif text-2xl">Find your favourite.</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#7a746a]">
              Live with a scent before you commit to the full bottle. Discover
              your favourite fragrance through UKIZ-BD.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              icon: BadgeCheck,
              title: "Authentic, always",
              copy: "Middle-Eastern, designer & niche — original juice only.",
            },
            {
              icon: Droplets,
              title: "Filled fresh",
              copy: "Decanted to order in 3ml, 5ml, 10ml and 15ml sizes.",
            },
            {
              icon: PackageCheck,
              title: "Sealed with care",
              copy: "Carefully sealed, packed and delivered nationwide from Dhaka.",
            },
          ].map(({ icon: Icon, title, copy }) => (
            <div
              key={title}
              className="flex gap-3 rounded-xl border border-black/[0.07] bg-white p-5"
            >
              <Icon size={18} className="mt-0.5 shrink-0 text-[#a4824e]" />
              <div>
                <div className="text-sm font-semibold">{title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#7a746a]">
                  {copy}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 border-y border-black/[0.07] py-10 md:py-12">
          <div className="grid gap-6 md:grid-cols-[.6fr_1.4fr] md:items-center">
            <div className="eyebrow">The invitation</div>
            <div>
              <p className="max-w-2xl font-serif text-2xl leading-snug tracking-[-.015em] md:text-3xl">
                “Find the scent that feels like it has always belonged to you.”
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/collection" className="primary-button dark">
                  Shop decants <ArrowRight size={14} />
                </Link>
                <Link href="/finder" className="secondary-button">
                  Find your scent
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
