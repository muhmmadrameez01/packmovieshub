"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Mail, MessageSquare, Clock, Send, CheckCircle2, User, HelpCircle } from "lucide-react";

export function ContactForm() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;

    setStatus("submitting");

    // Simulate submission delay
    setTimeout(() => {
      setStatus("success");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Left Info Panel (4 cols) */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white uppercase tracking-wide">
            Support Channels
          </h2>
          <p className="text-stone-400 text-sm leading-relaxed font-light">
            Need help with broken download links, requests, copyright claims, or partnership ideas? Get in touch with our helpdesk team.
          </p>
        </div>

        {/* Contact details cards */}
        <div className="space-y-4 pt-2">
          
          <div className="flex items-start gap-4 p-5 bg-secondary/15 border border-border/40 rounded-xl">
            <Mail className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Email Address</h4>
              <p className="text-stone-300 text-sm font-light select-all">support@packmovieshub.com</p>
              <p className="text-[10px] text-stone-500 font-light">For partnerships & general inquiries</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-secondary/15 border border-border/40 rounded-xl">
            <Clock className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Response Time</h4>
              <p className="text-stone-300 text-sm font-light">Within 24 Hours</p>
              <p className="text-[10px] text-stone-500 font-light">Average turnaround for support queries</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-secondary/15 border border-border/40 rounded-xl">
            <MessageSquare className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Telegram Channel</h4>
              <p className="text-stone-300 text-sm font-light">@PackMoviesHub_Portal</p>
              <p className="text-[10px] text-stone-500 font-light">Join for direct links & community chat</p>
            </div>
          </div>

        </div>
      </div>

      {/* Right Form Card (7 cols) */}
      <div className="lg:col-span-7">
        <Card className="bg-secondary/10 border-border/40 backdrop-blur-md p-6 sm:p-8 glow-gold">
          {status === "success" ? (
            <div className="py-12 flex flex-col items-center text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold flex items-center justify-center shadow-lg shadow-gold/15">
                <CheckCircle2 className="w-8 h-8 text-gold" />
              </div>
              <h3 className="text-xl font-bold text-white uppercase tracking-wide pt-2">
                Message Sent Successfully!
              </h3>
              <p className="text-stone-300 text-sm max-w-sm font-light leading-relaxed">
                Thank you for contacting Pack Movies Hub. Our support representative has received your ticket and will get back to you shortly.
              </p>
              <div className="pt-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setStatus("idle")}
                  className="font-semibold"
                >
                  Send Another Message
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h3 className="text-lg font-bold text-white uppercase border-b border-border/40 pb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-gold" /> Send a Message
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300 uppercase tracking-wide flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gold/80" /> Full Name
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="Enter name..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={status === "submitting"}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gold/80" /> Email Address
                  </label>
                  <Input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === "submitting"}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300 uppercase tracking-wide flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-gold/80" /> Subject
                </label>
                <Input
                  type="text"
                  required
                  placeholder="What is this regarding?"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={status === "submitting"}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-300 uppercase tracking-wide flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-gold/80" /> Message Details
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="Provide details about your query or request..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={status === "submitting"}
                  className="flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 resize-y"
                />
              </div>

              <div className="pt-2">
                <Button 
                  type="submit" 
                  variant="primary" 
                  className="w-full sm:w-auto font-bold text-stone-900 px-6 py-2.5 flex items-center gap-2"
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? (
                    <>Sending...</>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Send Message
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
