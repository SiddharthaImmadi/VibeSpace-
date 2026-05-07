import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Home, Bell, User, LogOut, PlusSquare } from "lucide-react";
import { cn } from "../lib/utils";

export default function Navbar() {
  const { user, profile, logOut, signIn } = useAuth();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/40 backdrop-blur-xl border-t border-white/10 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-screen-xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
            <span className="font-bold text-white text-lg">V</span>
          </div>
          <span className="text-xl font-display font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            VibeSpace
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-8">
            <Link to="/" className="flex flex-col items-center md:flex-row md:gap-2 text-slate-400 hover:text-indigo-400 transition-colors">
              <Home className="w-5 h-5" />
              <span className="text-[10px] md:text-sm font-medium">Feed</span>
            </Link>
            <Link to="/notifications" className="flex flex-col items-center md:flex-row md:gap-2 text-slate-400 hover:text-indigo-400 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="text-[10px] md:text-sm font-medium">Alerts</span>
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full md:hidden"></span>
            </Link>
            <Link to={`/profile/${user.uid}`} className="flex flex-col items-center md:flex-row md:gap-2 text-slate-400 hover:text-indigo-400 transition-colors">
              <div className="w-6 h-6 rounded-full ring-2 ring-indigo-500/50 p-0.5 overflow-hidden">
                {profile?.profilePic ? (
                  <img src={profile.profilePic} alt="Me" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full bg-slate-700 rounded-full flex items-center justify-center"><User className="w-3 h-3 text-slate-300" /></div>
                )}
              </div>
              <span className="text-[10px] md:text-sm font-medium">Profile</span>
            </Link>
            <button 
              onClick={logOut}
              className="hidden md:flex items-center gap-2 text-slate-500 hover:text-rose-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button 
            onClick={signIn}
            className="glass-button"
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
