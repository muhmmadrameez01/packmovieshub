"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Film, Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Footer() {
  const [email, setEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-background border-t border-border mt-auto pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2 select-none">
              <div className="relative h-14 w-48 flex items-center">
                <Image
                  src="/logo.png"
                  alt="Pack Movies Hub Logo"
                  fill
                  sizes="(max-width: 768px) 180px, 192px"
                  className="object-contain"
                  priority
                />
              </div>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Pack Movies Hub is a premium digital portal to download and explore high-definition movies, TV shows, and anime series. All links are gathered from public domains.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">Portal Navigation</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/movies" className="hover:text-gold transition-colors">All Movies</Link></li>
              <li><Link href="/tv-shows" className="hover:text-gold transition-colors">TV Series</Link></li>
              <li><Link href="/anime" className="hover:text-gold transition-colors">Anime Portal</Link></li>
              <li><Link href="/blogs" className="hover:text-gold transition-colors">Latest News & Blogs</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">Legal & Support</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/dmca" className="hover:text-gold transition-colors">DMCA Disclaimer</Link></li>
              <li><Link href="/privacy" className="hover:text-gold transition-colors">Privacy Policy</Link></li>
              <li><Link href="/contact" className="hover:text-gold transition-colors">Contact Support</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-gold transition-colors">Sitemap XML</Link></li>
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-foreground">Pack Movies Hub Newsletter</h4>
            <p className="text-xs text-muted-foreground">
              Subscribe to get notified about new movie uploads and blog posts instantly.
            </p>
            {subscribed ? (
              <p className="text-xs text-gold font-medium">Thank you for subscribing!</p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="email"
                    required
                    placeholder="Enter email..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-secondary/60 border border-border/80 rounded-md py-2 pl-3 pr-8 text-xs w-full focus:outline-none focus:border-gold placeholder:text-muted"
                  />
                  <Mail className="w-3.5 h-3.5 text-muted absolute right-2.5 top-2.5" />
                </div>
                <Button type="submit" variant="primary" size="sm" className="px-3">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border/30 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Pack Movies Hub Portal. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <a href="#" className="hover:text-gold transition-colors">Facebook</a>
            <a href="#" className="hover:text-gold transition-colors">Twitter</a>
            <a href="#" className="hover:text-gold transition-colors">Telegram Channel</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
