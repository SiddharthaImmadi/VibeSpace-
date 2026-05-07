import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { PostService, Post } from "../services/PostService";
import { Heart, MessageCircle, Share2, MoreHorizontal, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";

export default function Feed() {
  const { user, profile, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      loadPosts();
    }
  }, [authLoading]);

  const loadPosts = async () => {
    const data = await PostService.getPosts();
    if (data) setPosts(data);
    setLoading(false);
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() || !user || !profile) return;

    setPosting(true);
    try {
      await PostService.createPost(
        user.uid,
        profile.username,
        profile.profilePic || "",
        newPost
      );
      setNewPost("");
      await loadPosts();
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (post: Post) => {
    if (!user) return;
    await PostService.likePost(post.id!, user.uid, post.authorId);
    // Optimistic update or just reload
    loadPosts(); 
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 pb-20 md:pb-8">
      {user && (
        <form onSubmit={handlePost} className="glass-card mb-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-800/50 flex-shrink-0 overflow-hidden ring-1 ring-white/10">
               {profile?.profilePic && <img src={profile.profilePic} alt="me" className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
            </div>
            <textarea
              placeholder="What's on your mind?"
              className="w-full bg-white/5 border border-white/5 rounded-2xl p-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all resize-none h-24"
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
            />
          </div>
          <div className="flex justify-end mt-4">
            <button
              disabled={posting || !newPost.trim()}
              className="glass-button flex items-center gap-2"
            >
              {posting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Send className="w-4 h-4" /> Post</>
              )}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-6">
        <AnimatePresence>
          {posts.map((post) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex-shrink-0 overflow-hidden ring-1 ring-white/10">
                     {post.authorPhotoURL && <img src={post.authorPhotoURL} alt={post.authorUsername} className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 leading-tight">@{post.authorUsername}</h3>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                      {post.createdAt ? formatDistanceToNow(post.createdAt.toDate()) + " ago" : "Just now"}
                    </p>
                  </div>
                </div>
                <button className="text-slate-500 hover:text-slate-300">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>

              <div className="text-slate-200 mb-4 whitespace-pre-wrap leading-relaxed">
                {post.content}
              </div>

              {post.mediaUrl && (
                <div className="rounded-2xl overflow-hidden mb-4 border border-white/5 shadow-inner">
                  <img src={post.mediaUrl} alt="post content" className="w-full object-cover max-h-[500px]" referrerPolicy="no-referrer" />
                </div>
              )}

              <div className="flex items-center gap-8 pt-4 border-t border-white/5">
                <button 
                  onClick={() => handleLike(post)}
                  className="flex items-center gap-2 text-rose-400/80 hover:text-rose-400 group transition-all"
                >
                  <Heart className="w-5 h-5 group-active:scale-125 transition-transform" />
                  <span className="text-sm font-bold">{post.likesCount}</span>
                </button>
                <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-all">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-sm font-bold">{post.commentsCount}</span>
                </button>
                <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-all ml-auto">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
