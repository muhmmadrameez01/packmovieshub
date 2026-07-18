import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { ShieldAlert, Mail, AlertTriangle, FileText, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "DMCA Copyright Disclaimer - Pack Movies Hub",
  description: "Pack Movies Hub respects intellectual property rights and complies with the Digital Millennium Copyright Act (DMCA). Learn how to file a copyright infringement notice.",
};

export default function DmcaPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-28 flex-grow space-y-10">
        {/* Title Heading */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-4 text-glow flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-gold" /> DMCA Copyright Policy
          </h1>
          <p className="text-sm text-stone-400 max-w-2xl pl-5">
            Pack Movies Hub is in compliance with 17 U.S.C. § 512 and the Digital Millennium Copyright Act (&ldquo;DMCA&rdquo;).
          </p>
        </div>

        {/* Content Card */}
        <Card className="bg-secondary/10 border-border/40 backdrop-blur-md p-6 sm:p-8 space-y-8">
          
          {/* Section 1: Intro */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <AlertTriangle className="w-5 h-5 text-gold" /> Digital Millennium Copyright Act Compliance
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              Pack Movies Hub is an online service provider as defined in the Digital Millennium Copyright Act. 
              We respect the intellectual property rights of others and expect our users to do the same. It is our policy to respond to clear notices of alleged copyright infringement that comply with the DMCA.
            </p>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              Please note that we do not host any of the media files (movies, TV shows, anime) shown on this website on our own servers. 
              All download links and embedded players are aggregated from third-party public file hosting domains and search platforms.
            </p>
          </section>

          {/* Section 2: Instructions for Copyright Owners */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-white uppercase flex items-center gap-2 border-b border-border/40 pb-2">
              <FileText className="w-5 h-5 text-gold" /> How to Submit a Infringement Notification
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed font-light">
              If you are a copyright owner or an authorized agent and believe that content indexed on our website infringes your copyrights, you may submit a written notification via email. Your notification must include the following information:
            </p>
            
            <ul className="space-y-3.5 pl-2 text-stone-300 text-sm font-light">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>A physical or electronic signature of a person authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>Identification of the copyrighted work claimed to have been infringed, or, if multiple copyrighted works at a single online site are covered by a single notification, a representative list of such works.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>Identification of the material that is claimed to be infringing or to be the subject of infringing activity and that is to be removed or access to which is to be disabled, including the exact URLs (links) to the infringing pages on our site.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>Information reasonably sufficient to permit us to contact you, such as an address, telephone number, and, if available, an electronic mail address.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>A statement that you have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                <span>A statement that the information in the notification is accurate, and under penalty of perjury, that you are authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.</span>
              </li>
            </ul>
          </section>

          {/* Section 3: Contact details */}
          <section className="bg-stone-950/65 border border-border/60 rounded-xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Mail className="w-4.5 h-4.5 text-gold" /> Dedicated DMCA Takedown Contact
            </h3>
            <p className="text-stone-400 text-xs leading-relaxed font-light">
              Send copyright complaints directly to our legal team email. We aim to review and process valid complaints within **24 to 48 hours** of receipt.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 bg-secondary/30 px-3.5 py-2 rounded-lg text-gold font-mono text-sm border border-border/30 hover:border-gold/30 transition-all select-all">
                dmca@packmovieshub.com
              </span>
            </div>
          </section>

        </Card>
      </main>

      <Footer />
    </div>
  );
}
