"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Film, Lock, Mail } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setError("Invalid email address or password combination.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background glow design */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      {/* Login Card */}
      <div className="max-w-md w-full relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center space-x-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gold to-accent flex items-center justify-center shadow-lg shadow-gold/20">
              <Film className="w-5 h-5 text-stone-900" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-gold via-accent to-white bg-clip-text text-transparent tracking-widest">
              PACK MOVIES HUB
            </span>
          </Link>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Admin Portal Sign In</h2>
        </div>

        <Card className="p-8 bg-secondary/10 border-border/40 backdrop-blur-md glow-gold">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs p-3 rounded-lg text-center font-medium">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-300 uppercase tracking-wide flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gold/80" /> Email Address
              </label>
              <Input
                type="email"
                required
                placeholder="admin@packmovieshub.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-300 uppercase tracking-wide flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gold/80" /> Password
              </label>
              <Input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" className="w-full justify-center font-bold text-stone-900 py-3" disabled={loading}>
                {loading ? "Authenticating..." : "Sign In to Admin Panel"}
              </Button>
            </div>
          </form>

          {/* Quick Info Credentials block */}
          <div className="mt-6 border-t border-border/30 pt-4 text-center">
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Default Admin Login for preview test:<br />
              <strong className="text-stone-300">admin@packmovieshub.com</strong> / <strong className="text-stone-300">AdminPassword123</strong>
            </p>
          </div>
        </Card>
      </div>

    </div>
  );
}
