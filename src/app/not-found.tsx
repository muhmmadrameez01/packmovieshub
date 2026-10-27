import * as React from "react";
import Link from "next/link";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/Button";
import { Film } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow flex items-center justify-center py-24 px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-6 max-w-md bg-secondary/10 p-10 rounded-2xl border border-border/40 backdrop-blur-md glow-gold">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-accent flex items-center justify-center shadow-lg shadow-gold/20 mx-auto">
            <Film className="w-8 h-8 text-stone-900" />
          </div>
          
          <h1 className="text-5xl font-extrabold text-white tracking-wider text-glow">404</h1>
          <h2 className="text-xl font-bold text-stone-200 uppercase">Page Not Founds</h2>
          
          <p className="text-sm text-stone-400 font-light leading-relaxed">
            The cinematic content you are looking for has been removed, renamed, or is temporarily unavailable.
          </p>

          <div className="pt-4">
            <Link href="/">
              <Button variant="primary" size="md" className="font-bold text-stone-900 w-full justify-center">
                Return to Pack Movies Hub Home
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
