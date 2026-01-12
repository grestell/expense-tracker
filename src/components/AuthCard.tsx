import * as React from "react";
import { supabase } from "../lib/supabase";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type Mode = "signIn" | "signUp";

export function AuthCard() {
  const [mode, setMode] = React.useState<Mode>("signIn");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email.trim() || !password) {
      setError("Inserisci email e password.");
      return;
    }

    setLoading(true);
    if (mode === "signIn") {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      setLoading(false);
      if (error) setError(error.message);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setMessage("Registrazione avvenuta. Se hai attivato la conferma email in Supabase, controlla la posta.");
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "signIn" ? "Accedi" : "Crea account"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={submit}>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              placeholder="nome@dominio.it"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "signIn" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              placeholder="••••••••"
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
          {message ? (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-800">
              {message}
            </div>
          ) : null}

          <Button type="submit" disabled={loading}>
            {loading ? "Attendi..." : mode === "signIn" ? "Accedi" : "Registrati"}
          </Button>

          <div className="text-sm text-zinc-600">
            {mode === "signIn" ? "Non hai un account?" : "Hai già un account?"}{" "}
            <button
              type="button"
              className="font-medium text-zinc-900 underline underline-offset-4"
              onClick={() => {
                setMode((m) => (m === "signIn" ? "signUp" : "signIn"));
                setError(null);
                setMessage(null);
              }}
              disabled={loading}
            >
              {mode === "signIn" ? "Registrati" : "Accedi"}
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
