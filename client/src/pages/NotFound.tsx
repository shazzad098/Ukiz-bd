import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { Link } from "wouter";
import StorefrontLayout from "@/components/StorefrontLayout";

export default function NotFound() {
  return (
    <StorefrontLayout eyebrow="404" title="That scent trail ends here.">
      <section className="container pb-14">
        <div className="mx-auto max-w-2xl rounded-2xl border border-black/[0.07] bg-white p-8 text-center md:p-12">
          <div className="font-serif text-6xl leading-none text-[#d8c39c] sm:text-7xl">
            404
          </div>
          <h2 className="mt-5 font-serif text-2xl leading-snug sm:text-3xl">
            The page you're looking for has moved on.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#7a746a]">
            The link may be old, or the composition may no longer be in our
            edit. Let's find you something that is.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link href="/collection" className="primary-button dark">
              <Search size={14} /> Explore the edit
            </Link>
            <Link href="/" className="secondary-button">
              <ArrowLeft size={14} /> Back home
            </Link>
          </div>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7351] hover:text-[#171613]"
          >
            Need a hand? Contact us <ArrowRight size={13} />
          </Link>
        </div>
      </section>
    </StorefrontLayout>
  );
}
