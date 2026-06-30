/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  BookOpen, 
  GraduationCap, 
  Users, 
  Clock, 
  CheckCircle2, 
  HelpCircle, 
  Mail, 
  Phone, 
  User as UserIcon, 
  ChevronDown, 
  Sparkles,
  ArrowRight,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Quote
} from "lucide-react";
import { Class, Post } from "../types.js";

interface LandingPageProps {
  classes: Class[];
  blogPosts: Post[];
  onOpenAuth: (role?: "teacher" | "student") => void;
  onReadBlogPost: (post: Post) => void;
}

export default function LandingPage({ classes, blogPosts, onOpenAuth, onReadBlogPost }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", level: "beginner" });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const toggleFaq = (idx: number) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setContactSubmitted(true);
      setTimeout(() => {
        setContactSubmitted(false);
        setContactForm({ name: "", email: "", message: "", level: "beginner" });
      }, 4000);
    }
  };

  const faqs = [
    {
      q: "آیا این کلاس‌ها برای افراد کاملاً مبتدی مناسب است؟",
      a: "بله، کاملاً! دوره‌های شروع از صفر (سطح A1) با شیوه بسیار ساده، گام به گام و با تمرکز روی مکالمات ضروری روزمره برگزار می‌شوند تا بدون استرس، صحبت کردن به فرانسوی را آغاز کنید."
    },
    {
      q: "من مایل به مهاجرت به کانادا هستم، کدام دوره برای من مناسب‌تر است؟",
      a: "کلاس‌های آمادگی آزمون TEF و TCF کانادا دقیقاً برای نیاز شما طراحی شده‌اند. در این دوره‌ها به صورت ویژه روی فرمت آزمون، سناریوهای گفتاری بخش ب و ساختارهای نمره‌آور در نوشتار تمرکز می‌کنیم."
    },
    {
      q: "کلاس‌ها در چه پلتفرمی برگزار می‌شوند؟",
      a: "تمام کلاس‌های آنلاین به صورت زنده و تعاملی در پلتفرم گوگل میت (Google Meet) برگزار می‌شوند. دانش‌آموزان به راحتی با یک کلیک از پنل کاربری خود وارد کلاس می‌شوند."
    },
    {
      q: "آیا برای شرکت در کلاس‌ها مدرک یا گواهینامه اعطا می‌شود؟",
      a: "در پایان هر سطح آموزشی و پس از موفقیت در آزمون‌های ارزیابی پایان ترم، گواهی اتمام دوره با امضای استاد زهرا دانشیار برای شما صادر خواهد شد."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-striped-pink select-none">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-[#FFFCF6]/95 backdrop-blur-md border-b border-[#FFD6EB] px-4 py-4 sm:px-8 shadow-[0_0_9.6px_rgba(0,0,0,0.05)]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FF91CD] flex items-center justify-center text-black font-black text-xl shadow-[0_0_9.6px_rgba(0,0,0,0.12)]">
              O!
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-[#1A1A1A] font-sans">Oh La La Français</span>
              <p className="text-xs text-[#F06FA7] font-semibold tracking-wide">آموزش مدرن زبان فرانسه • زهرا دانشیار</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-[#222222] text-sm font-semibold">
            <a href="#about" className="hover:text-[#F06FA7] transition-colors">درباره ما</a>
            <a href="#classes" className="hover:text-[#F06FA7] transition-colors">کلاس‌ها</a>
            <a href="#pricing" className="hover:text-[#F06FA7] transition-colors">شهریه و ثبت‌نام</a>
            <a href="#blog" className="hover:text-[#F06FA7] transition-colors">بلاگ آموزشی</a>
            <a href="#faq" className="hover:text-[#F06FA7] transition-colors">سوالات متداول</a>
            <a href="#contact" className="hover:text-[#F06FA7] transition-colors">تماس</a>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => onOpenAuth()}
              className="px-5 py-2.5 text-[#222222] hover:text-[#1A1A1A] font-semibold text-sm transition-colors rounded-[30px] hover:bg-[#FFFCF6] border border-transparent hover:border-[#FFD6EB]"
            >
              ورود به پنل
            </button>
            <button 
              onClick={() => onOpenAuth()}
              className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-semibold text-sm px-6 py-2.5 rounded-[30px] transition-all duration-200 shadow-[0_0_9.6px_rgba(0,0,0,0.08)]"
            >
              ثبت‌نام رایگان
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 md:py-32 px-4 sm:px-8 bg-striped-pink">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero text */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-right order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 self-start bg-[#FFFCF6] text-[#F06FA7] border border-[#FFD6EB] px-4 py-2 rounded-[30px] text-xs font-semibold shadow-[0_0_9.6px_rgba(0,0,0,0.04)]">
              <Sparkles className="w-3.5 h-3.5 text-[#F06FA7]" />
              <span className="font-sans">دوره ویژه آمادگی مهاجرت به کانادا و فرانسه ۲۰۲۶</span>
            </div>
            
            <h1 className="text-[40px] sm:text-[51px] font-black tracking-tight text-[#1A1A1A] leading-tight text-center lg:text-right font-sans">
              زبان فرانسوی را با <span className="text-[#F06FA7]">انگیزه و اصولی</span> یاد بگیرید
            </h1>
            
            <p className="text-[#222222] text-[17px] sm:text-[20px] leading-relaxed max-w-2xl font-light text-right">
              سلام! من <strong className="font-bold text-[#1A1A1A]">زهرا دانشیار</strong> هستم، مدرس زبان فرانسه. با متد تخصصی و مدرن ما در <span className="font-semibold text-[#F06FA7]">Oh La La Français</span>، مسیر مهاجرت تحصیلی یا کاری شما به کشورهای فرانسوی‌زبان هموار خواهد شد. با بیش از ۸ سال تجربه زیسته، در کنار شما هستم.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <button 
                onClick={() => onOpenAuth()}
                className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-semibold px-8 py-3.5 rounded-[30px] text-base transition-all shadow-[0_0_25px_rgba(0,0,0,0.15)] flex items-center justify-center gap-2 cursor-pointer border-none"
              >
                شروع یادگیری با پنل هوشمند
                <ArrowRight className="w-4 h-4 rotate-180" />
              </button>
              <a 
                href="#classes" 
                className="bg-[#FFFCF6] hover:bg-[#FFFCF6]/90 text-[#222222] border border-[#FFD6EB] font-semibold px-8 py-3.5 rounded-[30px] text-base transition-all text-center shadow-[0_0_9.6px_rgba(0,0,0,0.04)]"
              >
                مشاهده برنامه کلاس‌ها
              </a>
            </div>

            {/* Quick stats badges */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#FFD6EB] pt-8 mt-4">
              <div>
                <span className="block text-[32px] font-black text-[#FF91CD] tracking-tight font-sans">۹۸٪</span>
                <span className="text-xs sm:text-sm text-[#222222] font-semibold">رضایت زبان‌آموزان</span>
              </div>
              <div>
                <span className="block text-[32px] font-black text-[#FF91CD] tracking-tight font-sans">۳۵۰+</span>
                <span className="text-xs sm:text-sm text-[#222222] font-semibold">زبان‌آموز موفق</span>
              </div>
              <div>
                <span className="block text-[32px] font-black text-[#FF91CD] tracking-tight font-sans">۸ سال</span>
                <span className="text-xs sm:text-sm text-[#222222] font-semibold">تجربه زیست فرانسوی</span>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
            <div className="relative w-full max-w-[380px] p-5 bg-[#FFFCF6] border border-[#FFD6EB] rounded-[59px] shadow-[0_0_25px_rgba(0,0,0,0.15)] rotate-1 hover:rotate-0 transition-all duration-300">
              <div className="aspect-square bg-pink-50/50 rounded-[40px] overflow-hidden relative flex items-center justify-center border border-[#FFD6EB]">
                <img 
                  src="/src/assets/images/zahra_portrait_1782805407087.jpg" 
                  alt="استاد زهرا دانشیار" 
                  className="w-full h-full object-cover rounded-[40px]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-4 right-4 bg-[#FFFCF6]/90 backdrop-blur-sm text-[#1A1A1A] text-xs font-bold px-4 py-2 rounded-[20px] shadow-[0_0_9.6px_rgba(0,0,0,0.05)] border border-[#FFD6EB]">
                  زهرا دانشیار
                </div>
              </div>

              {/* Float badge */}
              <div className="absolute -bottom-6 -right-6 bg-[#FFFCF6] border border-[#FFD6EB] rounded-[24px] p-4 shadow-[0_0_25px_rgba(0,0,0,0.12)] flex items-center gap-3">
                <div className="w-12 h-12 rounded-[16px] bg-[#FF91CD]/30 text-[#F06FA7] flex items-center justify-center shadow-inner">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="block text-xs font-extrabold text-[#1A1A1A]">پشتیبانی همیشگی</span>
                  <span className="text-[10px] sm:text-xs text-[#222222] font-medium">پاسخ مستقیم در پنل و تلگرام</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* About Me Section (Zahra & her dogs) */}
      <section id="about" className="py-24 px-4 sm:px-8 bg-[#FFFCF6] border-y border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Cozy illustration with dogs */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[380px] p-5 bg-[#FFFCF6] border border-[#FFD6EB] rounded-[59px] shadow-[0_0_25px_rgba(0,0,0,0.12)]">
              <div className="aspect-square rounded-[40px] overflow-hidden bg-pink-50/30 border border-[#FFD6EB]">
                <img 
                  src="/src/assets/images/zahra_with_dogs_1782805424591.jpg" 
                  alt="زهرا دانشیار و سرهنگ، فسقل و پانی" 
                  className="w-full h-full object-cover rounded-[40px] animate-fade-in"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="mt-4 text-center">
                <span className="text-xs font-bold text-[#F06FA7] block font-sans">من به همراه سگ‌های دوست‌داشتنی‌ام</span>
                <h4 className="font-black text-[#1A1A1A] text-sm sm:text-base mt-1">پانی 🐾 • فسقل 🐾 • سرهنگ 🐾</h4>
              </div>
            </div>
          </div>

          {/* Right Column: Exact Copywriting */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-right">
            <span className="text-[19px] sm:text-[28px] font-semibold text-[#F06FA7] font-sans">آشنایی با مدرس شما</span>
            <h2 className="text-[35px] sm:text-[50px] font-bold text-[#1A1A1A] tracking-tight leading-tight">من زهرا دانشیار هستم</h2>
            
            <p className="text-[#222222] text-[17px] sm:text-[20px] leading-relaxed font-light text-right whitespace-pre-line bg-[#FFFCF6] p-6 sm:p-10 rounded-[47px] border border-[#FFD6EB] shadow-[0_0_9.6px_rgba(0,0,0,0.06)]">
              با ۸ سال تجربه زندگی در کشورهای فرانسوی‌زبان و تحصیلات تخصصی (کارشناسی ارشد مطالعات فرانسه از دانشگاه تهران و کارشناسی ترجمه از دانشگاه علامه طباطبایی)، مسیر یادگیری زبان را برای شما هموار می‌کنم. 
              {"\n\n"}
              در کلاس‌های من، تمامی چهار مهارت اصلی (شنیداری، گفتاری، خواندن و نوشتن) به صورت همزمان تقویت می‌شوند. علاوه بر این، با دسترسی به ابزارهای اختصاصی یادگیری که در اختیار شما قرار می‌دهم، می‌توانید فراتر از ساعت کلاس، در یادگیری خود پیشرفت کنید. 
              {"\n\n"}
              تمرکز من بر انتقال کاربردی زبان است تا بتوانید همانطور که در محیط واقعی صحبت می‌شود، فرانسوی را فرا بگیرید.
            </p>
          </div>

        </div>
      </section>

      {/* Why Exactly Me? Section */}
      <section className="py-24 px-4 sm:px-8 bg-striped-pink border-b border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-3 mb-16">
            <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">تمایز آموزشی واقعی</span>
            <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">چرا دقیقا من؟</h2>
            <p className="text-[#222222] text-[17px] sm:text-[20px] leading-relaxed font-light">
              تفاوت کلاس‌های ما در شخصی‌سازی، لهجه بومی، و ابزارهای تمرین روزمره‌ای است که دریافت می‌کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-[#FFFCF6] rounded-[47px] border border-[#FFD6EB] flex flex-col gap-5 shadow-[0_0_9.6px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 rounded-[20px] bg-[#FF91CD]/30 text-[#F06FA7] flex items-center justify-center shadow-inner self-start">
                <GraduationCap className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1A]">۸ سال تجربه زندگی و زیست بومی</h3>
              <p className="text-[#222222] text-[15px] sm:text-[17px] leading-relaxed font-light text-right">
                برخلاف متدهای خشک، لهجه واقعی، عبارات کوچه بازاری و ساختار صحبت روزمره در پاریس و مونترال را یاد می‌گیرید؛ همانطور که فرانسوی‌ها واقعاً صحبت می‌کنند.
              </p>
            </div>

            <div className="p-8 bg-[#FFFCF6] rounded-[47px] border border-[#FFD6EB] flex flex-col gap-5 shadow-[0_0_9.6px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 rounded-[20px] bg-[#FF91CD]/30 text-[#F06FA7] flex items-center justify-center shadow-inner self-start">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1A]">تحصیلات کاملاً آکادمیک و معتبر</h3>
              <p className="text-[#222222] text-[15px] sm:text-[17px] leading-relaxed font-light text-right">
                فارغ‌التحصیل کارشناسی ارشد مطالعات فرانسه از دانشگاه تهران و لیسانس مترجمی از علامه طباطبایی. یعنی اصول گرامر و آموزش را علمی بلد هستم.
              </p>
            </div>

            <div className="p-8 bg-[#FFFCF6] rounded-[47px] border border-[#FFD6EB] flex flex-col gap-5 shadow-[0_0_9.6px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 rounded-[20px] bg-[#FF91CD]/30 text-[#F06FA7] flex items-center justify-center shadow-inner self-start">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1A]">پنل هوشمند و ابزارهای انحصاری</h3>
              <p className="text-[#222222] text-[15px] sm:text-[17px] leading-relaxed font-light text-right">
                باشگاه واژگان هوشمند با تلفظ صوتی، فلش‌کارت‌های تعاملی، آزمون‌های مستمر، و کلوپ مکالمه به همراه هوش مصنوعی پشتیبان ۲۴ ساعته.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Classes / Levels Section */}
      <section id="classes" className="py-24 px-4 sm:px-8 bg-[#FFFCF6] border-b border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
            <div className="flex flex-col gap-2 text-right">
              <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">کلاس‌های در حال ثبت نام</span>
              <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">برنامه ترم جدید آموزش زبان فرانسه</h2>
              <p className="text-[#222222] text-[15px] sm:text-[17px] max-w-2xl mt-1 font-light">
                سطح خود را انتخاب کنید و همین امروز ثبت نام خود را از طریق پنل کاربری نهایی کنید. کلاس‌ها به سرعت تکمیل می‌شوند.
              </p>
            </div>
            <button 
              onClick={() => onOpenAuth()}
              className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-semibold text-sm px-8 py-3.5 rounded-[30px] transition-all shadow-[0_0_9.6px_rgba(0,0,0,0.08)] shrink-0"
            >
              مشاهده پنل و ثبت‌نام در دوره
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {classes.filter((c) => !c.isBooking).map((c) => (
              <div key={c.id} className="bg-[#FFFCF6] rounded-[47px] border border-[#FFD6EB] overflow-hidden shadow-[0_0_9.6px_rgba(0,0,0,0.08)] flex flex-col justify-between">
                <div>
                  <div className="p-6 border-b border-[#FFD6EB] flex items-center justify-between">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      c.type === "private" ? "bg-purple-50 text-purple-600 border border-purple-100" :
                      c.type === "semi-private" ? "bg-sky-50 text-sky-600 border border-sky-100" :
                      "bg-[#FF91CD]/20 text-[#F06FA7] border border-[#FFD6EB]"
                    }`}>
                      {c.type === "private" ? "خصوصی (۱ نفره)" :
                       c.type === "semi-private" ? "نیمه‌خصوصی (۲ تا ۳ نفره)" :
                       "گروهی (محدود)"}
                    </span>
                    <span className="bg-[#1A1A1A] text-white text-xs font-bold font-mono px-3 py-1 rounded-[8px]">
                      {c.level}
                    </span>
                  </div>
                  
                  <div className="p-8 flex flex-col gap-3">
                    <h3 className="text-xl font-bold text-[#1A1A1A]">{c.title}</h3>
                    <p className="text-[#222222] text-[14px] sm:text-[15px] leading-relaxed font-light text-right">{c.description}</p>
                    
                    <div className="flex items-center gap-2 text-[#222222] text-xs font-semibold border-t border-[#FFD6EB] pt-4 mt-4">
                      <Clock className="w-4 h-4 text-[#F06FA7]" />
                      <span>برنامه زمانی: {c.schedule}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-[#FFFCF6] border-t border-[#FFD6EB] flex items-center justify-between">
                  <span className="text-[11px] text-green-600 font-extrabold flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span>ظرفیت محدود باقی‌مانده</span>
                  </span>
                  <button 
                    onClick={() => onOpenAuth()}
                    className="text-[#1A1A1A] hover:text-[#F06FA7] text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    ثبت نام و پرداخت شهریه
                    <ArrowRight className="w-3.5 h-3.5 rotate-180 text-[#F06FA7]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (Quoted Tweets of Students) */}
      <section className="py-24 px-4 sm:px-8 bg-striped-pink border-b border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto text-center">
          <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">نظرات و بازخوردهای زبان‌آموزان</span>
          <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight mt-2 mb-12">توییت‌های ثبت‌شده هنرجویان ما 💬</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto text-right">
            {/* Tweet 1 */}
            <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[24px] p-6 shadow-[4px_4px_0px_0px_#FFD6EB] flex flex-col justify-between gap-4 hover:translate-y-[-2px] transition-all">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#FF91CD]/30 border border-[#FFD6EB] flex items-center justify-center font-bold text-[#1A1A1A] text-sm shrink-0">
                    MR
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-extrabold text-[#1A1A1A] text-sm">محمدحسین راد</span>
                      <span className="w-4 h-4 bg-sky-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold" title="Verified">✓</span>
                    </div>
                    <span className="text-xs text-stone-400 font-mono" style={{ direction: "ltr" }}>@mohammad_rad</span>
                  </div>
                </div>
                <span className="text-stone-400 text-sm">𝕏</span>
              </div>
              <p className="text-stone-800 text-sm leading-relaxed whitespace-pre-line font-light">
                برای مهاجرت به کبک نیاز مبرم به B2 تف داشتم. کلاس‌های خانم دانشیار مثل معجزه بود! روش تدریس دلسوزانه به همراه پنل فوق‌العاده هوشمند و فلش‌کارت‌های صوتی کمک کرد ظرف ۶ ماه به نمره رؤیایی‌ام برسم. مرسی استاد! 🙏🇫🇷
              </p>
              <div className="border-t border-[#FFD6EB]/60 pt-3 text-[10px] text-stone-400 font-mono flex justify-between items-center">
                <span>۱۰:۲۴ ق.ظ · ۵ تیر ۱۴۰۵</span>
                <span className="text-[#F06FA7] font-semibold">توصیه شده ★</span>
              </div>
            </div>

            {/* Tweet 2 */}
            <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[24px] p-6 shadow-[4px_4px_0px_0px_#FFD6EB] flex flex-col justify-between gap-4 hover:translate-y-[-2px] transition-all">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#FF91CD]/30 border border-[#FFD6EB] flex items-center justify-center font-bold text-[#1A1A1A] text-sm shrink-0">
                    SA
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-extrabold text-[#1A1A1A] text-sm">شیما اکبری</span>
                      <span className="w-4 h-4 bg-sky-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold" title="Verified">✓</span>
                    </div>
                    <span className="text-xs text-stone-400 font-mono" style={{ direction: "ltr" }}>@shima_lyon</span>
                  </div>
                </div>
                <span className="text-stone-400 text-sm">𝕏</span>
              </div>
              <p className="text-stone-800 text-sm leading-relaxed whitespace-pre-line font-light">
                من فرانسه رو از صفرِ مطلق پیش خانم دانشیار شروع کردم. از گرامر همیشه وحشت داشتم ولی ایشون با جادوی مثال‌های فارسی و فرمول‌های ساده تمام گره‌های ذهنی من رو باز کردن. الان دانشجوی لیون هستم و کاملاً راحت صحبت می‌کنم! ☕🇫🇷
              </p>
              <div className="border-t border-[#FFD6EB]/60 pt-3 text-[10px] text-stone-400 font-mono flex justify-between items-center">
                <span>۴:۱۵ ب.ظ · ۲ تیر ۱۴۰۵</span>
                <span className="text-[#F06FA7] font-semibold">توصیه شده ★</span>
              </div>
            </div>

            {/* Tweet 3 */}
            <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[24px] p-6 shadow-[4px_4px_0px_0px_#FFD6EB] flex flex-col justify-between gap-4 hover:translate-y-[-2px] transition-all">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#FF91CD]/30 border border-[#FFD6EB] flex items-center justify-center font-bold text-[#1A1A1A] text-sm shrink-0">
                    RR
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-extrabold text-[#1A1A1A] text-sm">رها رسولی</span>
                      <span className="w-4 h-4 bg-sky-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold" title="Verified">✓</span>
                    </div>
                    <span className="text-xs text-stone-400 font-mono" style={{ direction: "ltr" }}>@raha_rasouli</span>
                  </div>
                </div>
                <span className="text-stone-400 text-sm">𝕏</span>
              </div>
              <p className="text-stone-800 text-sm leading-relaxed whitespace-pre-line font-light">
                نظم خانم دانشیار توی تدریس بی‌نظیره. تمرینات منظم کلاسی، ضبط صدا و پیگیری هفتگی‌شون باعث پیشرفت سریع می‌شه. در ضمن هوش مصنوعی داخل پنل‌شون هم فوق‌العاده‌ست؛ هروقت مشکلی داشتم گرامرم رو تصحیح می‌کرد! 🤖✨
              </p>
              <div className="border-t border-[#FFD6EB]/60 pt-3 text-[10px] text-stone-400 font-mono flex justify-between items-center">
                <span>۹:۰۲ ب.ظ · ۳۰ خرداد ۱۴۰۵</span>
                <span className="text-[#F06FA7] font-semibold">توصیه شده ★</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing / Class Types Plans */}
      <section id="pricing" className="py-24 px-4 sm:px-8 bg-[#FFFCF6] border-b border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-3 mb-16">
            <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">سرمایه‌گذاری روی آینده شما</span>
            <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">پلن‌های منعطف شهریه و کلاس‌ها</h2>
            <p className="text-[#222222] text-[17px] sm:text-[20px] leading-relaxed font-light">
              ما پکیج‌های متنوعی برای پاسخ به هر نوع بودجه و بازه زمانی آماده کرده‌ایم. با انتخاب یکی از پکیج‌ها، ثبت نام خود را از پنل آغاز کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Plan 1 */}
            <div className="bg-[#FFFCF6] p-8 rounded-[47px] border border-[#FFD6EB] shadow-[0_0_9.6px_rgba(0,0,0,0.08)] flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-4 text-right">
                <span className="text-[#F06FA7] font-black text-xs sm:text-sm">پکیج طلایی مکالمه</span>
                <h3 className="text-2xl font-bold text-[#1A1A1A]">کلاس‌های خصوصی</h3>
                <p className="text-[#222222]/85 text-xs sm:text-sm leading-relaxed font-light">آموزش ۱۰۰٪ اختصاصی و شخصی‌سازی شده متناسب با سطح و نیاز فردی شما.</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-[32px] font-black text-[#FF91CD] tracking-tight font-sans">تماس بگیرید</span>
                </div>
                <ul className="flex flex-col gap-3 border-t border-[#FFD6EB] pt-6 mt-4 text-xs sm:text-sm text-[#222222]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">برنامه‌ریزی کاملاً اختصاصی برای هر دانش‌آموز</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">امکان تغییر ساعت کلاس با هماهنگی قبلی</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">دسترسی نامحدود به دستیار هوش مصنوعی</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">ارائه فیدبک کتبی اختصاصی در پایان هر جلسه</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={() => onOpenAuth()}
                className="w-full bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-semibold text-sm py-3.5 rounded-[30px] transition-all shadow-[0_0_9.6px_rgba(0,0,0,0.08)] mt-8 border-none"
              >
                رزرو وقت مشاوره خصوصی
              </button>
            </div>

            {/* Plan 2 */}
            <div className="bg-[#FFFCF6] p-8 rounded-[47px] border-2 border-[#F06FA7] shadow-[0_0_25px_rgba(240,111,167,0.15)] flex flex-col justify-between relative overflow-hidden hover:shadow-lg transition-shadow">
              <div className="absolute top-4 left-4 bg-[#F06FA7] text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-[16px]">
                محبوب‌ترین
              </div>
              <div className="flex flex-col gap-4 text-right">
                <span className="text-[#F06FA7] font-black text-xs sm:text-sm">آمادگی جامع آزمون</span>
                <h3 className="text-2xl font-bold text-[#1A1A1A]">نیمه‌خصوصی (۳ نفره)</h3>
                <p className="text-[#222222]/85 text-xs sm:text-sm leading-relaxed font-light">بهترین موازنه بین بازدهی مکالمه و هزینه شهریه در قالب گروه‌های کوچک دوست‌داشتنی.</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-[32px] font-black text-[#FF91CD] tracking-tight font-sans">۴,۹۰۰,۰۰۰</span>
                  <span className="text-xs text-[#222222] font-semibold">تومان / ترم (۱۰ جلسه)</span>
                </div>
                <ul className="flex flex-col gap-3 border-t border-[#FFD6EB] pt-6 mt-4 text-xs sm:text-sm text-[#222222]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">حداکثر ظرفیت فقط ۳ نفر برای فرصت صحبت حداکثر</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">پشتیبانی مداوم تلگرام برای رفع اشکال گروهی</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">آزمون‌های شبیه‌ساز پایان ترم رایگان</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">ضبط تمام جلسات جهت مرور چندباره کلاس</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={() => onOpenAuth()}
                className="w-full bg-[#F06FA7] hover:bg-[#F06FA7]/90 text-white font-semibold text-sm py-3.5 rounded-[30px] transition-all shadow-[0_0_9.6px_rgba(0,0,0,0.08)] mt-8 border-none"
              >
                عضویت در کلاس‌های نیمه‌خصوصی
              </button>
            </div>

            {/* Plan 3 */}
            <div className="bg-[#FFFCF6] p-8 rounded-[47px] border border-[#FFD6EB] shadow-[0_0_9.6px_rgba(0,0,0,0.08)] flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-4 text-right">
                <span className="text-[#F06FA7] font-black text-xs sm:text-sm">آموزش اقتصادی و منظم</span>
                <h3 className="text-2xl font-bold text-[#1A1A1A]">دوره‌های گروهی آنلاین</h3>
                <p className="text-[#222222]/85 text-xs sm:text-sm leading-relaxed font-light">یادگیری گروهی شاداب به همراه تعامل بالا و برنامه‌ریزی منظم هفتگی.</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-[32px] font-black text-[#FF91CD] tracking-tight font-sans">۲,۸۰۰,۰۰۰</span>
                  <span className="text-xs text-[#222222] font-semibold">تومان / ترم (۱۲ جلسه)</span>
                </div>
                <ul className="flex flex-col gap-3 border-t border-[#FFD6EB] pt-6 mt-4 text-xs sm:text-sm text-[#222222]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">برنامه هفتگی ثابت و منظم شنبه/دوشنبه</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">دسترسی به تمام بسته‌های فلش‌کارت پنل</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">تکالیف منظم و تصحیح هفتگی توسط استاد</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F06FA7]" />
                    <span className="font-light">عضویت در تالار گفتگو کلاسی</span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={() => onOpenAuth()}
                className="w-full bg-[#1A1A1A] hover:bg-black text-white font-semibold text-sm py-3.5 rounded-[30px] transition-all shadow-[0_0_9.6px_rgba(0,0,0,0.08)] mt-8 border-none"
              >
                ثبت نام در دوره گروهی
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Posts Preview */}
      <section id="blog" className="py-24 px-4 sm:px-8 bg-striped-pink border-y border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-3 mb-16">
            <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">بلاگ و مقالات آموزشی</span>
            <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">آخرین آموزش‌ها و راهنماهای کاربردی</h2>
            <p className="text-[#222222] text-[17px] sm:text-[20px] leading-relaxed font-light">
              هر هفته مقالات آموزشی جدیدی در حوزه مهاجرت، گرامر، واژگان و ترفندهای آزمون توسط خانم زهرا دانشیار منتشر می‌شود.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {blogPosts.map((post) => (
              <div key={post.id} className="bg-[#FFFCF6] rounded-[32px] border border-[#FFD6EB] overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="p-8 flex flex-col gap-4 text-right">
                  <div className="flex items-center gap-3">
                    <span className="bg-[#FF91CD]/20 text-[#F06FA7] border border-[#FFD6EB] text-[10px] font-bold px-3 py-1 rounded-[12px]">
                      {post.tags[0] || "آموزش زبان"}
                    </span>
                    <span className="text-[11px] text-[#222222]/60 font-medium font-mono">{post.publishDate}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#1A1A1A] hover:text-[#F06FA7] cursor-pointer transition-colors" onClick={() => onReadBlogPost(post)}>
                    {post.title}
                  </h3>
                  <p className="text-[#222222] text-xs sm:text-sm leading-relaxed font-light">{post.excerpt}</p>
                </div>
                
                <div className="px-8 pb-8 text-right border-t border-[#FFD6EB]/40 pt-4">
                  <button 
                    onClick={() => onReadBlogPost(post)}
                    className="text-[#F06FA7] hover:text-[#FF91CD] font-bold text-xs flex items-center gap-1.5 transition-colors bg-transparent border-none"
                  >
                    مطالعه کامل مقاله
                    <ArrowRight className="w-3.5 h-3.5 rotate-180 text-[#F06FA7]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rules Section (Video Placeholder) */}
      <section id="rules" className="py-24 px-4 sm:px-8 bg-striped-pink border-b border-[#FFD6EB]">
        <div className="max-w-4xl mx-auto text-center flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">تعهد و نظم کلاسی</span>
            <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">قوانین و مقررات آموزشی دوره‌ها 📜</h2>
            <p className="text-[#222222] text-[15px] sm:text-[17px] font-light max-w-2xl mx-auto mt-2 text-right sm:text-center leading-relaxed">
              برای حفظ کیفیت بالا و بازدهی حداکثری دوره‌ها، رعایت قوانین آموزشی و نظم حضور الزامی است. لطفاً پیش از ثبت‌نام حتماً ویدیوی قوانین زیر را مشاهده کنید.
            </p>
          </div>

          {/* Video Placeholder Container */}
          <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[32px] p-6 sm:p-8 shadow-[6px_6px_0px_0px_#FFD6EB] relative overflow-hidden aspect-video flex flex-col items-center justify-center group">
            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            
            <div className="w-20 h-20 rounded-full bg-[#FF91CD] text-black flex items-center justify-center shadow-[0_4px_15px_rgba(255,145,205,0.4)] cursor-pointer hover:scale-105 transition-transform duration-300 z-10 border-2 border-[#FFFCF6]">
              <span className="text-2xl mr-[-2px]">▶</span>
            </div>

            <div className="mt-6 z-10">
              <h3 className="text-lg font-extrabold text-[#1A1A1A] mb-2">ویدیوی راهنمای قوانین کلاس‌ها</h3>
              <p className="text-xs sm:text-sm text-stone-500 font-light max-w-md">
                فایل ویدیو به زودی توسط استاد بارگذاری خواهد شد. (در حال حاضر از این بخش به عنوان پیش‌نمایش استفاده می‌شود)
              </p>
            </div>

            <div className="absolute bottom-4 right-4 bg-[#FF91CD]/20 border border-[#FFD6EB] px-3.5 py-1.5 rounded-full text-[10px] font-bold text-[#F06FA7]">
              مدت زمان: ۴:۱۵ دقیقه
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="py-24 px-4 sm:px-8 bg-[#FFFCF6] border-b border-[#FFD6EB]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center flex flex-col gap-3 mb-12">
            <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">پاسخ به سوالات شما</span>
            <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">سوالات متداول زبان‌آموزان</h2>
          </div>

          <div className="flex flex-col gap-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-[#FFFCF6] border border-[#FFD6EB] rounded-[24px] overflow-hidden transition-all duration-200 shadow-[0_0_9.6px_rgba(0,0,0,0.04)]"
              >
                <button 
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-right flex items-center justify-between font-bold text-[#1A1A1A] text-sm sm:text-base hover:bg-[#FFD6EB]/10 transition-colors border-none cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-[#F06FA7] shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-[#F06FA7] transition-transform duration-200 shrink-0 ${activeFaq === idx ? "rotate-180" : ""}`} />
                </button>
                
                <div 
                  className={`transition-all duration-200 ease-in-out border-t border-[#FFD6EB]/40 ${
                    activeFaq === idx ? "max-h-[300px] p-6 bg-[#FFFCF6]" : "max-h-0 overflow-hidden"
                  }`}
                >
                  <p className="text-[#222222] text-xs sm:text-sm leading-relaxed text-right font-light">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-4 sm:px-8 bg-striped-pink">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-5 flex flex-col gap-6 text-right justify-center">
            <span className="text-[19px] sm:text-[24px] font-semibold text-[#F06FA7] font-sans">مشاوره و پشتیبانی</span>
            <h2 className="text-[35px] sm:text-[45px] font-bold text-[#1A1A1A] tracking-tight leading-tight">با ما در ارتباط باشید</h2>
            <p className="text-[#222222] text-[15px] sm:text-[17px] leading-relaxed font-light">
              اگر سوالی دارید یا مایلید قبل از ثبت‌نام مشاوره رایگان تلفنی داشته باشید، کافیست فرم روبه‌رو را پر کنید یا مستقیماً با ما از روش‌های زیر ارتباط بگیرید.
            </p>

            <div className="flex flex-col gap-4 mt-4 text-[#222222] text-xs sm:text-sm">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[16px] bg-[#FF91CD]/20 text-[#F06FA7] flex items-center justify-center shrink-0 border border-[#FFD6EB]">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] text-[#222222]/60 font-semibold">شماره تماس / تلگرام / واتس‌اپ</span>
                  <span className="font-mono font-bold tracking-wider text-[#1A1A1A]">۰۹۱۲-۳۴۵-۶۷۸۹</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[16px] bg-[#FF91CD]/20 text-[#F06FA7] flex items-center justify-center shrink-0 border border-[#FFD6EB]">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] text-[#222222]/60 font-semibold">پست الکترونیکی</span>
                  <span className="font-mono font-bold text-[#1A1A1A]">info@ohlala.fr</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFCF6] p-8 sm:p-12 rounded-[47px] border border-[#FFD6EB] shadow-[0_0_25px_rgba(0,0,0,0.06)]">
            {contactSubmitted ? (
              <div className="h-full flex flex-col items-center justify-center py-12 text-center gap-3">
                <div className="w-16 h-16 rounded-full bg-green-50 text-green-500 flex items-center justify-center border-2 border-green-200 animate-bounce">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-[#1A1A1A]">پیام شما با موفقیت ارسال شد</h3>
                <p className="text-[#222222] text-xs sm:text-sm max-w-sm font-light">
                  ممنون از پیام شما. همکاران ما در اولین فرصت (حداکثر ۱۲ ساعت آینده) برای مشاوره اولیه با شما تماس خواهند گرفت.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="flex flex-col gap-6 text-right">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#1A1A1A]">نام و نام خانوادگی <span className="text-[#F06FA7]">*</span></label>
                    <input 
                      type="text" 
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="bg-white border border-[#FFD6EB] rounded-[16px] px-4 py-3 text-[#222222] text-sm focus:outline-none focus:border-[#F06FA7]"
                      placeholder="مثال: علی محمدی"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#1A1A1A]">ایمیل یا شماره همراه <span className="text-[#F06FA7]">*</span></label>
                    <input 
                      type="text" 
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="bg-white border border-[#FFD6EB] rounded-[16px] px-4 py-3 text-[#222222] text-sm focus:outline-none focus:border-[#F06FA7] font-mono text-left"
                      placeholder="09123456789"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#1A1A1A]">سطح فعلی زبان شما</label>
                  <select 
                    value={contactForm.level}
                    onChange={(e) => setContactForm({ ...contactForm, level: e.target.value })}
                    className="bg-white border border-[#FFD6EB] rounded-[16px] px-4 py-3 text-[#222222] text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7]"
                  >
                    <option value="beginner">مبتدی (هیچ پیش‌زمینه‌ای ندارم)</option>
                    <option value="a1">آشنایی جزئی (سطح A1)</option>
                    <option value="a2">متوسط رو به پایین (سطح A2)</option>
                    <option value="b1_up">متوسط به بالا (سطح B1 یا B2)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#1A1A1A]">پیغام یا سوال شما <span className="text-[#F06FA7]">*</span></label>
                  <textarea 
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="bg-white border border-[#FFD6EB] rounded-[16px] px-4 py-3 text-[#222222] text-sm focus:outline-none focus:border-[#F06FA7] resize-none"
                    placeholder="مثال: مایل به شرکت در کلاس‌های گروهی آمادگی آزمون تف هستم..."
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-semibold text-sm py-3.5 rounded-[30px] transition-all shadow-[0_0_9.6px_rgba(0,0,0,0.08)] mt-2 border-none cursor-pointer"
                >
                  ارسال درخواست مشاوره رایگان
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#FFFCF6] text-[#222222] text-xs sm:text-sm py-12 px-4 sm:px-8 border-t border-[#FFD6EB]">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FF91CD] flex items-center justify-center text-black font-black text-xl shrink-0 border border-[#FFD6EB] shadow-sm">
              O!
            </div>
            <div className="text-right">
              <span className="text-[#1A1A1A] font-bold text-base block">Oh La La Français</span>
              <p className="text-[10px] text-[#222222]/70 font-medium">پلتفرم تخصصی آموزش زبان فرانسه • استاد زهرا دانشیار</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] sm:text-xs font-semibold">
            <a href="#about" className="hover:text-[#F06FA7] transition-colors">درباره ما</a>
            <span className="text-[#FFD6EB]">•</span>
            <a href="#classes" className="hover:text-[#F06FA7] transition-colors">کلاس‌ها</a>
            <span className="text-[#FFD6EB]">•</span>
            <a href="#pricing" className="hover:text-[#F06FA7] transition-colors">شهریه</a>
            <span className="text-[#FFD6EB]">•</span>
            <a href="#blog" className="hover:text-[#F06FA7] transition-colors">بلاگ</a>
          </div>

          <p className="text-[10px] text-[#222222]/50 text-center font-mono">
            &copy; 2026 Oh La La Français. Built with high-fidelity for Hostinger Deployment.
          </p>
        </div>
      </footer>
    </div>
  );
}
