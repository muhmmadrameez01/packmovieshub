import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { ContactForm } from "@/components/shared/ContactForm";
import { MessageSquare } from "lucide-react";

export const metadata = {
  title: "Contact Support - Pack Movies Hub",
  description: "Contact the support team at Pack Movies Hub. Send inquiries regarding broken download links, movie uploads, copyright claims, or system feedback.",
};

export default function ContactPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 flex-grow space-y-10">
        {/* Title Heading */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-4 text-glow flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-gold" /> Contact Support
          </h1>
          <p className="text-sm text-stone-400 max-w-2xl pl-5">
            Have questions or requests? Reach out to the Pack Movies Hub team and we will respond as soon as possible.
          </p>
        </div>

        {/* Contact Form Layout */}
        <ContactForm />
      </main>

      <Footer />
    </div>
  );
}
