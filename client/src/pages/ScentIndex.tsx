import { useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import StorefrontLayout from "@/components/StorefrontLayout";
import { stockForSize, useProducts } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { recommendScent } from "@/lib/scent-matcher";

const steps = [
  {
    title: "What do you want to leave in the air?",
    options: ["Fresh", "Soft", "Magnetic", "Grounded"],
  },
  {
    title: "When will you wear it most?",
    options: ["Everyday", "After dark", "Slow mornings", "A special occasion"],
  },
  {
    title: "How close should it sit?",
    options: [
      "Skin-close",
      "A quiet trail",
      "Make an entrance",
      "Let it linger",
    ],
  },
];

export default function ScentIndex() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [, setLocation] = useLocation();
  const { addItem } = useCart();
  const { products, isLoading, isError, refetch } = useProducts();
  const complete = step >= steps.length;
  const recommendation = complete
    ? recommendScent(products, {
        mood: answers[0],
        moment: answers[1],
        intensity: answers[2],
      })
    : undefined;

  const select = (value: string) => {
    setAnswers(current => [...current, value]);
    setStep(current => current + 1);
  };
  const restart = () => {
    setStep(0);
    setAnswers([]);
  };
  const tryRecommendation = () => {
    if (!recommendation) return;
    const size = recommendation.sizes[0];
    if (
      !size ||
      stockForSize(recommendation, size) === 0 ||
      !addItem(recommendation, size)
    ) {
      toast.error("This fragrance is currently out of stock.");
      return;
    }
    toast.success(`${recommendation.name} added to your bag.`);
    setLocation("/cart");
  };

  return (
    <StorefrontLayout
      eyebrow="Discovery"
      title="Find the one that feels like you."
    >
      <section className="container pb-14">
        <div className="grid gap-6 md:grid-cols-[.8fr_1.2fr] md:gap-8">
          <div className="rounded-2xl border border-black/[0.07] bg-white p-6 sm:p-8">
            <div className="eyebrow">A three-step edit</div>
            <h2 className="mt-2 font-serif text-2xl leading-snug sm:text-3xl">
              Start with a mood, a moment and an intensity.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#7a746a]">
              We will match you with a composition worth wearing in — no
              guesswork, just a scent that fits.
            </p>
            <div
              className="mt-8 flex gap-1.5"
              aria-label={`Step ${Math.min(step + 1, 3)} of 3`}
            >
              {steps.map((_, index) => (
                <span
                  key={index}
                  className={`h-1 rounded-full transition-all ${
                    index < step
                      ? "w-10 bg-[#a4824e]"
                      : index === step
                        ? "w-10 bg-[#d8c39c]"
                        : "w-5 bg-black/10"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-black/[0.07] bg-[#faf8f3] p-5 sm:p-7 lg:p-8">
            {!complete ? (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-[.13em] text-[#a39a8c]">
                  Step 0{step + 1} / 03
                </div>
                <h2 className="mt-2 max-w-xl font-serif text-2xl leading-snug sm:text-3xl">
                  {steps[step].title}
                </h2>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  {steps[step].options.map(option => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => select(option)}
                      className="flex min-h-20 items-end justify-between rounded-lg border border-black/[0.08] bg-white p-3.5 text-left text-sm font-medium transition-colors hover:border-[#b08c4f] hover:bg-[#fbf7ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b7c4b]"
                    >
                      {option}
                      <ArrowRight size={14} className="text-[#a39a8c]" />
                    </button>
                  ))}
                </div>
              </>
            ) : recommendation ? (
              <>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.13em] text-[#8a7351]">
                  Your match is in <Sparkles size={13} />
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={recommendation.image}
                    alt={`${recommendation.brand} ${recommendation.name}`}
                    className="h-28 w-24 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <div>
                    <div className="text-[10px] uppercase tracking-[.12em] text-[#8a7351]">
                      {recommendation.brand}
                    </div>
                    <h2 className="mt-0.5 font-serif text-3xl">
                      {recommendation.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#7a746a]">
                      {recommendation.notes}
                    </p>
                  </div>
                </div>
                <div className="mt-7 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={tryRecommendation}
                    className="primary-button dark"
                  >
                    Try this scent <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={restart}
                    className="secondary-button"
                  >
                    Start over
                  </button>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-[11px] text-[#8a8378]">
                  <Check size={12} className="text-[#a4824e]" /> Based on your
                  mood, moment and intensity
                </div>
              </>
            ) : (
              <div role="status" className="py-6">
                <h2 className="font-serif text-2xl">
                  {isLoading
                    ? "Finding your match…"
                    : isError
                      ? "The scent edit is unavailable."
                      : "No fragrances are listed right now."}
                </h2>
                {isError && (
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-4 text-xs font-semibold text-[#8a7351] underline underline-offset-4"
                  >
                    Try again
                  </button>
                )}
                <button
                  type="button"
                  onClick={restart}
                  className="ml-4 mt-4 text-xs font-semibold text-[#5f5a51] underline underline-offset-4"
                >
                  Restart finder
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
