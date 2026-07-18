import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Card } from "@/components/ui/Card";
import { Lock, Eye, ShieldCheck, Database, HelpCircle } from "lucide-react";

export const metadata = {
  title: "Privacy Policy - Pack Movies Hub",
  description: "Read the Privacy Policy for Pack Movies Hub. Learn about how we handle user privacy, cookie collection, and third-party advertising scripts.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-28 flex-grow space-y-10">
        {/* Title Heading */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-4 text-glow flex items-center gap-3">
            <Lock className="w-8 h-8 text-gold" /> Privacy Policy
          </h1>
          <p className="text-sm text-stone-400 max-w-2xl pl-5">
            Your privacy is of extreme importance to us. This document details the types of information recorded by Pack Movies Hub and how it is used.
          </p>
        </div>

        {/* Content Card */}
        <Card className="bg-secondary/10 border-border/40 backdrop-blur-md p-6 sm:p-8 space-y-8">
          
          {/* Section 1: Consent */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <ShieldCheck className="w-5 h-5 text-gold" /> 1. General Consent
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              By using our website, you hereby consent to our Privacy Policy and agree to its terms. If you do not agree with any of the terms outlined in this document, please cease using this portal immediately.
            </p>
          </section>

          {/* Section 2: Log Files */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <Database className="w-5 h-5 text-gold" /> 2. Log Files & Server Logs
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              Pack Movies Hub follows a standard procedure of using log files. These files log visitors when they visit websites. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and optionally the number of clicks. 
            </p>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              These details are not linked to any information that is personally identifiable. The purpose of this data is for analyzing trends, administering the site, tracking users&rsquo; movement on the website, and gathering demographic statistics.
            </p>
          </section>

          {/* Section 3: Cookies and Ad Networks */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <Eye className="w-5 h-5 text-gold" /> 3. Cookies, Web Beacons, and Advertisers
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              Like any other website, Pack Movies Hub uses &ldquo;cookies&rdquo;. These cookies are used to store information including visitors&rsquo; preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users&rsquo; experience by customizing our web page content based on visitors&rsquo; browser type and/or other information.
            </p>
            
            <div className="bg-stone-950/65 border border-border/60 rounded-xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-gold" /> Third-party Ad Networks & Scripts
              </h3>
              <p className="text-stone-400 text-xs leading-relaxed font-light">
                Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on Pack Movies Hub, which are sent directly to users&rsquo; browsers. They automatically receive your IP address when this occurs. 
              </p>
              <p className="text-stone-400 text-xs leading-relaxed font-light">
                These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit. Note that Pack Movies Hub has no access to or control over these cookies that are used by third-party advertisers.
              </p>
            </div>
          </section>

          {/* Section 4: Privacy Rights */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <Lock className="w-5 h-5 text-gold" /> 4. GDPR & CCPA Data Protection Rights
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              We want to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-stone-300 text-sm font-light">
              <li><strong>The right to access</strong> – You have the right to request copies of your personal data stored by us.</li>
              <li><strong>The right to rectification</strong> – You have the right to request that we correct any information you believe is inaccurate.</li>
              <li><strong>The right to erasure</strong> – You have the right to request that we erase your personal data, under certain conditions.</li>
              <li><strong>The right to restrict processing</strong> – You have the right to request that we restrict the processing of your personal data, under certain conditions.</li>
            </ul>
          </section>

          {/* Section 5: Children's Information */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <ShieldCheck className="w-5 h-5 text-gold" /> 5. Children&rsquo;s Protection
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity. 
              Pack Movies Hub does not knowingly collect any Personal Identifiable Information from children under the age of 13.
            </p>
          </section>

        </Card>
      </main>

      <Footer />
    </div>
  );
}
