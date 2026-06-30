/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  X, 
  Sparkles, 
  Mail, 
  Lock, 
  User as UserIcon, 
  ArrowRight,
  BookOpen,
  Calendar,
  Layers,
  HelpCircle,
  Video,
  CheckCircle2
} from "lucide-react";
import { User, Class, Post } from "./types.js";
import LandingPage from "./components/LandingPage.js";
import StudentDashboard from "./components/StudentDashboard.js";
import TeacherDashboard from "./components/TeacherDashboard.js";

export default function App() {
  // Authentication & session state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Auth Modal States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authRole, setAuthRole] = useState<"student" | "teacher">("student");
  
  // Auth Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Blog modal state
  const [readingPost, setReadingPost] = useState<Post | null>(null);

  // Global static states for landing page preview
  const [classes, setClasses] = useState<Class[]>([]);
  const [blogPosts, setBlogPosts] = useState<Post[]>([]);

  // Fetch initial classes and blog posts for the public landing page
  useEffect(() => {
    async function loadPublicData() {
      try {
        const classesRes = await fetch("/api/classes");
        if (classesRes.ok) {
          const cData = await classesRes.json();
          setClasses(cData.classes || []);
        }
        
        const blogRes = await fetch("/api/blog");
        if (blogRes.ok) {
          const bData = await blogRes.json();
          setBlogPosts(bData.posts || []);
        }
      } catch (error) {
        console.error("Error loading public landing page data:", error);
      }
    }
    loadPublicData();
  }, [currentUser]);

  // Handle Login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (response.ok && data.user) {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        // Clear forms
        setEmail("");
        setPassword("");
        setName("");
      } else {
        setErrorMsg(data.error || "خطایی رخ داد. مجدداً تلاش کنید.");
      }
    } catch (err) {
      setErrorMsg("ارتباط با سرور برقرار نشد.");
    }
  };

  // Handle Register submission
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!name.trim()) {
      setErrorMsg("نام و نام خانوادگی الزامی است.");
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, role: authRole })
      });
      const data = await response.json();

      if (response.ok && data.user) {
        setSuccessMsg("ثبت‌نام شما با موفقیت انجام شد! در حال انتقال به سیستم...");
        setTimeout(() => {
          setCurrentUser(data.user);
          setShowAuthModal(false);
          // Clear forms
          setEmail("");
          setPassword("");
          setName("");
          setSuccessMsg("");
        }, 1500);
      } else {
        setErrorMsg(data.error || "ثبت‌نام با خطا مواجه شد.");
      }
    } catch (err) {
      setErrorMsg("ارتباط با سرور برقرار نشد.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen font-sans bg-[#fafaf9]">
      
      {/* If not logged in, render the Gorgeous Public Landing Page */}
      {!currentUser ? (
        <LandingPage 
          classes={classes} 
          blogPosts={blogPosts}
          onOpenAuth={(role) => {
            if (role) setAuthRole(role);
            setAuthMode("login");
            setShowAuthModal(true);
          }}
          onReadBlogPost={(post) => setReadingPost(post)}
        />
      ) : currentUser.role === "teacher" ? (
        // Render Professional Teacher Dashboard
        <TeacherDashboard user={currentUser} onLogout={handleLogout} />
      ) : (
        // Render Fully Interactive Student Dashboard
        <StudentDashboard user={currentUser} onLogout={handleLogout} onUpdateUser={setCurrentUser} />
      )}

      {/* --- POPUP MODAL 1: Authentication (Login / Register) --- */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-stone-200 shadow-2xl relative text-right flex flex-col gap-6 animate-in fade-in zoom-in duration-200">
            
            {/* Close button */}
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 left-4 p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title and switcher */}
            <div className="border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2 text-rose-500 font-bold text-xs mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Oh La La Français</span>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => { setAuthMode("login"); setErrorMsg(""); }}
                  className={`text-lg font-bold pb-2 border-b-2 transition-all ${authMode === "login" ? "border-rose-500 text-stone-900" : "border-transparent text-stone-400"}`}
                >
                  ورود به سیستم
                </button>
                <button 
                  onClick={() => { setAuthMode("register"); setErrorMsg(""); }}
                  className={`text-lg font-bold pb-2 border-b-2 transition-all ${authMode === "register" ? "border-rose-500 text-stone-900" : "border-transparent text-stone-400"}`}
                >
                  ثبت‌نام حساب کاربری
                </button>
              </div>
            </div>

            {/* Alert / Errors */}
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2">
                <X className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="bg-green-50 border border-green-100 text-green-600 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Core Form */}
            <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="flex flex-col gap-4">
              {authMode === "register" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">نام و نام خانوادگی *</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-stone-850 focus:outline-none focus:border-rose-400 focus:bg-white"
                      placeholder="مثال: آرمین رضایی"
                    />
                    <UserIcon className="w-4 h-4 text-stone-400 absolute right-3 top-3.5" />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-stone-700">پست الکترونیکی (ایمیل) *</label>
                <div className="relative">
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-stone-850 focus:outline-none focus:border-rose-400 focus:bg-white font-mono text-left"
                    style={{ direction: "ltr" }}
                    placeholder="name@example.com"
                  />
                  <Mail className="w-4 h-4 text-stone-400 absolute right-3 top-3.5" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-stone-700">کلمه عبور *</label>
                <div className="relative">
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-stone-850 focus:outline-none focus:border-rose-400 focus:bg-white font-mono text-left"
                    style={{ direction: "ltr" }}
                    placeholder="••••••••"
                  />
                  <Lock className="w-4 h-4 text-stone-400 absolute right-3 top-3.5" />
                </div>
              </div>

              {authMode === "register" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">نقش کاربری شما</label>
                  <select 
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as any)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-stone-800 text-xs focus:outline-none focus:border-rose-400"
                  >
                    <option value="student">هنرجو / زبان‌آموز (Student)</option>
                    <option value="teacher">مدرس / معلم (Teacher)</option>
                  </select>
                </div>
              )}

              <button 
                type="submit"
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-md shadow-rose-100 hover:shadow-rose-200 mt-2"
              >
                {authMode === "login" ? "ورود به حساب کاربری" : "تکمیل ثبت‌نام و ساخت حساب"}
              </button>
            </form>


          </div>
        </div>
      )}

      {/* --- POPUP MODAL 2: Full Blog Post Reader --- */}
      {readingPost && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-stone-200 shadow-2xl relative text-right flex flex-col gap-6 my-8 animate-in fade-in zoom-in duration-200">
            
            {/* Close button */}
            <button 
              onClick={() => setReadingPost(null)}
              className="absolute top-4 left-4 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Post metadata and title */}
            <div className="border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3 mb-2 text-xs">
                <span className="bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded">
                  {readingPost.tags[0] || "بلاگ آموزشی"}
                </span>
                <span className="text-stone-400 font-mono font-medium">{readingPost.publishDate}</span>
              </div>
              <h2 className="text-2xl font-extrabold text-stone-900 leading-tight">
                {readingPost.title}
              </h2>
            </div>

            {/* Post full body content */}
            <div className="text-stone-700 text-xs sm:text-sm leading-relaxed flex flex-col gap-4 text-right overflow-y-auto max-h-[400px] px-2 font-sans">
              {/* Simplistic formatting renderer for the seeded blogs markdown structure */}
              {readingPost.content.split("\n\n").map((para, i) => {
                if (para.startsWith("###")) {
                  return (
                    <h3 key={i} className="text-base font-extrabold text-stone-900 mt-4 border-r-4 border-rose-500 pr-2.5">
                      {para.replace("###", "").trim()}
                    </h3>
                  );
                }
                if (para.startsWith("####")) {
                  return (
                    <h4 key={i} className="text-sm font-extrabold text-stone-800 mt-2">
                      {para.replace("####", "").trim()}
                    </h4>
                  );
                }
                if (para.startsWith("-") || para.startsWith("۱.") || para.startsWith("۲.")) {
                  return (
                    <ul key={i} className="flex flex-col gap-1 list-disc pr-4 mt-2">
                      {para.split("\n").map((line, j) => (
                        <li key={j} className="text-xs sm:text-sm text-stone-600">
                          {line.replace(/^-\s*/, "").replace(/^\d\.\s*/, "").trim()}
                        </li>
                      ))}
                    </ul>
                  );
                }
                
                // Style code/french blocks in separate style
                if (para.includes("*Ex:")) {
                  return (
                    <div key={i} className="bg-[#fafaf9] p-4 rounded-xl border border-stone-100 my-2">
                      {para.split("\n").map((line, j) => (
                        <p key={j} className="font-mono text-stone-700 italic text-left" style={{ direction: "ltr" }}>{line.trim()}</p>
                      ))}
                    </div>
                  );
                }

                return (
                  <p key={i} className="text-stone-600">
                    {para}
                  </p>
                );
              })}
            </div>

            {/* Call to action footer */}
            <div className="border-t border-stone-100 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-[10px] text-stone-400 font-bold">نگارش شده توسط: استاد زهرا دانشیار</span>
              <button 
                onClick={() => { setReadingPost(null); setAuthMode("register"); setShowAuthModal(true); }}
                className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-rose-100"
              >
                ثبت نام و رزرو مشاوره کلاسی با استاد
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
