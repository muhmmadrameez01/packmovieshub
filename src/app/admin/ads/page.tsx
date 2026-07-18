import * as React from "react";
import { db } from "@/lib/db";
import { saveAd, toggleAd, deleteAd } from "@/actions/ads";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdPosition } from "@prisma/client";
import { FolderPlus, Trash2, CheckCircle2, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

async function getAds() {
  try {
    const ads = await db.ad.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { ads, isFallback: false };
  } catch (error) {
    console.warn("Database offline. Generating mock ad units.");
    return {
      ads: [
        { id: "ad1", name: "Header Premium Banner", position: AdPosition.HEADER, code: "<!-- AD CODE GOES HERE -->", active: true },
        { id: "ad2", name: "Sticky Bottom Player Ad", position: AdPosition.STICKY, code: "<!-- STICKY BANNER CODE -->", active: false },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminAdsPage() {
  const { ads, isFallback } = await getAds();

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
          Ads Management
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Manage advertising units, target locations, embed JavaScript/HTML script tags, and toggle banners live.
        </p>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock ad units. Set up the database string in .env to display live entries.
        </div>
      )}

      {/* Ads Setup Form and Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Create new Ad slot (1/3 width) */}
        <Card className="lg:col-span-1 p-6 bg-secondary/15 border-border/40 space-y-4 h-fit">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            <FolderPlus className="w-4.5 h-4.5 text-gold" /> Setup Ad Slot
          </h3>
          
          <form action={async (formData: FormData) => {
            "use server";
            const name = formData.get("adName") as string;
            const position = formData.get("adPosition") as AdPosition;
            const code = formData.get("adCode") as string;

            if (name && position && code) {
              await saveAd({ name, position, code });
            }
          }} className="space-y-4 text-xs font-semibold">
            <div className="space-y-1">
              <label className="text-stone-300 uppercase">Ad Unit Name</label>
              <input
                type="text"
                name="adName"
                required
                placeholder="e.g. Popunder Ad Banner"
                className="w-full bg-input border border-border/80 rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold placeholder:text-muted"
              />
            </div>

            <div className="space-y-1">
              <label className="text-stone-300 uppercase">Target Position</label>
              <select
                name="adPosition"
                required
                className="w-full bg-secondary border border-border/80 rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
              >
                {Object.values(AdPosition).map((pos) => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-stone-300 uppercase">Script / Embed Code</label>
              <textarea
                name="adCode"
                required
                rows={5}
                placeholder="Paste HTML <script> or AdSense code..."
                className="w-full bg-input border border-border/80 rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold font-mono placeholder:text-muted"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full font-bold text-stone-900 justify-center py-2.5">
              Deploy Ad Slot
            </Button>
          </form>
        </Card>

        {/* Right Column: Display all configured slots (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          {ads.length > 0 ? (
            ads.map((ad) => (
              <Card key={ad.id} className="p-5 bg-secondary/10 border-border/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <h4 className="font-bold text-sm text-white">{ad.name}</h4>
                    <Badge variant="gold" className="text-[9px] uppercase tracking-wider py-0.5 px-2">
                      {ad.position}
                    </Badge>
                  </div>
                  
                  <div className="bg-stone-950/40 p-2.5 rounded border border-border/20 font-mono text-[10px] text-stone-400 max-w-lg overflow-x-auto truncate whitespace-nowrap">
                    {ad.code}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 self-end md:self-auto">
                  
                  {/* Status Toggle Action Button */}
                  <form action={async () => {
                    "use server";
                    await toggleAd(ad.id);
                  }}>
                    <Button
                      type="submit"
                      variant={ad.active ? "secondary" : "outline"}
                      size="sm"
                      className="gap-1 text-xs"
                    >
                      {ad.active ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Active
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-red-500" /> Inactive
                        </>
                      )}
                    </Button>
                  </form>

                  {/* Delete Action Button */}
                  <form action={async () => {
                    "use server";
                    await deleteAd(ad.id);
                  }}>
                    <Button type="submit" variant="danger" size="sm" className="p-2">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </form>

                </div>
              </Card>
            ))
          ) : (
            <p className="text-xs text-stone-500">No ad slots configured yet. Setup the first banner in the left form.</p>
          )}
        </div>

      </div>

    </div>
  );
}
