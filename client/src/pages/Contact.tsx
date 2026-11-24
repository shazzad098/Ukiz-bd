import { useState } from "react";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import StorefrontLayout from "@/components/StorefrontLayout";
import { usePublicSettings } from "@/lib/settings";
import { SOCIAL_LINKS } from "@/lib/social";
import { trpc } from "@/lib/trpc";

function TikTokIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.6 3c.4 2.2 1.9 3.7 4.4 3.9v3c-1.7 0-3.2-.5-4.4-1.4v6.6c0 3.9-2.7 6.4-6.2 6.4-3.4 0-6-2.6-6-6s2.7-6 6.1-6c.3 0 .7 0 1 .1v3.2c-.3-.1-.6-.2-1-.2-1.7 0-2.9 1.2-2.9 2.9s1.3 2.9 2.9 2.9c1.7 0 3-1.3 3-3.2V3h3.1Z" />
    </svg>
  );
}

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const { supportEmail } = usePublicSettings();
  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
      toast.success("Your note has been sent.");
    },
    onError: error => toast.error(error.message),
  });
  return (
    <StorefrontLayout eyebrow="Contact" title="Let's talk scent.">
      <section className="container pb-14">
        <div className="grid gap-6 md:grid-cols-[.8fr_1.2fr] lg:gap-8">
          <div className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-7">
            <div className="eyebrow">We are here</div>
            <div className="mt-5 grid gap-5">
              {[
                {
                  icon: Mail,
                  label: "Email",
                  value: supportEmail,
                  href: `mailto:${supportEmail}`,
                },
                {
                  icon: MessageCircle,
                  label: "WhatsApp",
                  value: "Chat with us",
                  href: SOCIAL_LINKS.whatsapp,
                },
                {
                  icon: Facebook,
                  label: "Facebook",
                  value: "Follow on Facebook",
                  href: SOCIAL_LINKS.facebook,
                },
                {
                  icon: Instagram,
                  label: "Instagram",
                  value: "@ukiz_bd",
                  href: SOCIAL_LINKS.instagram,
                },
                {
                  icon: null,
                  label: "TikTok",
                  value: "@ukiz_bd",
                  href: SOCIAL_LINKS.tiktok,
                },
              ].map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex gap-3">
                  <span className="mt-0.5 text-[#a4824e]">
                    {Icon ? <Icon size={17} /> : <TikTokIcon size={17} />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-[#a39a8c]">{label}</div>
                    <a
                      href={href}
                      target={href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noreferrer"
                      className="mt-0.5 block truncate text-sm text-[#5f5a51] hover:text-[#171613] hover:underline"
                    >
                      {value}
                    </a>
                  </div>
                </div>
              ))}
              <div className="flex gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-[#a4824e]" />
                <div>
                  <div className="text-xs text-[#a39a8c]">Studio</div>
                  <p className="mt-0.5 text-sm text-[#5f5a51]">
                    By appointment / Gulshan 2, Dhaka
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 border-t border-black/[0.07] pt-4 text-[11px] text-[#a39a8c]">
              Usually replies within 24 hours.
            </div>
          </div>

          <form
            onSubmit={event => {
              event.preventDefault();
              submitContact.mutate({ name, email, message });
            }}
            className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-7 md:p-8"
          >
            <div className="eyebrow">Send a note</div>
            <h2 className="mt-2 font-serif text-2xl">How can we help?</h2>
            <div className="mt-5 grid gap-4">
              <label className="store-label">
                Your name
                <input
                  required
                  autoComplete="name"
                  value={name}
                  onChange={event => {
                    setName(event.target.value);
                    setSent(false);
                  }}
                  placeholder="Your name"
                  className="store-input normal-case tracking-normal"
                />
              </label>
              <label className="store-label">
                Email address
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={event => {
                    setEmail(event.target.value);
                    setSent(false);
                  }}
                  placeholder="you@example.com"
                  className="store-input normal-case tracking-normal"
                />
              </label>
              <label className="store-label">
                Message
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={event => {
                    setMessage(event.target.value);
                    setSent(false);
                  }}
                  className="store-input resize-none normal-case tracking-normal"
                  placeholder="Tell us what is on your mind..."
                />
              </label>
              <button
                disabled={submitContact.isPending}
                className="primary-button dark mt-1 w-fit disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitContact.isPending
                  ? "Sending..."
                  : sent
                    ? "Sent — thank you"
                    : "Send your note"}{" "}
                <ArrowRight size={14} />
              </button>
            </div>
          </form>
        </div>
      </section>
    </StorefrontLayout>
  );
}
