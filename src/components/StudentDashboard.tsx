/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Clock, 
  CheckCircle2, 
  HelpCircle, 
  Volume2, 
  Download, 
  Play, 
  Send, 
  ArrowRight, 
  RotateCcw,
  Sparkles,
  FileText,
  User as UserIcon,
  Video,
  LogOut,
  Calendar,
  Layers,
  BookOpenCheck,
  Brain,
  Award,
  ChevronLeft,
  Mail,
  Mic,
  Image as ImageIcon,
  Trash2
} from "lucide-react";
import { 
  User, 
  Class, 
  Enrollment, 
  Homework, 
  HomeworkStatus, 
  FlashcardSet, 
  Flashcard, 
  FlashcardProgress, 
  Quiz, 
  Question, 
  Choice, 
  QuizSubmission, 
  Resource,
  ChatMessage,
  Message
} from "../types.js";

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
  onUpdateUser?: (u: User) => void;
}

export default function StudentDashboard({ user, onLogout, onUpdateUser }: StudentDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"classes" | "flashcards" | "quizzes" | "resources" | "ai-chat" | "messages">("classes");

  // State data fetched from backend APIs
  const [classes, setClasses] = useState<Class[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [homeworkStatuses, setHomeworkStatuses] = useState<HomeworkStatus[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSet[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [flashcardProgress, setFlashcardProgress] = useState<FlashcardProgress[]>([]);
  const [selectedSet, setSelectedSet] = useState<FlashcardSet | null>(null);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [submissions, setSubmissions] = useState<QuizSubmission[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({}); // questionId -> choiceId
  const [quizTimeLeft, setQuizTimeLeft] = useState(0);
  const [quizTimerActive, setQuizTimerActive] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizSubmission | null>(null);

  const [resources, setResources] = useState<Resource[]>([]);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Custom Flashcard set creation
  const [showCreateSetModal, setShowCreateSetModal] = useState(false);
  const [newSetName, setNewSetName] = useState("");
  const [newSetDesc, setNewSetDesc] = useState("");
  const [newSetLevel, setNewSetLevel] = useState("A1");

  // Custom Flashcard creation
  const [showCreateCardModal, setShowCreateCardModal] = useState(false);
  const [newCardFrench, setNewCardFrench] = useState("");
  const [newCardTranslation, setNewCardTranslation] = useState(""); // Persian or English translation
  const [newCardExample, setNewCardExample] = useState("");

  // Booking private class states (Google Calendar Integration)
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingLevel, setBookingLevel] = useState("A1");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState("");

  const handleBookClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !bookingTime) return;
    setBookingLoading(true);
    try {
      const scheduleString = `${bookingDate} ساعت ${bookingTime}`;
      const resClass = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `جلسه خصوصی رزرو شده - ${user.name}`,
          description: `جلسه گرامر و مکالمه فشرده اختصاصی (رزرو شده آنلاین هماهنگ با تقویم Google Calendar)`,
          level: bookingLevel,
          type: "private",
          schedule: scheduleString,
          meetingLink: `https://meet.google.com/private-session-${Math.random().toString(36).substr(2, 4)}`,
          isBooking: true,
          createdByStudentId: user.id
        })
      });
      if (resClass.ok) {
        const newClass = await resClass.json();
        // Now enroll the user in this class
        const resEnroll = await fetch("/api/classes/enroll", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            classId: newClass.id
          })
        });
        if (resEnroll.ok) {
          setBookingSuccessMsg(`کلاس خصوصی شما با موفقیت برای تاریخ ${bookingDate} ساعت ${bookingTime} در تقویم رزرو شد و لینک اختصاصی Google Meet تولید گردید!`);
          setBookingDate("");
          setBookingTime("");
          fetchClasses(); // Refresh classes list
          setTimeout(() => setBookingSuccessMsg(""), 6000);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBookingLoading(false);
    }
  };

  // Handle creating custom flashcard set
  const handleCreateSet = async () => {
    if (!newSetName.trim()) return;
    try {
      const res = await fetch("/api/flashcards/set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newSetName,
          description: newSetDesc || `مجموعه اختصاصی ${user.name}`,
          level: newSetLevel,
          isPublic: false
        })
      });
      if (res.ok) {
        fetchFlashcards();
        setShowCreateSetModal(false);
        setNewSetName("");
        setNewSetDesc("");
        setNewSetLevel("A1");
      }
    } catch (e) { console.error(e); }
  };

  // Handle creating custom flashcard
  const handleCreateCard = async (setId: string) => {
    if (!newCardFrench.trim() || !newCardTranslation.trim()) return;
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setId,
          french: newCardFrench,
          persian: newCardTranslation,
          example: newCardExample
        })
      });
      if (res.ok) {
        fetchFlashcards();
        setShowCreateCardModal(false);
        setNewCardFrench("");
        setNewCardTranslation("");
        setNewCardExample("");
      }
    } catch (e) { console.error(e); }
  };

  // Homework submit modal/textbox state
  const [submittingHw, setSubmittingHw] = useState<Homework | null>(null);
  const [hwText, setHwText] = useState("");
  const [hwImage, setHwImage] = useState("");
  const [hwAudio, setHwAudio] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Learner Type selections
  const [selectedLearnerType, setSelectedLearnerType] = useState<"new" | "existing" | null>(user.learnerType || null);
  const [showTrialScheduler, setShowTrialScheduler] = useState(false);
  const [trialTimeSelection, setTrialTimeSelection] = useState("");
  const [submittingType, setSubmittingType] = useState(false);

  const handleSelectLearnerType = async (type: "new" | "existing", trialTime?: string) => {
    setSubmittingType(true);
    try {
      const res = await fetch(`/api/students/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerType: type,
          trialClassTime: trialTime || ""
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (onUpdateUser && data.user) {
          onUpdateUser(data.user);
        }
        setSelectedLearnerType(type);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingType(false);
    }
  };

  // Recording logic
  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          setHwAudio(reader.result as string);
        };
        reader.readAsDataURL(audioBlob);
        
        // stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("دسترسی به میکروفون امکان‌پذیر نیست. لطفاً دسترسی را تأیید کنید یا فایل صوتی آپلود نمایید.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setHwImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setHwAudio(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // AI Chat Bot state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: `سلام ${user.name} عزیز! من زهرا دانشیار هستم، معلم زبان فرانسه شما. خوشحالم که داری تمرین می‌کنی! هروقت سوالی درباره گرامر، لغات، نحوه تلفظ یا کارهای کلاسی داشتی این‌جا بنویس تا بلافاصله راهنماییت کنم. Bonjour et bienvenue!`,
      timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [userMsg, setUserMsg] = useState("");
  const [aiTyping, setAiTyping] = useState(false);

  // Load all initial data on mount
  useEffect(() => {
    fetchClasses();
    fetchHomework();
    fetchFlashcards();
    fetchQuizzes();
    fetchResources();
    fetchMessages();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await fetch("/api/classes");
      const data = await res.json();
      setClasses(data.classes || []);
      setEnrollments(data.enrollments || []);
    } catch (e) { console.error(e); }
  };

  const fetchHomework = async () => {
    try {
      const res = await fetch("/api/homework");
      const data = await res.json();
      setHomework(data.homework || []);
      setHomeworkStatuses(data.homeworkStatuses || []);
    } catch (e) { console.error(e); }
  };

  const fetchFlashcards = async () => {
    try {
      const res = await fetch("/api/flashcards");
      const data = await res.json();
      setFlashcardSets(data.sets || []);
      setFlashcards(data.cards || []);
      setFlashcardProgress(data.progress || []);
    } catch (e) { console.error(e); }
  };

  const fetchQuizzes = async () => {
    try {
      const res = await fetch("/api/quizzes");
      const data = await res.json();
      setQuizzes(data.quizzes || []);
      setQuestions(data.questions || []);
      setChoices(data.choices || []);
      setSubmissions(data.submissions || []);
    } catch (e) { console.error(e); }
  };

  const fetchResources = async () => {
    try {
      const res = await fetch("/api/resources");
      const data = await res.json();
      setResources(data.resources || []);
    } catch (e) { console.error(e); }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/messages");
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (e) { console.error(e); }
  };

  // Student specific data helpers
  const enrolledClassIds = enrollments.filter(e => e.userId === user.id).map(e => e.classId);
  const myClasses = classes.filter(c => enrolledClassIds.includes(c.id));
  const myHomework = homework.filter(hw => enrolledClassIds.includes(hw.classId));

  // Homework submission
  const submitHomework = async () => {
    if (!submittingHw) return;
    try {
      const res = await fetch("/api/homework/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeworkId: submittingHw.id,
          userId: user.id,
          submissionText: hwText,
          submissionImage: hwImage,
          submissionAudio: hwAudio
        })
      });
      if (res.ok) {
        fetchHomework();
        setSubmittingHw(null);
        setHwText("");
        setHwImage("");
        setHwAudio("");
      }
    } catch (e) { console.error(e); }
  };

  // Pronounce French words using browser's TTS
  const speakFrench = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "fr-FR";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("TTS on your browser is unsupported.");
    }
  };

  // Toggle flashcard progress (Known / Unknown)
  const setCardProgress = async (cardId: string, known: boolean) => {
    try {
      const res = await fetch("/api/flashcards/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, cardId, known })
      });
      if (res.ok) {
        fetchFlashcards();
      }
    } catch (e) { console.error(e); }
  };

  // Quiz Timer implementation
  useEffect(() => {
    let interval: any;
    if (quizTimerActive && quizTimeLeft > 0) {
      interval = setInterval(() => {
        setQuizTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (quizTimeLeft === 0 && quizTimerActive) {
      submitQuizAnswers();
    }
    return () => clearInterval(interval);
  }, [quizTimerActive, quizTimeLeft]);

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setQuizAnswers({});
    setQuizResult(null);
    setQuizTimeLeft(quiz.timeLimit * 60);
    setQuizTimerActive(true);
  };

  const submitQuizAnswers = async () => {
    if (!activeQuiz) return;
    setQuizTimerActive(false);
    try {
      const res = await fetch("/api/quizzes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: activeQuiz.id,
          userId: user.id,
          answers: quizAnswers
        })
      });
      const data = await res.json();
      if (data.success) {
        setQuizResult(data.submission);
        fetchQuizzes();
      }
    } catch (e) { console.error(e); }
  };

  // Send message to Gemini AI Coach
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsg.trim() || aiTyping) return;

    const newMsg: ChatMessage = {
      id: `m-${Math.random()}`,
      sender: "user",
      text: userMsg,
      timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
    };

    const updatedMessages = [...chatMessages, newMsg];
    setChatMessages(updatedMessages);
    setUserMsg("");
    setAiTyping(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages })
      });
      const data = await res.json();
      if (data.text) {
        setChatMessages(prev => [...prev, {
          id: `ai-${Math.random()}`,
          sender: "ai",
          text: data.text,
          timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
        }]);
      } else if (data.error) {
        setChatMessages(prev => [...prev, {
          id: `ai-err-${Math.random()}`,
          sender: "ai",
          text: `خطایی رخ داد: ${data.error}`,
          timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
        }]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiTyping(false);
    }
  };

  // Audio Play Simulation
  const handlePlayAudio = (id: string) => {
    if (playingAudioId === id) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(id);
      // Simulate auto stop after 10s
      setTimeout(() => {
        setPlayingAudioId(prev => prev === id ? null : prev);
      }, 10000);
    }
  };

  // Format countdown
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Helper flashcard details
  const currentSetCards = flashcards.filter(c => selectedSet && c.setId === selectedSet.id);
  const currentCard = currentSetCards[currentCardIdx];

  // Number of mastered flashcards in current selected set
  const getSetMastery = (setId: string) => {
    const setCardIds = flashcards.filter(c => c.setId === setId).map(c => c.id);
    const mastered = flashcardProgress.filter(p => p.userId === user.id && setCardIds.includes(p.cardId) && p.known).length;
    return { mastered, total: setCardIds.length };
  };

  if (!user.active) {
    const trialSlots = [
      { day: "شنبه", time: "۱۰:۰۰", date: "شنبه هفته آینده" },
      { day: "شنبه", time: "۱۵:۰۰", date: "شنبه هفته آینده" },
      { day: "دوشنبه", time: "۱۴:۰۰", date: "دوشنبه هفته آینده" },
      { day: "دوشنبه", time: "۱۸:۳۰", date: "دوشنبه هفته آینده" },
      { day: "چهارشنبه", time: "۱۱:۰۰", date: "چهارشنبه هفته آینده" },
      { day: "چهارشنبه", time: "۱۶:۰۰", date: "چهارشنبه هفته آینده" },
    ];

    return (
      <div className="min-h-screen flex flex-col font-sans bg-striped-pink select-none text-right">
        {/* Navigation */}
        <header className="bg-[#FFFCF6] border-b border-[#FFD6EB] px-4 py-4 sm:px-8 shadow-[0_0_9.6px_rgba(0,0,0,0.05)]">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#FF91CD] flex items-center justify-center text-black font-black text-xl shadow-sm">
                O!
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-[#1A1A1A]">Oh La La Français</span>
                <p className="text-[10px] sm:text-xs text-[#F06FA7] font-semibold">پورتال اختصاصی زبان‌آموزان</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="bg-[#FFFCF6] border border-[#FFD6EB] text-[#222222] hover:text-black font-bold text-xs px-4 py-2 rounded-full transition-all cursor-pointer"
            >
              خروج از حساب
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center items-center">
          
          {/* STEP 1: Choose Learner Type */}
          {!user.learnerType && !selectedLearnerType ? (
            <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[32px] p-8 sm:p-12 shadow-[6px_6px_0px_0px_#FFD6EB] text-center flex flex-col items-center gap-6 relative overflow-hidden w-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF91CD]/10 rounded-full blur-2xl"></div>
              
              <div className="w-16 h-16 rounded-full bg-[#FF91CD]/20 border border-[#FFD6EB] flex items-center justify-center text-2xl shadow-inner">
                🎓
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#1A1A1A]">به خانواده Oh La La خوش آمدید! 🎉</h2>
              <p className="text-[#222222] text-sm leading-relaxed font-light">
                سلام <strong className="font-bold text-[#F06FA7]">{user.name}</strong> عزیز! برای راه‌اندازی و شخصی‌سازی هرچه سریع‌تر پنل آموزشی خود، لطفاً وضعیت تحصیلی خود را مشخص فرمایید:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-2">
                
                {/* Option A: New Learner */}
                <button
                  type="button"
                  onClick={() => setShowTrialScheduler(true)}
                  className="bg-white border-2 border-[#FFD6EB] hover:border-[#F06FA7] hover:bg-[#FFFCF6] p-6 rounded-2xl flex flex-col items-center gap-3 transition-all text-center cursor-pointer shadow-sm hover:shadow-md"
                >
                  <span className="text-3xl">🌸</span>
                  <span className="font-extrabold text-[#1A1A1A] text-sm sm:text-base">من زبان‌آموز جدید هستم</span>
                  <p className="text-[11px] text-stone-500 leading-relaxed font-normal">
                    مایل به تعیین سطح، هماهنگی و رزرو جلسه معارفه و آزمایشی آنلاین با استاد هستم.
                  </p>
                </button>

                {/* Option B: Existing Student */}
                <button
                  type="button"
                  onClick={() => handleSelectLearnerType("existing")}
                  disabled={submittingType}
                  className="bg-white border-2 border-[#FFD6EB] hover:border-[#F06FA7] hover:bg-[#FFFCF6] p-6 rounded-2xl flex flex-col items-center gap-3 transition-all text-center cursor-pointer shadow-sm hover:shadow-md"
                >
                  <span className="text-3xl">👥</span>
                  <span className="font-extrabold text-[#1A1A1A] text-sm sm:text-base">از قبل زبان‌آموز شما هستم</span>
                  <p className="text-[11px] text-stone-500 leading-relaxed font-normal">
                    کلاس‌ها و سوابق درسی من ثبت است و منتظر فعال‌سازی مجدد پنل کلاسی توسط استاد می‌باشم.
                  </p>
                </button>

              </div>

              {/* Show Trial Scheduler if New Learner chosen */}
              {showTrialScheduler && (
                <div className="mt-6 border-t-2 border-[#FFD6EB] pt-6 w-full text-right animate-in fade-in slide-in-from-top-4 duration-200">
                  <h4 className="font-extrabold text-stone-850 text-sm mb-3 text-center sm:text-right">⏰ یکی از ساعت‌های خالی استاد را برای جلسه معارفه و آزمایشی رایگان رزرو کنید:</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {trialSlots.map((slot, idx) => {
                      const slotString = `${slot.day} - ساعت ${slot.time} (${slot.date})`;
                      const isSelected = trialTimeSelection === slotString;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setTrialTimeSelection(slotString)}
                          className={`p-2.5 rounded-xl border-2 text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                            isSelected
                              ? "bg-[#FF91CD] text-black border-[#F06FA7] shadow-sm scale-[1.02]"
                              : "bg-white hover:bg-rose-50 text-[#222222] border-[#FFD6EB] hover:border-[#FF91CD]"
                          }`}
                        >
                          <span className="text-[10px] font-bold">{slot.day}</span>
                          <span className="text-xs font-mono font-extrabold">{slot.time}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowTrialScheduler(false)}
                      className="px-4 py-2 text-stone-500 hover:text-stone-800 text-xs font-bold transition-colors cursor-pointer bg-transparent border-none"
                    >
                      بازگشت
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectLearnerType("new", trialTimeSelection)}
                      disabled={!trialTimeSelection || submittingType}
                      className="bg-[#F06FA7] hover:bg-[#F06FA7]/90 disabled:opacity-40 text-white font-extrabold text-xs px-6 py-3 rounded-full transition-all shadow-md cursor-pointer border-none"
                    >
                      تأیید و رزرو نهایی جلسه معارفه 🚀
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* STEP 2: Wait Screen depending on selection */
            <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[32px] p-8 sm:p-12 shadow-[6px_6px_0px_0px_#FFD6EB] text-center flex flex-col items-center gap-6 relative overflow-hidden w-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF91CD]/10 rounded-full blur-2xl"></div>
              
              <div className="w-20 h-20 rounded-full bg-[#FF91CD]/20 border border-[#FFD6EB] flex items-center justify-center text-3xl shadow-inner animate-bounce">
                🌸
              </div>

              {user.learnerType === "new" || selectedLearnerType === "new" ? (
                <>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#1A1A1A]">کلاس معارفه شما با موفقیت هماهنگ شد! 🎉</h2>
                  <p className="text-[#222222] text-sm sm:text-base leading-relaxed text-right font-light">
                    سلام <strong className="font-bold text-[#F06FA7]">{user.name}</strong> عزیز! ثبت‌نام اولیه شما تکمیل گردید و ساعت حضور شما رزرو شد.
                    <br /><br />
                    زمان جلسه معارفه و آزمایشی آنلاین شما:
                    <span className="block bg-[#FF91CD]/30 text-black border border-[#FFD6EB] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold text-center my-3">
                      📅 {user.trialClassTime || trialTimeSelection || "رزرو شده"}
                    </span>
                    استاد <strong className="font-bold text-[#1A1A1A]">زهرا دانشیار</strong> در زمان مشخص‌شده با شما تماس گرفته و لینک کلاس را برای تشکیل جلسه معارفه فعال خواهند کرد. پس از پایان جلسه آزمایشی، کل پنل شما (تکالیف صوتی، فلش‌کارت‌ها، آزمون‌ها و هوش مصنوعی) به طور خودکار فعال خواهد شد!
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#1A1A1A]">در انتظار فعال‌سازی سابقه آموزشی شما ⏳</h2>
                  <p className="text-[#222222] text-sm sm:text-base leading-relaxed text-right font-light">
                    سلام <strong className="font-bold text-[#F06FA7]">{user.name}</strong> عزیز! شما وضعیت خود را به عنوان **هنرجوی قبلی استاد زهرا دانشیار** ثبت نموده‌اید.
                    <br /><br />
                    در حال حاضر حساب شما در وضعیت <span className="bg-[#FF91CD]/30 text-[#F06FA7] border border-[#FFD6EB] px-3.5 py-1 rounded-full text-xs font-bold inline-block">در انتظار هماهنگی و بارگذاری طرح درس</span> قرار دارد. استاد در حال بررسی و بارگذاری تاریخچه کلاسی، سوابق درسی و برنامه شخصی (Lesson Plan) شما هستند تا دسترسی کامل شما به پنل هوشمند فعال شود.
                  </p>
                </>
              )}

              <div className="bg-[#FF91CD]/5 border border-[#FFD6EB] p-6 rounded-[24px] w-full text-right flex flex-col gap-3">
                <h4 className="font-extrabold text-[#1A1A1A] text-sm">مراحل بعدی چیست؟</h4>
                <ul className="flex flex-col gap-2.5 text-xs text-[#222222]">
                  <li className="flex items-start gap-2">
                    <span className="text-[#F06FA7] font-bold">۱.</span>
                    <span>تأیید و بررسی مشخصات توسط استاد زهرا دانشیار.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#F06FA7] font-bold">۲.</span>
                    <span>تنظیم برنامه درسی (Lesson Plan) انفرادی بر اساس سطح یادگیری شما.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#F06FA7] font-bold">۳.</span>
                    <span>باز شدن کامل امکانات پنل (شامل تکالیف صوتی، وب‌کم، کوییزها و چت هوشمند).</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
                <a 
                  href="https://t.me/ohlala_french" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-extrabold text-sm py-3 px-6 rounded-full transition-all text-center shadow-md border-none cursor-pointer"
                >
                  ارتباط مستقیم تلگرام استاد 💬
                </a>
                <button 
                  onClick={onLogout}
                  className="flex-1 bg-[#FFFCF6] hover:bg-stone-50 text-[#222222] border border-[#FFD6EB] font-bold text-sm py-3 px-6 rounded-full transition-all cursor-pointer"
                >
                  خروج از حساب
                </button>
              </div>
            </div>
          )}

        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-striped-pink flex flex-col font-sans text-right select-none">
      
      {/* Dashboard Top Header */}
      <header className="bg-[#FFFCF6] border-b border-[#FFD6EB] px-4 py-4 sm:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FF91CD] text-black font-extrabold flex items-center justify-center text-lg shadow-sm shrink-0 border border-[#FFD6EB]">
              {user.name.substring(0, 2)}
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#F06FA7] font-bold block">پنل هوشمند زبان‌آموز</span>
              <h1 className="text-lg font-black text-stone-800">سلام، {user.name} عزیز!</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <div className="bg-[#FF91CD]/20 border border-[#FFD6EB] text-[#F06FA7] px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>{user.classType === "private" ? "کلاس خصوصی 🔒" : "کلاس گروهی 👥"} • {user.sessionsCount || 2} جلسه در هفته</span>
            </div>
            <button 
              onClick={onLogout}
              className="bg-[#FFFCF6] border border-[#FFD6EB] hover:bg-[#FFFCF6]/90 text-stone-600 hover:text-stone-800 font-bold text-xs px-4 py-2 rounded-full transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#F06FA7]" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-[#FFFCF6]/95 backdrop-blur-md border-b border-[#FFD6EB] sticky top-[0px] z-10 px-4 sm:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto text-xs sm:text-sm font-semibold py-1">
          <button 
            onClick={() => { setActiveTab("classes"); setSelectedSet(null); setActiveQuiz(null); }}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "classes" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            کلاس‌ها و تکالیف من
          </button>
          <button 
            onClick={() => { setActiveTab("flashcards"); setSelectedSet(null); setActiveQuiz(null); }}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "flashcards" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            فلش‌کارت‌های تعاملی
          </button>
          <button 
            onClick={() => { setActiveTab("quizzes"); setSelectedSet(null); setActiveQuiz(null); }}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "quizzes" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            کوییزها و خودارزیابی
          </button>
          <button 
            onClick={() => { setActiveTab("resources"); setSelectedSet(null); setActiveQuiz(null); }}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "resources" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            کتابخانه و منابع آموزشی
          </button>
          <button 
            onClick={() => { setActiveTab("ai-chat"); setSelectedSet(null); setActiveQuiz(null); }}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-1.5 font-bold ${activeTab === "ai-chat" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            <Sparkles className="w-4 h-4 text-[#F06FA7] animate-pulse" />
            <span>مکالمه با استاد (هوش مصنوعی)</span>
          </button>
          <button 
            onClick={() => { setActiveTab("messages"); setSelectedSet(null); setActiveQuiz(null); }}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-1.5 font-bold ${activeTab === "messages" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            <span>پیام‌های استاد</span>
            {messages.filter(m => m.recipientId === "all" || m.recipientId === `student:${user.id}` || enrolledClassIds.map(id => `class:${id}`).includes(m.recipientId)).length > 0 && (
              <span className="w-1.5 h-1.5 bg-[#F06FA7] rounded-full animate-ping"></span>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 flex flex-col gap-8">
        
        {/* Active Student Lesson Plan Banner */}
        {user.lessonPlan && (
          <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[24px] p-6 shadow-[4px_4px_0px_0px_#FFD6EB] text-right flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#FF91CD]/30 flex items-center justify-center text-[#F06FA7] font-extrabold shadow-inner text-xl">
                🎓
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-bold block">برنامه درسی اختصاصی شما (طرح درس مصوب استاد)</span>
                <h4 className="font-extrabold text-stone-800 text-sm sm:text-base">{user.lessonPlan}</h4>
              </div>
            </div>
            {user.groupName && (
              <span className="bg-[#F06FA7] text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-sm">
                گروه کلاسی: {user.groupName}
              </span>
            )}
          </div>
        )}

        {/* TAB 1: Classes & Homework */}
        {activeTab === "classes" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* My enrolled classes */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-stone-800 flex items-center gap-2">
                  <Video className="w-5 h-5 text-[#F06FA7]" />
                  <span>کلاس‌های آنلاین من</span>
                </h2>
                <span className="text-[#F06FA7] text-xs font-bold">{myClasses.length} کلاس فعال</span>
              </div>

              {myClasses.length === 0 ? (
                <div className="bg-[#FFFCF6] rounded-3xl border-2 border-[#FFD6EB] p-8 text-center text-stone-500 flex flex-col items-center gap-3 shadow-[4px_4px_0px_0px_#FFD6EB]">
                  <Clock className="w-10 h-10 text-[#FF91CD]" />
                  <p className="font-extrabold text-stone-855 text-sm">در حال حاضر در هیچ کلاس گروهی یا نیمه‌خصوصی عضویتی ندارید.</p>
                  <p className="text-xs">می‌توانید از اسلات‌های زیر برای رزرو مستقیم کلاس خصوصی هماهنگ با تقویم استفاده کنید.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {myClasses.map((c) => (
                    <div key={c.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col gap-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="bg-rose-50 text-rose-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            {c.level} • {c.type === "group" ? "گروهی" : "نیمه‌خصوصی"}
                          </span>
                          <h3 className="font-bold text-stone-800 mt-2">{c.title}</h3>
                        </div>
                        <span className="text-[10px] bg-green-50 text-green-600 border border-green-100 font-bold px-2 py-0.5 rounded-full">فعال</span>
                      </div>
                      
                      <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">{c.description}</p>
                      
                      <div className="flex flex-col gap-2 bg-[#fafaf9] p-4 rounded-xl border border-stone-100 text-xs text-stone-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>زمان برگزاری: {c.schedule}</span>
                        </div>
                      </div>

                      <a 
                        href={c.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm py-3 px-4 rounded-xl text-center transition-all shadow-md shadow-rose-100 hover:shadow-rose-200 flex items-center justify-center gap-2"
                      >
                        <Video className="w-4.5 h-4.5" />
                        <span>ورود به کلاس آنلاین (Google Meet)</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {/* Google Calendar Interactive booking section */}
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm flex flex-col gap-5 mt-4 text-right">
                <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                  <Calendar className="w-5 h-5 text-rose-500 animate-pulse" />
                  <div>
                    <h3 className="font-extrabold text-stone-850 text-sm sm:text-base">رزرو آنلاین کلاس خصوصی (Google Calendar)</h3>
                    <p className="text-[10px] sm:text-xs text-stone-400">تقویم زمان‌بندی زنده و برنامه‌ریزی جلسات اختصاصی با استاد</p>
                  </div>
                </div>

                {bookingSuccessMsg && (
                  <div className="bg-green-50 text-green-700 border border-green-200 rounded-2xl p-4 text-xs font-semibold leading-relaxed">
                    {bookingSuccessMsg}
                  </div>
                )}

                <form onSubmit={handleBookClass} className="flex flex-col gap-4">
                  {/* Grid of Interactive available slots */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold text-stone-700">ساعت‌های آزاد و قابل رزرو استاد در هفته جاری:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { day: "شنبه", time: "۱۰:۰۰", date: "شنبه هفته آینده" },
                        { day: "شنبه", time: "۱۵:۰۰", date: "شنبه هفته آینده" },
                        { day: "دوشنبه", time: "۱۴:۰۰", date: "دوشنبه هفته آینده" },
                        { day: "دوشنبه", time: "۱۸:۳۰", date: "دوشنبه هفته آینده" },
                        { day: "چهارشنبه", time: "۱۱:۰۰", date: "چهارشنبه هفته آینده" },
                        { day: "چهارشنبه", time: "۱۶:۰۰", date: "چهارشنبه هفته آینده" },
                      ].map((slot, idx) => {
                        const slotString = `${slot.day} (${slot.date})`;
                        const isSelected = bookingDate === slotString && bookingTime === slot.time;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setBookingDate(slotString);
                              setBookingTime(slot.time);
                            }}
                            className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                              isSelected
                                ? "bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-100 scale-[1.02]"
                                : "bg-stone-50/50 hover:bg-rose-50 text-stone-700 border-stone-200 hover:border-rose-200 hover:text-rose-600"
                            }`}
                          >
                            <span className="text-[10px] font-bold">{slot.day}</span>
                            <span className="text-xs font-mono font-extrabold">{slot.time}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Selected Day */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">روز انتخابی *</label>
                      <input
                        type="text"
                        required
                        disabled
                        value={bookingDate}
                        placeholder="یک اسلات را از بالا انتخاب کنید"
                        className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none text-stone-500 font-bold"
                      />
                    </div>

                    {/* Selected Time */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">ساعت انتخابی *</label>
                      <input
                        type="text"
                        required
                        disabled
                        value={bookingTime}
                        placeholder="ساعت انتخابی"
                        className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none text-stone-500 font-mono font-bold"
                      />
                    </div>
                  </div>

                  {/* Level selection */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">سطح مد نظر شما برای تمرکز در این جلسه *</label>
                    <div className="grid grid-cols-4 gap-1 bg-stone-100 p-1 rounded-xl text-center">
                      {["A1", "A2", "B1", "B2"].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setBookingLevel(level)}
                          className={`py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                            bookingLevel === level ? "bg-white text-rose-600 shadow-sm" : "text-stone-500 hover:text-stone-800"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Submit reservation button */}
                  <button
                    type="submit"
                    disabled={bookingLoading || !bookingDate || !bookingTime}
                    className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md shadow-rose-100 flex items-center justify-center gap-1.5"
                  >
                    {bookingLoading ? (
                      <span>در حال ثبت...</span>
                    ) : (
                      <>
                        <Calendar className="w-3.5 h-3.5" />
                        <span>تأیید و ثبت نهایی کلاس در تقویم</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* My homework tasks */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-stone-800 flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-rose-500" />
                  <span>تکالیف منزل من</span>
                </h2>
                <span className="text-stone-400 text-xs font-semibold">{myHomework.length} تکلیف محوله</span>
              </div>

              {myHomework.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-stone-500 flex flex-col items-center gap-3">
                  <CheckCircle2 className="w-10 h-10 text-stone-300" />
                  <p className="font-bold text-sm">تکلیفی برای شما تعریف نشده است.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {myHomework.map((hw) => {
                    const status = homeworkStatuses.find(s => s.homeworkId === hw.id && s.userId === user.id);
                    const isCompleted = status?.completed;
                    const linkedClass = classes.find(c => c.id === hw.classId);

                    return (
                      <div key={hw.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-stone-400 font-medium">کلاس مربوطه: {linkedClass?.title || "کلاس عمومی"}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isCompleted ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
                            {isCompleted ? "انجام شده" : "در انتظار انجام"}
                          </span>
                        </div>

                        <h3 className="font-bold text-stone-800 text-base">{hw.title}</h3>
                        <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">{hw.description}</p>
                        
                        <div className="flex items-center justify-between border-t border-stone-50 pt-4 mt-2">
                          <span className="text-stone-500 text-xs">مهلت ارسال: <strong className="font-mono text-rose-500">{hw.dueDate}</strong></span>
                          
                          {isCompleted ? (
                            <div className="text-green-600 text-xs font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>ثبت شده در {status?.submittedAt}</span>
                            </div>
                          ) : (
                            <button 
                              onClick={() => { setSubmittingHw(hw); setHwText(""); }}
                              className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs px-4 py-2 rounded-lg transition-all"
                            >
                              ارسال پاسخ و تمرین
                            </button>
                          )}
                        </div>

                        {/* Submitted text preview if exists */}
                        {status?.submissionText && (
                          <div className="bg-[#fafaf9] p-3 rounded-xl border border-stone-100 text-xs mt-2 text-right">
                            <span className="text-stone-400 font-bold block mb-1">پاسخ ارسالی شما:</span>
                            <p className="font-mono text-stone-700 leading-relaxed text-left" style={{ direction: "ltr" }}>
                              {status.submissionText}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Submit Homework Dialog overlay */}
            {submittingHw && (
              <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[32px] max-w-lg w-full p-6 shadow-xl text-right flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto">
                  <div>
                    <h3 className="font-black text-stone-800 text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#F06FA7]" />
                      <span>ارسال پاسخ تکلیف</span>
                    </h3>
                    <p className="text-[#F06FA7] text-xs mt-1 font-bold">مبحث: {submittingHw.title}</p>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed bg-[#FF91CD]/10 p-3.5 rounded-2xl border border-[#FFD6EB]/50">
                    {submittingHw.description}
                  </p>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">متن پاسخ نوشتاری (اختیاری):</label>
                    <textarea 
                      rows={4}
                      value={hwText}
                      onChange={(e) => setHwText(e.target.value)}
                      className="bg-white border border-[#FFD6EB] rounded-xl p-3 text-stone-800 text-sm focus:outline-none focus:border-[#F06FA7] font-mono text-left"
                      style={{ direction: "ltr" }}
                      placeholder="Écrivez votre réponse en français..."
                    ></textarea>
                  </div>

                  {/* Picture attachment */}
                  <div className="flex flex-col gap-2 bg-white p-4 rounded-2xl border border-[#FFD6EB]">
                    <span className="text-xs font-bold text-stone-700">تصویر پاسخ (پیکچر تمرین):</span>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 px-4 py-2 bg-[#FF91CD]/10 hover:bg-[#FF91CD]/20 border border-[#FFD6EB] rounded-full text-xs font-bold text-[#F06FA7] cursor-pointer transition-all">
                        <ImageIcon className="w-4 h-4" />
                        <span>انتخاب تصویر 📷</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleImageUpload}
                          className="hidden" 
                        />
                      </label>
                      {hwImage && (
                        <button 
                          type="button"
                          onClick={() => setHwImage("")}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-full transition-all border-none cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {hwImage && (
                      <div className="mt-2 border-2 border-[#FFD6EB] rounded-xl overflow-hidden max-w-[200px] shadow-sm relative">
                        <img src={hwImage} alt="Preview" className="w-full h-auto object-cover" />
                      </div>
                    )}
                  </div>

                  {/* Voice attachment */}
                  <div className="flex flex-col gap-2 bg-white p-4 rounded-2xl border border-[#FFD6EB]">
                    <span className="text-xs font-bold text-stone-700">پاسخ صوتی (ارسال صدا / تلفظ):</span>
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-3">
                        {isRecording ? (
                          <button
                            type="button"
                            onClick={stopRecording}
                            className="flex items-center gap-2 px-4 py-2 bg-rose-500 text-white rounded-full text-xs font-bold animate-pulse cursor-pointer border-none"
                          >
                            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                            <span>توقف ضبط ({String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:{String(recordingSeconds % 60).padStart(2, "0")}) ⏹️</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={startRecording}
                            className="flex items-center gap-2 px-4 py-2 bg-[#F06FA7] text-white rounded-full text-xs font-bold hover:bg-[#F06FA7]/90 cursor-pointer border-none transition-all"
                          >
                            <Mic className="w-4 h-4" />
                            <span>شروع ضبط صدای جدید 🎤</span>
                          </button>
                        )}

                        <label className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 rounded-full text-xs font-bold text-stone-600 cursor-pointer transition-all">
                          <Download className="w-4 h-4 rotate-180" />
                          <span>یا آپلود فایل صوتی 📂</span>
                          <input 
                            type="file" 
                            accept="audio/*" 
                            onChange={handleAudioUpload}
                            className="hidden" 
                          />
                        </label>

                        {hwAudio && (
                          <button 
                            type="button"
                            onClick={() => setHwAudio("")}
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-full transition-all border-none cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {hwAudio && (
                        <div className="mt-2 bg-[#FFFCF6] border border-[#FFD6EB] rounded-xl p-3 flex flex-col gap-1">
                          <span className="text-[10px] text-[#F06FA7] font-bold">صدای ضبط یا انتخاب‌شده آماده ارسال است:</span>
                          <audio src={hwAudio} controls className="w-full mt-1 h-10" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 justify-end mt-2 pt-2 border-t border-[#FFD6EB]">
                    <button 
                      type="button"
                      onClick={() => {
                        setSubmittingHw(null);
                        setHwText("");
                        setHwImage("");
                        setHwAudio("");
                      }}
                      className="px-5 py-2.5 text-stone-500 hover:text-stone-800 text-xs font-bold transition-colors border-none cursor-pointer bg-transparent"
                    >
                      انصراف
                    </button>
                    <button 
                      type="button"
                      onClick={submitHomework}
                      disabled={!hwText.trim() && !hwImage && !hwAudio}
                      className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 disabled:opacity-40 text-black font-extrabold text-xs px-6 py-3 rounded-full transition-all shadow-md shadow-pink-100 cursor-pointer border-none"
                    >
                      ارسال پاسخ تکلیف 🚀
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: Flashcards Reviewer */}
        {activeTab === "flashcards" && (
          <div className="flex flex-col gap-6">
            {!selectedSet ? (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-xl font-extrabold text-stone-800 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-rose-500" />
                      <span>باشگاه واژگان هوشمند (فلش‌کارت)</span>
                    </h2>
                    <p className="text-stone-500 text-xs sm:text-sm">دسته کارت مورد نظر را انتخاب کنید، یا دفترچه لغات اختصاصی خود را بسازید.</p>
                  </div>
                  <button
                    onClick={() => setShowCreateSetModal(true)}
                    className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-rose-100 flex items-center gap-2 shrink-0 self-start sm:self-auto"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>ساخت دفترچه لغات اختصاصی</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {flashcardSets.map((set) => {
                    const stats = getSetMastery(set.id);
                    const percent = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

                    return (
                      <div key={set.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between gap-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded-full">{set.level}</span>
                            <span className="text-[10px] text-stone-400 font-semibold">{stats.total} کارت لغت</span>
                          </div>
                          
                          <h3 className="font-bold text-stone-800 text-base">{set.title}</h3>
                          <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">{set.description}</p>
                        </div>

                        <div className="border-t border-stone-100 pt-4 mt-2">
                          <div className="flex justify-between items-center text-[10px] text-stone-500 mb-1.5 font-bold">
                            <span>میزان تسلط شما:</span>
                            <span className="font-mono">{stats.mastered} از {stats.total} کارت ({percent}٪)</span>
                          </div>
                          <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-green-500 h-full rounded-full transition-all duration-300" style={{ width: `${percent}%` }}></div>
                          </div>
                        </div>

                        <button 
                          onClick={() => { setSelectedSet(set); setCurrentCardIdx(0); setIsFlipped(false); }}
                          className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs py-3 rounded-xl transition-all text-center flex items-center justify-center gap-2"
                        >
                          شروع دوره و مرور لغات
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Create Custom Set Modal */}
                {showCreateSetModal && (
                  <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-6 shadow-xl text-right flex flex-col gap-4">
                      <div>
                        <h3 className="font-bold text-stone-800 text-lg">ساخت دفترچه لغات اختصاصی جدید</h3>
                        <p className="text-stone-400 text-xs mt-1">یک دسته‌بندی شخصی برای ذخیره و مرور کلمات پرکاربرد خود بسازید.</p>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-stone-700">عنوان دفترچه:</label>
                          <input 
                            type="text"
                            required
                            placeholder="مثلا: لغات کاربردی سفر به پاریس"
                            value={newSetName}
                            onChange={(e) => setNewSetName(e.target.value)}
                            className="bg-white border border-stone-200 rounded-lg p-2.5 text-stone-800 text-xs focus:outline-none focus:border-rose-400 text-right"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-stone-700">توضیحات کوتاه:</label>
                          <input 
                            type="text"
                            placeholder="توضیح درباره این دسته کلمات..."
                            value={newSetDesc}
                            onChange={(e) => setNewSetDesc(e.target.value)}
                            className="bg-white border border-stone-200 rounded-lg p-2.5 text-stone-800 text-xs focus:outline-none focus:border-rose-400 text-right"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-stone-700">سطح سختی:</label>
                          <select
                            value={newSetLevel}
                            onChange={(e) => setNewSetLevel(e.target.value)}
                            className="bg-white border border-stone-200 rounded-lg p-2.5 text-stone-800 text-xs focus:outline-none focus:border-rose-400 text-right"
                          >
                            <option value="A1">A1 - مقدماتی</option>
                            <option value="A2">A2 - متوسط ابتدایی</option>
                            <option value="B1">B1 - متوسط</option>
                            <option value="B2">B2 - فوق متوسط / مهاجرتی</option>
                            <option value="C1">C1 - پیشرفته</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 justify-end mt-2">
                        <button 
                          onClick={() => setShowCreateSetModal(false)}
                          className="px-4 py-2 text-stone-500 hover:text-stone-800 text-xs font-bold transition-colors"
                        >
                          انصراف
                        </button>
                        <button 
                          onClick={handleCreateSet}
                          disabled={!newSetName.trim()}
                          className="bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-rose-100"
                        >
                          ایجاد نهایی دفترچه لغات
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // Active Flashcard review mode
              <div className="max-w-2xl w-full mx-auto flex flex-col gap-6">
                
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setSelectedSet(null)}
                    className="text-stone-600 hover:text-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 rotate-180" />
                    <span>بازگشت به دسته‌ها</span>
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowCreateCardModal(true)}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>افزودن لغت جدید</span>
                    </button>
                    <span className="text-xs text-stone-400 font-mono font-bold">دسته: {selectedSet.title}</span>
                  </div>
                </div>

                {currentSetCards.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 flex flex-col gap-4">
                    <p className="font-bold text-sm">هیچ کارتی در این مجموعه موجود نیست.</p>
                    <button
                      onClick={() => setShowCreateCardModal(true)}
                      className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all self-center"
                    >
                      افزودن اولین لغت به این مجموعه
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {/* Progress indicator */}
                    <div className="flex items-center justify-between text-xs text-stone-400 font-bold">
                      <span>پیشرفت مرور:</span>
                      <span className="font-mono">{currentCardIdx + 1} از {currentSetCards.length}</span>
                    </div>

                    <div className="w-full bg-stone-200 h-1 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full transition-all duration-300" style={{ width: `${((currentCardIdx + 1) / currentSetCards.length) * 100}%` }}></div>
                    </div>

                    {/* Flippable Flashcard container */}
                    <div 
                      onClick={() => setIsFlipped(!isFlipped)}
                      className={`relative min-h-[280px] sm:min-h-[320px] rounded-[32px] border-2 border-[#FFD6EB] shadow-[4px_4px_0px_0px_#FFD6EB] cursor-pointer transition-all duration-300 ${isFlipped ? "bg-[#FFFCF6]" : "bg-white"}`}
                    >
                      {/* CARD FRONT: French */}
                      {!isFlipped ? (
                        <div className="absolute inset-0 p-8 flex flex-col justify-between text-center select-none">
                          <div className="flex justify-between items-start text-[#F06FA7] text-xs font-bold">
                            <span className="bg-[#FF91CD]/20 border border-[#FFD6EB] font-mono px-2.5 py-1 rounded-full">FRANCE</span>
                            <span>برای دیدن معنی کلیک کنید 👈</span>
                          </div>

                          <div className="my-auto flex flex-col gap-4">
                            <h2 className="text-3xl sm:text-4xl font-black text-stone-850 tracking-tight font-sans" style={{ direction: "ltr" }}>
                              {currentCard.french}
                            </h2>
                            <div className="flex justify-center">
                              <button 
                                onClick={(e) => { e.stopPropagation(); speakFrench(currentCard.french); }}
                                className="w-12 h-12 rounded-full bg-[#FF91CD]/20 hover:bg-[#FF91CD]/30 text-[#F06FA7] flex items-center justify-center transition-colors border-none cursor-pointer shadow-sm"
                                title="تلفظ صوتی لغت"
                              >
                                <Volume2 className="w-5.5 h-5.5" />
                              </button>
                            </div>
                          </div>

                          <span className="text-[10px] text-stone-400 font-semibold">بخش فرانسوی کارت</span>
                        </div>
                      ) : (
                        // CARD BACK: Persian
                        <div className="absolute inset-0 p-8 flex flex-col justify-between text-center select-none">
                          <div className="flex justify-between items-start text-[#F06FA7] text-xs font-bold">
                            <span className="bg-green-50 text-green-700 border border-green-200 font-bold px-2.5 py-1 rounded-full">PERSIAN</span>
                            <span>برای دیدن کلمه کلیک کنید 👈</span>
                          </div>

                          <div className="my-auto flex flex-col gap-4">
                            <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-relaxed">
                              {currentCard.persian}
                            </h2>
                            {currentCard.example && (
                              <div className="bg-[#FFFCF6] p-4 rounded-[20px] border border-[#FFD6EB] text-xs text-right mt-2 inline-block shadow-inner">
                                <span className="text-[#F06FA7] font-bold block mb-1">مثال کاربردی:</span>
                                <p className="font-mono text-stone-700 leading-relaxed text-left font-semibold" style={{ direction: "ltr" }}>{currentCard.example}</p>
                              </div>
                            )}
                          </div>

                          <span className="text-[10px] text-stone-400 font-semibold">ترجمه و توضیح لغت</span>
                        </div>
                      )}
                    </div>

                    {/* Mastery evaluation triggers */}
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <button 
                        onClick={() => { setCardProgress(currentCard.id, false); if (currentCardIdx < currentSetCards.length - 1) setCurrentCardIdx(prev => prev + 1); setIsFlipped(false); }}
                        className="bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs py-3.5 rounded-2xl transition-all"
                      >
                        بلد نیستم (نیاز به مرور)
                      </button>
                      <button 
                        onClick={() => { setCardProgress(currentCard.id, true); if (currentCardIdx < currentSetCards.length - 1) setCurrentCardIdx(prev => prev + 1); setIsFlipped(false); }}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-3.5 rounded-2xl transition-all shadow-md shadow-green-100"
                      >
                        بلدم (تسلط کامل)
                      </button>
                    </div>

                    {/* Step Controls */}
                    <div className="flex justify-between items-center mt-4">
                      <button 
                        disabled={currentCardIdx === 0}
                        onClick={() => { setCurrentCardIdx(prev => prev - 1); setIsFlipped(false); }}
                        className="text-stone-500 hover:text-stone-800 disabled:opacity-30 text-xs font-bold transition-colors flex items-center gap-1"
                      >
                        <ChevronLeft className="w-4 h-4 rotate-180" />
                        کارت قبلی
                      </button>

                      <button 
                        onClick={() => { setCurrentCardIdx(0); setIsFlipped(false); }}
                        className="text-stone-400 hover:text-stone-600 text-[10px] font-mono flex items-center gap-1 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>شروع مجدد دوره</span>
                      </button>

                      <button 
                        disabled={currentCardIdx === currentSetCards.length - 1}
                        onClick={() => { setCurrentCardIdx(prev => prev + 1); setIsFlipped(false); }}
                        className="text-stone-500 hover:text-stone-800 disabled:opacity-30 text-xs font-bold transition-colors flex items-center gap-1"
                      >
                        کارت بعدی
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                )}

                {/* Create Custom Flashcard Modal */}
                {showCreateCardModal && (
                  <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-6 shadow-xl text-right flex flex-col gap-4">
                      <div>
                        <h3 className="font-bold text-stone-800 text-lg">افزودن فلش‌کارت لغت جدید</h3>
                        <p className="text-stone-400 text-xs mt-1">لغت جدید را به همراه معنی فارسی/انگلیسی و مثال وارد کنید تا به این مجموعه اضافه شود.</p>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-stone-700">کلمه یا عبارت فرانسوی:</label>
                          <input 
                            type="text"
                            required
                            placeholder="مثلا: La voiture"
                            value={newCardFrench}
                            onChange={(e) => setNewCardFrench(e.target.value)}
                            className="bg-white border border-stone-200 rounded-lg p-2.5 text-stone-800 text-xs font-mono focus:outline-none focus:border-rose-400 text-left"
                            style={{ direction: "ltr" }}
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-stone-700">معنی فارسی و انگلیسی:</label>
                          <input 
                            type="text"
                            required
                            placeholder="مثلا: ماشین / Car"
                            value={newCardTranslation}
                            onChange={(e) => setNewCardTranslation(e.target.value)}
                            className="bg-white border border-stone-200 rounded-lg p-2.5 text-stone-800 text-xs focus:outline-none focus:border-rose-400 text-right"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-stone-700">جمله مثال کاربردی فرانسوی (اختیاری):</label>
                          <input 
                            type="text"
                            placeholder="مثلا: Je conduis la voiture."
                            value={newCardExample}
                            onChange={(e) => setNewCardExample(e.target.value)}
                            className="bg-white border border-stone-200 rounded-lg p-2.5 text-stone-800 text-xs font-mono focus:outline-none focus:border-rose-400 text-left"
                            style={{ direction: "ltr" }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 justify-end mt-2">
                        <button 
                          onClick={() => setShowCreateCardModal(false)}
                          className="px-4 py-2 text-stone-500 hover:text-stone-800 text-xs font-bold transition-colors"
                        >
                          انصراف
                        </button>
                        <button 
                          onClick={() => handleCreateCard(selectedSet.id)}
                          disabled={!newCardFrench.trim() || !newCardTranslation.trim()}
                          className="bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-rose-100"
                        >
                          ذخیره فلش‌کارت
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Quizzes */}
        {activeTab === "quizzes" && (
          <div className="flex flex-col gap-6">
            
            {/* List of quizzes */}
            {!activeQuiz && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                  <h2 className="text-xl font-extrabold text-stone-800 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-rose-500" />
                    <span>آزمون‌ها و کوییزهای خودارزیابی</span>
                  </h2>
                  <p className="text-stone-500 text-xs sm:text-sm">سطح دانش خود را بسنجید. پس از ثبت نهایی، نتیجه ارزیابی به صورت فوری برای شما صادر و ثبت می‌شود.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {quizzes.map((q) => {
                    const submission = submissions.find(s => s.quizId === q.id && s.userId === user.id);

                    return (
                      <div key={q.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between gap-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded-full">{q.level}</span>
                            <span className="text-stone-400 text-xs font-mono font-semibold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{q.timeLimit} دقیقه</span>
                            </span>
                          </div>

                          <h3 className="font-bold text-stone-800 text-base">{q.title}</h3>
                          <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">{q.description}</p>
                        </div>

                        <div className="border-t border-stone-100 pt-4 mt-2 flex items-center justify-between">
                          {submission ? (
                            <div className="flex flex-col text-right">
                              <span className="text-[10px] text-stone-400 font-bold">آخرین نمره آزمون شما:</span>
                              <span className="text-sm font-extrabold text-green-600 font-mono">{submission.score} از {submission.totalPoints} امتیاز</span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-amber-500 font-bold">هنوز شرکت نکرده‌اید</span>
                          )}

                          <button 
                            onClick={() => startQuiz(q)}
                            className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shrink-0"
                          >
                            {submission ? "آزمون مجدد" : "شروع آزمون"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Timed Active Quiz screen */}
            {activeQuiz && (
              <div className="max-w-2xl w-full mx-auto bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-md flex flex-col gap-6">
                
                {/* Header */}
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <div>
                    <h3 className="font-extrabold text-stone-800 text-base sm:text-lg">{activeQuiz.title}</h3>
                    <p className="text-stone-400 text-xs mt-0.5">سطح {activeQuiz.level}</p>
                  </div>
                  
                  {!quizResult && (
                    <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-2 rounded-xl text-center font-mono font-bold shrink-0">
                      <span className="block text-[8px] text-rose-400 uppercase tracking-widest font-sans">زمان باقی‌مانده</span>
                      <span className="text-sm">{formatTime(quizTimeLeft)}</span>
                    </div>
                  )}
                </div>

                {/* Question and choices */}
                {!quizResult ? (
                  <div className="flex flex-col gap-6 text-right">
                    {questions.filter(qu => qu.quizId === activeQuiz.id).map((qu, index) => {
                      const quChoices = choices.filter(c => c.questionId === qu.id);

                      return (
                        <div key={qu.id} className="flex flex-col gap-3 p-4 bg-[#fafaf9] rounded-2xl border border-stone-100">
                          <span className="text-[10px] text-stone-400 font-bold block">سوال {index + 1} ({qu.points} امتیاز):</span>
                          <p className="font-bold text-stone-800 text-sm leading-relaxed">{qu.questionText}</p>
                          
                          <div className="flex flex-col gap-2.5 mt-2">
                            {quChoices.map((ch) => (
                              <label 
                                key={ch.id}
                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-xs transition-all ${
                                  quizAnswers[qu.id] === ch.id 
                                    ? "bg-rose-500/5 border-rose-400 text-rose-700 font-bold" 
                                    : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                                }`}
                              >
                                <input 
                                  type="radio"
                                  name={`q-${qu.id}`}
                                  value={ch.id}
                                  checked={quizAnswers[qu.id] === ch.id}
                                  onChange={() => setQuizAnswers({ ...quizAnswers, [qu.id]: ch.id })}
                                  className="accent-rose-500 shrink-0"
                                />
                                <span className="font-mono" style={{ direction: "ltr" }}>{ch.text}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    <button 
                      onClick={submitQuizAnswers}
                      className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm py-3.5 rounded-2xl transition-all shadow-md shadow-rose-100 hover:shadow-rose-200 mt-4"
                    >
                      ثبت نهایی و دریافت نتیجه ارزیابی
                    </button>
                  </div>
                ) : (
                  // Quiz Result View
                  <div className="flex flex-col gap-6 text-center">
                    <div className="w-16 h-16 rounded-full bg-green-50 text-green-500 flex items-center justify-center border-2 border-green-200 mx-auto animate-bounce">
                      <Award className="w-8 h-8" />
                    </div>
                    
                    <div>
                      <h4 className="text-lg font-bold text-stone-800">آزمون به پایان رسید!</h4>
                      <p className="text-stone-400 text-xs mt-1">امتیاز کسب‌شده شما با موفقیت ثبت شد.</p>
                    </div>

                    <div className="bg-[#fafaf9] p-6 rounded-2xl border border-stone-200 max-w-sm w-full mx-auto flex flex-col gap-2 font-mono">
                      <span className="text-[10px] text-stone-400 font-sans font-bold">کارنامه نهایی کوییز:</span>
                      <span className="text-3xl font-extrabold text-green-600">{quizResult.score} از {quizResult.totalPoints} امتیاز</span>
                      <span className="text-[10px] text-stone-500 font-sans mt-1">تعداد سوالات پاسخ داده شده: {Object.keys(quizResult.answers).length}</span>
                    </div>

                    <div className="flex flex-col gap-4 text-right border-t border-stone-100 pt-6 mt-4">
                      <h4 className="font-bold text-stone-800 text-sm">مرور پاسخ‌های کوییز:</h4>
                      {questions.filter(qu => qu.quizId === activeQuiz.id).map((qu, index) => {
                        const correctChoice = choices.find(c => c.questionId === qu.id && c.isCorrect);
                        const myChoiceId = quizResult.answers[qu.id];
                        const myChoice = choices.find(c => c.id === myChoiceId);
                        const isMyAnswerCorrect = myChoice?.isCorrect;

                        return (
                          <div key={qu.id} className="p-4 rounded-xl border border-stone-150 flex flex-col gap-2 bg-stone-50/50">
                            <p className="font-bold text-stone-800 text-xs leading-relaxed">{index + 1}. {qu.questionText}</p>
                            <p className="text-[11px] text-stone-600 flex items-center gap-1">
                              <span>پاسخ شما:</span>
                              <strong className={`font-mono ${isMyAnswerCorrect ? "text-green-600" : "text-rose-500"}`} style={{ direction: "ltr" }}>
                                {myChoice ? myChoice.text : "(بدون پاسخ)"}
                              </strong>
                              <span>{isMyAnswerCorrect ? "✅" : "❌"}</span>
                            </p>
                            {!isMyAnswerCorrect && (
                              <p className="text-[11px] text-green-600 font-semibold flex items-center gap-1">
                                <span>پاسخ صحیح:</span>
                                <strong className="font-mono" style={{ direction: "ltr" }}>{correctChoice?.text}</strong>
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <button 
                      onClick={() => setActiveQuiz(null)}
                      className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs py-3 rounded-xl transition-all mt-4"
                    >
                      بازگشت به کوییزها
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Resources Library */}
        {activeTab === "resources" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-extrabold text-stone-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-rose-500" />
                <span>بانک کتاب‌ها و فایل‌های آموزشی</span>
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm">فایل‌های مکمل گرامری، نمونه سوالات صوتی، پی‌دی‌اف و پادکست‌های تایید شده را بدون واسطه در این بخش مطالعه کنید.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-3 text-right">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded-full">{r.level}</span>
                      <span className="text-[10px] text-stone-400 font-mono font-bold uppercase">{r.fileType} • {r.fileSize}</span>
                    </div>

                    <h3 className="font-bold text-stone-800 text-base">{r.title}</h3>
                    <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">{r.description}</p>
                  </div>

                  {r.fileType === "audio" && (
                    <div className="bg-[#fafaf9] p-3 rounded-xl border border-stone-100 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handlePlayAudio(r.id)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                            playingAudioId === r.id 
                              ? "bg-rose-500 text-white animate-pulse" 
                              : "bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <span className="text-stone-600 font-medium">پخش نمونه فایل صوتی</span>
                      </div>
                      {playingAudioId === r.id && (
                        <span className="text-[9px] text-rose-500 font-bold animate-pulse">در حال پخش شبیه‌سازی...</span>
                      )}
                    </div>
                  )}

                  <a 
                    href={r.fileUrl}
                    download
                    onClick={(e) => { e.preventDefault(); alert("دانلود فایل آزمایشی آغاز شد!"); }}
                    className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs py-3 rounded-xl transition-all text-center flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>دانلود مستقیم فایل ({r.fileType.toUpperCase()})</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: AI Coach Chatbot */}
        {activeTab === "ai-chat" && (
          <div className="max-w-3xl w-full mx-auto bg-white rounded-3xl border border-stone-200 shadow-lg flex flex-col h-[520px] overflow-hidden">
            {/* Header bar */}
            <div className="bg-rose-500 text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white text-rose-600 font-extrabold flex items-center justify-center text-base shrink-0 shadow-md">
                  زهرا
                </div>
                <div className="text-right">
                  <h3 className="font-extrabold text-sm sm:text-base flex items-center gap-1">
                    <span>مکالمه اختصاصی با زهرا دانشیار</span>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  </h3>
                  <span className="text-[10px] text-rose-100 font-semibold block">معلم هوش مصنوعی زبان فرانسه • پاسخ فوری ۲۴ ساعته</span>
                </div>
              </div>
              
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">بتا</span>
            </div>

            {/* Chat message content box */}
            <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4 bg-[#fafaf9]">
              {chatMessages.map((msg) => {
                const isAi = msg.sender === "ai";

                return (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col gap-1.5 max-w-[85%] ${isAi ? "self-start text-right" : "self-end text-left"}`}
                  >
                    <span className="text-[9px] text-stone-400 font-semibold font-mono px-1">
                      {isAi ? "زهرا دانشیار" : "شما"} • {msg.timestamp}
                    </span>
                    <div 
                      className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        isAi 
                          ? "bg-white border border-stone-200 text-stone-800 rounded-tr-none" 
                          : "bg-stone-900 text-white rounded-tl-none font-mono"
                      }`}
                      style={{ 
                        direction: isAi ? "rtl" : "ltr",
                        textAlign: isAi ? "right" : "left"
                      }}
                    >
                      {/* Simplistic formatting: replaces newlines with line breaks */}
                      {msg.text.split("\n").map((line, i) => (
                        <p key={i} className={line.trim() === "" ? "h-2" : ""}>{line}</p>
                      ))}
                    </div>
                  </div>
                );
              })}

              {aiTyping && (
                <div className="self-start flex items-center gap-2 text-stone-400 text-xs">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                  <span>زهرا دانشیار در حال تایپ پاسخ...</span>
                </div>
              )}
            </div>

            {/* Message input bar */}
            <form onSubmit={sendChatMessage} className="p-4 bg-white border-t border-stone-200 flex items-center gap-3 shrink-0">
              <input 
                type="text"
                required
                value={userMsg}
                onChange={(e) => setUserMsg(e.target.value)}
                placeholder="سوال گرامری خود را بپرسید یا مکالمه فرانسوی را شروع کنید..."
                className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:bg-white text-right"
              />
              <button 
                type="submit"
                disabled={!userMsg.trim() || aiTyping}
                className="bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all shadow-md shadow-rose-100"
              >
                <Send className="w-4 h-4 rotate-180" />
              </button>
            </form>
          </div>
        )}

        {/* Messages tab */}
        {activeTab === "messages" && (
          <div className="flex flex-col gap-6 text-right">
            <div className="flex flex-col gap-1.5 border-b border-stone-100 pb-4">
              <h2 className="text-xl font-extrabold text-stone-850 flex items-center gap-2">
                <Mail className="w-6 h-6 text-rose-500" />
                <span>پیام‌ها و اطلاعیه‌های دریافتی از استاد</span>
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm">اطلاعیه‌های کلاسی، فیدبک‌ها و پیام‌های شخصی ارسالی از طرف استاد (زهرا دانشیار) در این بخش برای شما لیست شده است.</p>
            </div>

            <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
              {messages.filter(m => 
                m.recipientId === "all" || 
                m.recipientId === `student:${user.id}` || 
                enrolledClassIds.map(id => `class:${id}`).includes(m.recipientId)
              ).length === 0 ? (
                <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center text-stone-400 flex flex-col items-center justify-center gap-3">
                  <Mail className="w-12 h-12 text-stone-200" />
                  <p className="text-xs font-semibold">هیچ پیام یا اطلاعیه‌ای دریافت نشده است.</p>
                </div>
              ) : (
                messages
                  .filter(m => 
                    m.recipientId === "all" || 
                    m.recipientId === `student:${user.id}` || 
                    enrolledClassIds.map(id => `class:${id}`).includes(m.recipientId)
                  )
                  .reverse()
                  .map((m) => {
                    const isAll = m.recipientId === "all";
                    const isClass = m.recipientId.startsWith("class:");
                    
                    return (
                      <div key={m.id} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col gap-3 relative overflow-hidden">
                        {isAll && (
                          <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
                        )}
                        {isClass && (
                          <div className="absolute left-0 top-0 h-full w-1 bg-rose-500" />
                        )}
                        {!isAll && !isClass && (
                          <div className="absolute left-0 top-0 h-full w-1 bg-green-500" />
                        )}

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs border-b border-stone-50 pb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                              ZD
                            </div>
                            <div>
                              <span className="font-bold text-stone-800 block">زهرا دانشیار</span>
                              <span className="text-[9px] text-stone-400 font-medium">مدرس و سوپروایزر دپارتمان فرانسه</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 font-semibold">
                            <span className="font-mono text-[10px] text-stone-400">{m.timestamp}</span>
                            {isAll && (
                              <span className="bg-amber-50 text-amber-700 text-[9px] px-2 py-0.5 rounded-md border border-amber-100">عمومی</span>
                            )}
                            {isClass && (
                              <span className="bg-rose-50 text-rose-700 text-[9px] px-2 py-0.5 rounded-md border border-rose-100">کلاسی</span>
                            )}
                            {!isAll && !isClass && (
                              <span className="bg-green-50 text-green-700 text-[9px] px-2 py-0.5 rounded-md border border-green-100">شخصی</span>
                            )}
                          </div>
                        </div>

                        <p className="text-stone-700 text-xs sm:text-sm leading-relaxed whitespace-pre-line text-right">
                          {m.text}
                        </p>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
