import { FormEvent, useState } from "react";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Link } from "wouter";
import StorefrontLayout from "@/components/StorefrontLayout";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useCustomer } from "@/lib/customer";
import { isBrowserSupabaseConfigured } from "@/lib/supabase";

function Shell({
  eyebrow,
  title,
  copy,
  children,
}: {
  eyebrow: string;
  title: string;
  copy: string;
  children: React.ReactNode;
}) {
  return (
    <StorefrontLayout eyebrow={eyebrow} title={title}>
      <section className="container pb-14">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.07] bg-white p-7 sm:p-8 md:p-10">
            <div className="eyebrow">Why sign in</div>
            <h2 className="mt-2 font-serif text-3xl leading-snug tracking-[-.02em]">
              Your bag, your wishlist, your orders — kept for you.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#7a746a]">
              {copy}
            </p>
            <div className="mt-7 grid gap-3 text-sm text-[#5f5a51]">
              <div className="flex gap-3">
                <Sparkles size={16} className="shrink-0 text-[#a4824e]" /> Your
                bag and wishlist are ready when you are
              </div>
              <div className="flex gap-3">
                <LockKeyhole size={16} className="shrink-0 text-[#a4824e]" />{" "}
                Secure, faster checkout
              </div>
              <div className="flex gap-3">
                <ShieldCheck size={16} className="shrink-0 text-[#a4824e]" />{" "}
                You stay signed in until you log out
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-black/[0.07] bg-white p-7 sm:p-8 md:p-10">
            {children}
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

const inputClass = "store-input";

export function SignIn() {
  const { login, loginPending } = useCustomer();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    login({ email: email.trim(), password });
  };
  return (
    <Shell
      eyebrow="Your space / 05"
      title="Welcome back."
      copy="Sign in to track your orders and check out securely. Your bag and wishlist work before sign-in, too."
    >
      <div className="eyebrow mb-4">Sign in</div>
      <h2 className="serif text-4xl">Good to see you.</h2>
      <form onSubmit={submit} className="mt-8 grid gap-6">
        <label className="grid gap-1 text-xs font-bold uppercase tracking-[.12em]">
          Email
          <span className="flex items-center gap-2">
            <Mail size={15} className="shrink-0 text-[#a4824e]" />
            <input
              required
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={inputClass}
            />
          </span>
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-[.12em]">
          Password
          <span className="flex items-center gap-2">
            <LockKeyhole size={15} className="shrink-0 text-[#a4824e]" />
            <input
              required
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={inputClass}
            />
          </span>
        </label>
        <button
          disabled={loginPending}
          className="primary-button dark mt-2 w-full disabled:opacity-50"
        >
          {loginPending ? "Signing in..." : "Sign in"} <ArrowRight size={14} />
        </button>
      </form>
      {isBrowserSupabaseConfigured() && (
        <div className="mt-7">
          <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
            <span className="h-px flex-1 bg-black/[0.07]" />
            <span>or continue with</span>
            <span className="h-px flex-1 bg-black/[0.07]" />
          </div>
          <GoogleSignInButton />
        </div>
      )}
      <p className="mt-6 text-center text-sm text-[#7a746a]">
        New to UKIZ-BD?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#171613] underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </Shell>
  );
}

export function SignUp() {
  const { signup, signupPending } = useCustomer();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    signup({
      name: name.trim(),
      email: email.trim(),
      password,
      phone: phone.trim() || undefined,
    });
  };
  return (
    <Shell
      eyebrow="Your space / 05"
      title="Join the house."
      copy="Create an account to track orders and check out securely. You can start a bag or wishlist before signing in."
    >
      <div className="eyebrow mb-4">Sign up</div>
      <h2 className="serif text-4xl">A minute, then all yours.</h2>
      <form onSubmit={submit} className="mt-8 grid gap-6">
        <label className="grid gap-1 text-xs font-bold uppercase tracking-[.12em]">
          Full name
          <span className="flex items-center gap-2">
            <User size={15} className="shrink-0 text-[#a4824e]" />
            <input
              required
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              className={inputClass}
            />
          </span>
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-[.12em]">
          Email
          <span className="flex items-center gap-2">
            <Mail size={15} className="shrink-0 text-[#a4824e]" />
            <input
              required
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={inputClass}
            />
          </span>
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-[.12em]">
          Phone{" "}
          <span className="font-normal normal-case tracking-normal text-[#a39b90]">
            (optional)
          </span>
          <input
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="grid gap-1 text-xs font-bold uppercase tracking-[.12em]">
          Password{" "}
          <span className="font-normal normal-case tracking-normal text-[#a39b90]">
            (min 8 characters)
          </span>
          <span className="flex items-center gap-2">
            <LockKeyhole size={15} className="shrink-0 text-[#a4824e]" />
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Choose a password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={inputClass}
            />
          </span>
        </label>
        <button
          disabled={signupPending}
          className="primary-button dark mt-2 w-full disabled:opacity-50"
        >
          {signupPending ? "Creating account..." : "Create account"}{" "}
          <ArrowRight size={14} />
        </button>
      </form>
      {isBrowserSupabaseConfigured() && (
        <div className="mt-7">
          <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
            <span className="h-px flex-1 bg-black/[0.07]" />
            <span>or continue with</span>
            <span className="h-px flex-1 bg-black/[0.07]" />
          </div>
          <GoogleSignInButton />
        </div>
      )}
      <p className="mt-6 text-center text-sm text-[#7a746a]">
        Already have an account?{" "}
        <Link
          href="/signin"
          className="font-semibold text-[#171613] underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </Shell>
  );
}
