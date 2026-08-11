import * as React from "react";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { MessageSquare, Check, Trash2, User, Film, FileText, Reply } from "lucide-react";
import { approveComment, deleteComment } from "@/actions/comments";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export default async function CommentsAdminPage() {
  const comments = await db.comment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      movie: true,
      blog: true,
      parent: true,
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white uppercase tracking-tight text-glow flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-gold" /> Comments Management
        </h1>
      </div>

      <Card className="p-6 bg-secondary/15 border-border/40">
        <div className="space-y-4">
          {comments.length > 0 ? (
            comments.map((comment) => {
              const authorName = comment.user?.name || comment.guestName || "Anonymous Guest";
              const targetTitle = comment.movie?.title || comment.blog?.title || "Unknown";
              const targetType = comment.movie ? "Movie" : comment.blog ? "Blog" : "Unknown";
              const TargetIcon = comment.movie ? Film : FileText;

              return (
                <div key={comment.id} className={`p-4 rounded-xl border space-y-3 ${comment.approved ? 'bg-secondary/10 border-border/20' : 'bg-gold/10 border-gold/40'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-bold text-stone-300 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-gold/80" /> {authorName}
                        </span>
                        {comment.guestEmail && (
                          <span className="text-stone-400">({comment.guestEmail})</span>
                        )}
                        <span>•</span>
                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                        
                        {!comment.approved && (
                          <Badge variant="gold" className="ml-2 text-[10px] px-1.5 py-0.5">Pending Approval</Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-xs text-stone-400 mt-1">
                        {comment.parentId ? (
                          <span className="flex items-center gap-1">
                            <Reply className="w-3 h-3 text-stone-500" /> Replying in
                          </span>
                        ) : (
                          <span>Posted on</span>
                        )}
                        <TargetIcon className="w-3 h-3 text-stone-500" />
                        <span className="text-stone-300 font-medium">{targetTitle}</span>
                        <span className="text-[10px] uppercase border border-border/50 px-1 rounded bg-secondary/50">{targetType}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!comment.approved && (
                        <form action={async () => {
                          "use server";
                          await approveComment(comment.id);
                          revalidatePath('/admin/comments');
                          if (comment.movieId) revalidatePath(`/movies/${comment.movieId}`);
                          if (comment.blogId) revalidatePath(`/blogs/${comment.blogId}`);
                        }}>
                          <Button type="submit" variant="primary" size="sm" className="gap-1 font-bold">
                            <Check className="w-4 h-4" /> Approve
                          </Button>
                        </form>
                      )}
                      
                      <form action={async () => {
                        "use server";
                        await deleteComment(comment.id);
                        revalidatePath('/admin/comments');
                      }}>
                        <Button type="submit" variant="danger" size="sm" className="gap-1">
                          <Trash2 className="w-4 h-4" /> Delete
                        </Button>
                      </form>
                    </div>
                  </div>
                  
                  <div className="bg-input/50 p-3 rounded-lg border border-border/30 text-sm text-stone-300">
                    {comment.parentId && (
                      <div className="text-[10px] text-stone-500 mb-1 italic">
                        Reply to comment ID: {comment.parentId.slice(-6)}
                      </div>
                    )}
                    {comment.content}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-stone-500 text-sm">
              <MessageSquare className="w-8 h-8 text-stone-700 mx-auto mb-3" />
              No comments found.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
