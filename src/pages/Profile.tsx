import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc, collection, query, where, orderBy, getDocs, onSnapshot, serverTimestamp, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import { Post, PostService } from "../services/PostService";
import { Heart, MessageCircle, Share2, MoreHorizontal, UserPlus, UserMinus, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";
import { handleFirestoreError, OperationType } from "../lib/error-handler";

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || authLoading) return;

    // Load Profile
    const loadProfile = async () => {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        setProfile(userDoc.data());
      }
    };

    // Load Posts
    const loadPosts = async () => {
      const q = query(
        collection(db, "posts"),
        where("authorId", "==", userId),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      setPosts(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    };

    // Check following status
    if (currentUser && currentUser.uid !== userId) {
      const followRef = doc(db, `users/${currentUser.uid}/following/${userId}`);
      getDoc(followRef).then(doc => setIsFollowing(doc.exists()));
    }

    Promise.all([loadProfile(), loadPosts()]).then(() => setLoading(false));
  }, [userId, currentUser]);

  const toggleFollow = async () => {
    if (!currentUser || !userId) return;

    const followPath = `users/${currentUser.uid}/following/${userId}`;
    const followerPath = `users/${userId}/followers/${currentUser.uid}`;

    try {
      if (isFollowing) {
        await deleteDoc(doc(db, followPath));
        await deleteDoc(doc(db, followerPath));
        setIsFollowing(false);
      } else {
        await setDoc(doc(db, followPath), { createdAt: serverTimestamp() });
        await setDoc(doc(db, followerPath), { createdAt: serverTimestamp() });
        setIsFollowing(true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, followPath);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!profile) return <div className="text-center p-20">User not found</div>;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="glass-card mb-8 p-0 overflow-hidden">
        <div className="h-40 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 relative">
          <div className="absolute inset-0 bg-white/5 backdrop-blur-[2px]"></div>
        </div>
        <div className="px-8 pb-8 relative">
          <div className="w-32 h-32 rounded-full border-[6px] border-slate-900 bg-slate-800 overflow-hidden absolute -top-16 left-8 shadow-2xl ring-1 ring-white/10">
             {profile?.profilePic && <img src={profile.profilePic} alt="profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
          </div>
          
          <div className="flex justify-end pt-4 gap-3">
             {currentUser?.uid === userId ? (
               <button className="px-5 py-2 border border-white/10 rounded-full font-bold text-slate-300 hover:bg-white/5 transition-colors">
                 Edit Profile
               </button>
             ) : (
               <button 
                 onClick={toggleFollow}
                 className={cn(
                   "glass-button",
                   isFollowing && "bg-white/10 text-slate-300 hover:bg-white/20 shadow-none"
                 )}
               >
                 {isFollowing ? <><UserMinus className="w-4 h-4" /> Unfollow</> : <><UserPlus className="w-4 h-4" /> Follow</>}
               </button>
             )}
          </div>

          <div className="mt-6 md:mt-2">
            <h1 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">@{profile.username}</h1>
            <p className="text-slate-400 mt-2 leading-relaxed">{profile.bio}</p>
            
            <div className="flex items-center gap-2 text-slate-500 text-sm mt-4">
              <Calendar className="w-4 h-4" />
              <span>Joined {profile.createdAt ? format(profile.createdAt.toDate(), "MMMM yyyy") : "..."}</span>
            </div>

            <div className="flex gap-8 mt-8 border-t border-white/5 pt-6">
              <div className="text-center">
                <div className="text-xl font-bold text-white">0</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Followers</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-white">0</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Following</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-white">{posts.length}</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Posts</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-display font-bold px-2 text-indigo-400">Vibes</h2>
        {posts.length === 0 ? (
          <div className="text-center py-20 text-slate-500 italic glass rounded-3xl border-dashed">
            No vibes posted yet.
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post.id} post={post} onLike={() => {}} />
          ))
        )}
      </div>
    </div>
  );
}

function PostCard({ post, onLike }: { post: Post, onLike: () => void }) {
  return (
    <article className="glass-card mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden ring-1 ring-white/10">
          {post.authorPhotoURL && <img src={post.authorPhotoURL} alt="author" className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
        </div>
        <p className="font-bold text-sm text-slate-200">@{post.authorUsername}</p>
      </div>
      <p className="text-slate-300 mb-4 leading-relaxed">{post.content}</p>
      <div className="flex gap-6 border-t border-white/5 pt-4">
         <button className="flex items-center gap-1.5 text-rose-400 text-sm font-bold">
           <Heart className="w-4 h-4" /> {post.likesCount}
         </button>
         <button className="flex items-center gap-1.5 text-indigo-400 text-sm font-bold">
           <MessageCircle className="w-4 h-4" /> {post.commentsCount}
         </button>
      </div>
    </article>
  );
}
