import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup", "forgot"]).optional(),
  plan: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in — Vyapaar Cloud" },
      { name: "description", content: "Sign in to your Vyapaar Cloud account or start a 14-day business trial." },
      { property: "og:title", content: "Sign in — Vyapaar Cloud" },
      { property: "og:description", content: "Sign in to your Vyapaar Cloud account or start a 14-day business trial." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const mode = search.mode ?? "signin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (search.plan && typeof window !== "undefined") sessionStorage.setItem("vc_plan", search.plan);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/onboarding`, data: { full_name: fullName } },
        });
        if (error) throw error;
        if (!data.session) toast.success("Check your email to confirm your account.");
        else navigate({ to: "/onboarding" });
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Password reset link sent.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Sign in to your workspace";

  const stats = [
    { value: "2,400+", label: "Businesses onboarded" },
    { value: "99.95%", label: "Platform uptime" },
    { value: "ISO 27001", label: "Aligned data practices" },
  ];

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Corporate left panel */}
      <aside className="bg-ink text-ink-foreground flex w-full shrink-0 flex-col justify-between px-8 py-8 lg:w-[42%] lg:px-14 lg:py-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display text-lg font-bold tracking-tight">
            Vyapaar Cloud
          </Link>
          <span className="hidden rounded-full border border-white/20 px-3 py-1 text-xs text-ink-muted sm:block">
            Enterprise commerce platform
          </span>
        </div>

        <div className="my-10 lg:my-0">
          <p className="font-display text-3xl font-semibold leading-tight lg:text-4xl">
            The commerce operating system for serious retailers.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
            Multi-branch inventory, vendor management and subscription billing in one governed platform. Your
            data stays isolated, encrypted and always yours.
          </p>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="font-display text-xl font-semibold lg:text-2xl">{s.value}</dt>
                <dd className="mt-1 text-[11px] leading-snug text-ink-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-xs text-ink-muted">
          © {new Date().getFullYear()} Unbroken Technologies · <span className="hidden sm:inline">Bengaluru, India · </span>
          <Link to="/" className="underline-offset-4 hover:underline">Terms</Link>
          {" · "}
          <Link to="/" className="underline-offset-4 hover:underline">Privacy</Link>
        </p>
      </aside>

      {/* Form column */}
      <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 border-l-2 border-primary pl-4">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {mode === "signup" ? "14-day free trial · No card required" : mode === "forgot" ? "Account recovery" : "Account access"}
            </p>
            <h1 className="mt-2 text-2xl font-semibold lg:text-3xl">{title}</h1>
          </div>

          <form onSubmit={submit} className="space-y-5">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="name"
                    className="pl-9"
                    placeholder="e.g. Priya Sharma"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Business email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  className="pl-9"
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            {mode !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <Label htmlFor="password">Password</Label>
                  {mode === "signin" && (
                    <Link to="/auth" search={{ mode: "forgot" }} className="text-xs text-primary underline-offset-4 hover:underline">
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    className="pr-10 pl-9"
                    placeholder="••••••••"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    minLength={8}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === "signup" && (
                  <p className="text-xs text-muted-foreground">Minimum 8 characters.</p>
                )}
              </div>
            )}
            <Button className="w-full" size="lg" disabled={busy}>
              {busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
            </Button>
          </form>

          {mode === "signup" && (
            <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
              By creating an account you agree to our{" "}
              <Link to="/" className="text-foreground underline-offset-4 hover:underline">Terms of Service</Link> and{" "}
              <Link to="/" className="text-foreground underline-offset-4 hover:underline">Privacy Policy</Link>.
            </p>
          )}

          <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
            {mode === "signup" ? (
              <>Already have an account? <Link to="/auth" className="font-medium text-foreground underline-offset-4 hover:underline">Sign in</Link></>
            ) : (
              <>New to Vyapaar Cloud? <Link to="/auth" search={{ mode: "signup" }} className="font-medium text-foreground underline-offset-4 hover:underline">Start free trial</Link></>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
