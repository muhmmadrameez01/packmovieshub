"use client";

import React, { useState } from "react";
import { User, MessageSquare, Reply } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createComment } from "@/actions/comments";
import { useRouter } from "next/navigation";

export function MovieComments({ movieId, comments, session }: { movieId: string, comments: any[], session: any }) {
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const router = useRouter();

  // Group comments by parentId
  const rootComments = comments.filter((c) => !c.parentId);
  const getReplies = (parentId: string) => comments.filter((c) => c.parentId === parentId);

  const CommentForm = ({ parentId = null, onCancel }: { parentId?: string | null; onCancel?: () => void }) => {
    return (
      <form
        action={async (formData) => {
          const content = formData.get("commentContent") as string;
          const guestName = formData.get("guestName") as string;
          if (content) {
            await createComment({
              content,
              movieId,
              guestName,
              parentId: parentId || undefined,
            });
            if (onCancel) onCancel();
            router.refresh(); // refresh the page to fetch the new comment (which might be pending approval)
            
            // alert user if they are a guest
            const isStaff = session?.user && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role);
            if (!isStaff) {
              alert("Your comment has been submitted and is pending approval.");
            }
          }
        }}
        className="space-y-3 bg-secondary/10 p-5 rounded-xl border border-border/40 mt-3"
      >
        <h4 className="text-sm font-bold text-white">
          {parentId ? "Reply to comment:" : "Join the conversation:"}
        </h4>
        
        {!session && (
          <div className="flex gap-3">
            <input
              name="guestName"
              type="text"
              required
              placeholder="Your Name"
              className="w-full bg-input border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-gold placeholder:text-muted"
            />
          </div>
        )}
        
        <textarea
          name="commentContent"
          required
          rows={3}
          placeholder="Write your feedback..."
          className="w-full bg-input border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-gold placeholder:text-muted"
        />
        
        <div className="flex gap-2">
          <Button type="submit" variant="primary" size="sm" className="font-bold text-stone-900">
            {parentId ? "Post Reply" : "Post Comment"}
          </Button>
          {onCancel && (
            <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    );
  };

  const CommentNode = ({ comment, depth = 0 }: { comment: any, depth?: number }) => {
    const replies = getReplies(comment.id);
    const authorName = comment.user?.name || comment.guestName || "Anonymous";

    return (
      <div className={`p-4 bg-secondary/15 rounded-xl border border-border/20 space-y-2 mt-4 ${depth > 0 ? 'ml-6 sm:ml-12 border-l-4 border-l-gold/50' : ''}`}>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-bold text-stone-300 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-gold/80" /> {authorName}
          </span>
          <span suppressHydrationWarning>{new Date(comment.createdAt).toLocaleDateString()}</span>
        </div>
        <p className="text-sm text-stone-300 font-light">{comment.content}</p>
        
        <button
          onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
          className="text-xs text-gold hover:underline flex items-center gap-1 mt-2"
        >
          <Reply className="w-3 h-3" /> Reply
        </button>

        {replyingTo === comment.id && (
          <CommentForm parentId={comment.id} onCancel={() => setReplyingTo(null)} />
        )}

        {replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {replies.map((reply) => (
              <CommentNode key={reply.id} comment={reply} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-8 max-w-4xl">
      <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 border-l-4 border-gold pl-3">
        <MessageSquare className="w-5 h-5 text-gold" /> Discussions & Feedback ({comments.length})
      </h2>

      {/* Main Comment Form */}
      <CommentForm />

      {/* Comments List */}
      <div className="space-y-4">
        {rootComments.length > 0 ? (
          rootComments.map((comment) => (
            <CommentNode key={comment.id} comment={comment} />
          ))
        ) : (
          <p className="text-xs text-stone-500">No discussions yet. Be the first to share your thoughts!</p>
        )}
      </div>
    </section>
  );
}
