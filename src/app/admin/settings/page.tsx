import * as React from "react";
import { db } from "@/lib/db";
import { updateSettingsBatch } from "@/actions/settings";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Settings, ShieldCheck, Mail, Globe, Image as ImageIcon } from "lucide-react";

export const dynamic = "force-dynamic";

async function getSiteSettings() {
  try {
    const settings = await db.setting.findMany();
    return settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);
  } catch (error) {
    console.error("Database connection query failed error:", error);
    console.warn("Database offline. Using template configuration values.");
    return {
      site_name: "Pack Movies Hub",
      site_logo: "/logo.png",
      site_favicon: "/favicon.ico",
      analytics_id: "UA-PACKMOVIESHUB-X",
      smtp_host: "smtp.mailtrap.io",
      smtp_port: "2525",
      smtp_user: "smtp_user",
      smtp_pass: "smtp_password",
      smtp_from: "noreply@movies.com",
      maintenance_mode: "false",
    };
  }
}

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
          Site Configuration
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Manage general website settings, SMTP mail server credentials, analytics hooks, and toggle maintenance mode.
        </p>
      </div>

      <form action={async (formData: FormData) => {
        "use server";
        const site_name = formData.get("site_name") as string;
        const site_logo = formData.get("site_logo") as string;
        const site_favicon = formData.get("site_favicon") as string;
        const analytics_id = formData.get("analytics_id") as string;
        const smtp_host = formData.get("smtp_host") as string;
        const smtp_port = formData.get("smtp_port") as string;
        const smtp_user = formData.get("smtp_user") as string;
        const smtp_pass = formData.get("smtp_pass") as string;
        const smtp_from = formData.get("smtp_from") as string;
        const maintenance_mode = formData.get("maintenance_mode") as string || "false";

        await updateSettingsBatch({
          site_name,
          site_logo,
          site_favicon,
          analytics_id,
          smtp_host,
          smtp_port,
          smtp_user,
          smtp_pass,
          smtp_from,
          maintenance_mode,
        });
      }} className="space-y-6">

        {/* General Settings */}
        <Card className="p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            <Globe className="w-4.5 h-4.5 text-gold" /> General Site Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">Website Title</label>
              <Input name="site_name" defaultValue={settings.site_name} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">Google Analytics ID</label>
              <Input name="analytics_id" defaultValue={settings.analytics_id} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">Logo URL</label>
              <Input name="site_logo" defaultValue={settings.site_logo} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">Favicon URL</label>
              <Input name="site_favicon" defaultValue={settings.site_favicon} required />
            </div>
          </div>
        </Card>

        {/* SMTP Configuration */}
        <Card className="p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            <Mail className="w-4.5 h-4.5 text-gold" /> SMTP Mail Server Credentials
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">SMTP Host</label>
              <Input name="smtp_host" defaultValue={settings.smtp_host} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">SMTP Port</label>
              <Input name="smtp_port" defaultValue={settings.smtp_port} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">Sender Email Address (From)</label>
              <Input name="smtp_from" defaultValue={settings.smtp_from} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300 uppercase">SMTP Username</label>
              <Input name="smtp_user" defaultValue={settings.smtp_user} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-bold text-stone-300 uppercase">SMTP Password</label>
              <Input name="smtp_pass" type="password" defaultValue={settings.smtp_pass} />
            </div>
          </div>
        </Card>

        {/* Security & Maintenance mode */}
        <Card className="p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            <ShieldCheck className="w-4.5 h-4.5 text-gold" /> System Status & Maintenance Mode
          </h3>
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              name="maintenance_mode"
              value="true"
              defaultChecked={settings.maintenance_mode === "true"}
              className="w-4 h-4 rounded text-gold bg-input border-border focus:ring-gold"
              id="maintenance-toggle"
            />
            <label htmlFor="maintenance-toggle" className="text-xs font-semibold text-stone-300 select-none cursor-pointer">
              Enable maintenance mode (forces public users to a "Under Maintenance" placeholder screen)
            </label>
          </div>
        </Card>

        {/* Save button */}
        <div className="flex justify-end pt-4">
          <Button type="submit" variant="primary" size="lg" className="font-bold text-stone-900 px-12">
            Save System Configurations
          </Button>
        </div>
      </form>

    </div>
  );
}
