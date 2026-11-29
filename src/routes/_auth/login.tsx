import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { ROLE_DESCRIPTION, ROLE_LABEL, type Role } from "@/lib/roles";

/** One demo account per role (seeded server-side in `@/lib/auth`). */
const DEMO_LOGINS: { role: Role; email: string }[] = [
  { role: "agency", email: "agency@demo.my" },
  { role: "employer", email: "employer@demo.my" },
  { role: "jobseeker", email: "jobseeker@demo.my" },
];

const showDemoLogin =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_LOGIN === "true";

export const Route = createFileRoute("/_auth/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function signIn(credentials: { email: string; password: string }) {
    setLoading(true);
    setError(null);
    const { error } = await authClient.signIn.email(credentials);
    setLoading(false);
    if (error) {
      setError(error.message ?? "Unable to sign in.");
      return;
    }
    navigate({ to: "/" });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await signIn({ email, password });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <h1>Sign in</h1>
        </CardTitle>
        <CardDescription>
          Welcome back. Enter your credentials to continue.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="flex flex-col gap-4">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
        </CardContent>
        <CardFooter className="mt-4 flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
          {showDemoLogin ? (
            <fieldset className="flex w-full flex-col gap-2 border-t border-border pt-3">
              <legend className="mb-1 text-xs font-medium text-muted-foreground">
                Demo login — choose a view
              </legend>
              {DEMO_LOGINS.map(({ role, email }) => (
                <Button
                  key={role}
                  type="button"
                  variant="outline"
                  className="h-auto w-full flex-col items-start gap-0.5 py-2 text-left whitespace-normal"
                  disabled={loading}
                  onClick={() => signIn({ email, password: "password" })}
                >
                  <span className="font-medium">{ROLE_LABEL[role]}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {ROLE_DESCRIPTION[role]}
                  </span>
                </Button>
              ))}
            </fieldset>
          ) : null}
          <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
            <Link to="/register" className="text-foreground underline">
              Create account
            </Link>
            <Link to="/forgot-password" className="underline">
              Forgot password?
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
