import { useEffect, useState } from "react";
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import { Heart, MessageCircle, UserPlus, Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";

interface Notification {
  id: string;
  type: "like" | "comment" | "follow";
  senderId: string;
  postId?: string;
  read: boolean;
  createdAt: any;
}

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const markAsRead = async (notifId: string) => {
    if (!user) return;
    const notifRef = doc(db, "users", user.uid, "notifications", notifId);
    await updateDoc(notifRef, { read: true });
  };

  if (!user) return <div className="text-center p-20">Please sign in to view alerts</div>;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Alerts</h1>
        <div className="bg-indigo-500/10 text-indigo-400 p-2 rounded-xl ring-1 ring-indigo-500/20">
          <Bell className="w-6 h-6" />
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : notifications.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Bell className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-500 font-medium italic">All quiet for now. Go catch some vibes!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(notif => (
            <div 
              key={notif.id}
              onClick={() => markAsRead(notif.id)}
              className={cn(
                "p-5 rounded-2xl flex items-center gap-4 transition-all cursor-pointer border glass",
                notif.read ? "border-white/5 opacity-60" : "border-indigo-500/30 bg-white/10 shadow-lg shadow-indigo-500/5 scale-[1.02]"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-inner",
                notif.type === 'like' ? "bg-rose-500/10 text-rose-500" : 
                notif.type === 'comment' ? "bg-indigo-500/10 text-indigo-400" : "bg-emerald-500/10 text-emerald-400"
              )}>
                {notif.type === 'like' && <Heart className="w-6 h-6 fill-current" />}
                {notif.type === 'comment' && <MessageCircle className="w-6 h-6" />}
                {notif.type === 'follow' && <UserPlus className="w-6 h-6" />}
              </div>
              
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-200">
                  <span className="font-bold text-white">Someone</span> {
                    notif.type === 'like' ? "loved your vibe" : 
                    notif.type === 'comment' ? "vibed back on your post" : "started following your vibe"
                  }
                </p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                   {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate()) + " ago" : "Just now"}
                </p>
              </div>

              {!notif.read && (
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse ring-4 ring-indigo-500/20"></div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
