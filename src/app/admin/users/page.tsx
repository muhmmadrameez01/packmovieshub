import * as React from "react";
import { db } from "@/lib/db";
import { updateUserRole, createUser } from "@/actions/users";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Users, ShieldAlert, Check, UserPlus } from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

async function getUsers() {
  try {
    const list = await db.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    return { list, isFallback: false };
  } catch (err) {
    return {
      list: [
        { id: "u-1", name: "System Admin (Fallback)", email: "admin@packmovieshub.com", role: "SUPER_ADMIN", createdAt: new Date() },
        { id: "u-2", name: "John Editor", email: "john@packmovieshub.com", role: "EDITOR", createdAt: new Date() },
        { id: "u-3", name: "Alice Viewer", email: "alice@viewer.com", role: "USER", createdAt: new Date() },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  
  // Strict role check: Only SUPER_ADMIN can view/manage user roles
  if (!session || !session.user) {
    redirect("/login");
  }
  const currentRole = (session.user as any).role;
  if (currentRole !== "SUPER_ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <ShieldAlert className="w-16 h-16 text-red-500 animate-pulse" />
        <h2 className="text-xl font-bold text-white uppercase">Access Restricted</h2>
        <p className="text-sm text-stone-400 max-w-md">
          Only users with the <strong className="text-gold">SUPER_ADMIN</strong> privilege can manage user roles and directory access permissions.
        </p>
      </div>
    );
  }

  const { list, isFallback } = await getUsers();

  // Update role action
  const handleUpdate = async (formData: FormData) => {
    "use server";
    const userId = formData.get("userId") as string;
    const role = formData.get("role") as any;
    await updateUserRole(userId, role);
  };

  // Create user action
  const handleCreateUser = async (formData: FormData) => {
    "use server";
    await createUser(formData);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white uppercase border-l-4 border-gold pl-3">
          User Roles Management
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Add new administrators/editors, and upgrade or demote system authority.
        </p>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock users. Connect your database to activate live role management.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Create User Form */}
        <Card className="lg:col-span-1 p-6 bg-secondary/15 border-border/40 h-fit space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/20 pb-3">
            <UserPlus className="w-4.5 h-4.5 text-gold" /> Create User Account
          </h3>
          
          <form action={handleCreateUser} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Full Name</label>
              <Input name="name" required placeholder="e.g. John Doe" className="text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Email Address</label>
              <Input name="email" type="email" required placeholder="e.g. john@packmovieshub.com" className="text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Password</label>
              <Input name="password" type="password" required placeholder="••••••••" className="text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">User Role</label>
              <select
                name="role"
                required
                className="w-full bg-stone-900 border border-border/40 text-stone-300 text-xs rounded-lg p-2.5 outline-none focus:border-gold transition-colors font-semibold"
              >
                <option value="USER">USER (Viewer)</option>
                <option value="EDITOR">EDITOR (Writer)</option>
                <option value="ADMIN">ADMIN (Manager)</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN (Owner)</option>
              </select>
            </div>
            <Button type="submit" variant="primary" className="w-full font-bold text-stone-900 text-xs">
              + Save User
            </Button>
          </form>
        </Card>

        {/* Right Column: Listing */}
        <Card className="lg:col-span-2 p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/20 pb-3">
            <Users className="w-4.5 h-4.5 text-gold" /> System User Registrations
          </h3>

          <div className="space-y-4">
            {list.map((user) => (
              <div key={user.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-secondary/20 rounded-xl border border-border/20 hover:border-gold/25 transition-all gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-stone-200">{user.name || "Anonymous User"}</span>
                    <Badge variant={user.role === "SUPER_ADMIN" ? "gold" : user.role === "ADMIN" ? "default" : user.role === "EDITOR" ? "secondary" : "outline"} className="text-[9px] font-bold">
                      {user.role}
                    </Badge>
                  </div>
                  <p className="text-xs text-stone-400">{user.email}</p>
                  <p className="text-[10px] text-stone-500 font-semibold">Registered: {new Date(user.createdAt).toLocaleDateString()}</p>
                </div>

                {/* Role Update Form */}
                <form action={handleUpdate} className="flex items-center gap-2 shrink-0 sm:self-center">
                  <input type="hidden" name="userId" value={user.id} />
                  <select
                    name="role"
                    defaultValue={user.role}
                    className="bg-stone-900 border border-border/40 text-stone-300 text-xs rounded-lg p-1.5 hover:border-gold outline-none focus:border-gold transition-colors font-semibold"
                  >
                    <option value="USER">USER (Viewer)</option>
                    <option value="EDITOR">EDITOR (Writer)</option>
                    <option value="ADMIN">ADMIN (Manager)</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN (Owner)</option>
                  </select>
                  <Button type="submit" variant="primary" size="sm" className="h-8 gap-1 font-bold text-stone-900 text-xs px-3">
                    <Check className="w-3.5 h-3.5" /> Save
                  </Button>
                </form>
              </div>
            ))}

            {list.length === 0 && (
              <p className="text-xs text-stone-500 text-center py-8">
                No registered users found in the database.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
