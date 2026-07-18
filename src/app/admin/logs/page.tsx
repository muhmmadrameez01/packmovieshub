import * as React from "react";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { ShieldCheck, Activity } from "lucide-react";

export const dynamic = "force-dynamic";

async function getLogs() {
  try {
    const logs = await db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: true },
      take: 50,
    });
    return { logs, isFallback: false };
  } catch (error) {
    console.warn("Database offline. Generating mockup system audit logs.");
    return {
      logs: [
        { id: "1", action: "CREATE_MOVIE", details: "Created movie entry: Dune Part Two (ID: dune-part-two)", ipAddress: "127.0.0.1", createdAt: new Date(), user: { name: "System Admin" } },
        { id: "2", action: "UPDATE_SETTINGS", details: "Updated SMTP connection port to 2525", ipAddress: "127.0.0.1", createdAt: new Date(Date.now() - 3600000), user: { name: "System Admin" } },
        { id: "3", action: "SAVE_AD", details: "Created active Header Ad slot", ipAddress: "127.0.0.1", createdAt: new Date(Date.now() - 7200000), user: { name: "System Admin" } },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminLogsPage() {
  const { logs, isFallback } = await getLogs();

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
          System Audit Logs
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Audit history and visual logs listing all administrative changes made on the Pack Movies Hub portal database.
        </p>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock activity logs. Set up the database string in .env to display live entries.
        </div>
      )}

      {/* Logs Table Card */}
      <Card className="bg-secondary/10 border-border/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-950/60 border-b border-border/40 text-stone-300 font-bold uppercase tracking-wider">
                <th className="p-4">Timestamp</th>
                <th className="p-4">Action</th>
                <th className="p-4">Details</th>
                <th className="p-4">Author</th>
                <th className="p-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20 text-stone-300 font-medium">
              {logs.map((log: any) => (
                <tr key={log.id} className="hover:bg-secondary/25 transition-colors">
                  <td className="p-4 whitespace-nowrap text-stone-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="bg-stone-900 border border-border/60 text-gold px-2 py-0.5 rounded text-[10px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-4 leading-relaxed max-w-md font-light text-stone-200">
                    {log.details}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {log.user?.name || "System"}
                  </td>
                  <td className="p-4 whitespace-nowrap text-stone-500 font-mono">
                    {log.ipAddress || "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}
