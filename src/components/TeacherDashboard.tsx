/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Trash, 
  Video, 
  Calendar, 
  Award, 
  BookOpen, 
  Clock, 
  Users, 
  LogOut, 
  CheckCircle2, 
  FileText,
  AlertCircle,
  ToggleLeft,
  Settings,
  ListTodo,
  Layers,
  Sparkles,
  MessageSquare,
  BarChart2,
  TrendingUp,
  UserCheck,
  Send,
  Search,
  Check,
  Mail,
  BookOpenCheck
} from "lucide-react";
import { 
  User, 
  Class, 
  Homework, 
  HomeworkStatus, 
  Quiz, 
  Question, 
  Choice, 
  QuizSubmission, 
  Resource, 
  Post,
  Message,
  Enrollment
} from "../types.js";

interface TeacherDashboardProps {
  user: User;
  onLogout: () => void;
}

export default function TeacherDashboard({ user, onLogout }: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<"classes" | "homework" | "quizzes" | "resources" | "calendar" | "flashcards" | "students">("classes");

  // Backend state
  const [classes, setClasses] = useState<Class[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [homeworkStatuses, setHomeworkStatuses] = useState<HomeworkStatus[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [submissions, setSubmissions] = useState<QuizSubmission[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  // Calendar & Enrollment states
  const [calendarSelectedClassId, setCalendarSelectedClassId] = useState<string>("");
  const [calendarSelectedStudentId, setCalendarSelectedStudentId] = useState<string>("");
  const [calendarEditSchedules, setCalendarEditSchedules] = useState<Record<string, string>>({}); // classId -> schedule
  const [isUpdatingSchedule, setIsUpdatingSchedule] = useState<Record<string, boolean>>({});

  // Flashcards creation & management states
  const [fcSetTitle, setFcSetTitle] = useState("");
  const [fcSetDesc, setFcSetDesc] = useState("");
  const [fcSetLevel, setFcSetLevel] = useState("A1");
  const [fcSelectedSetId, setFcSelectedSetId] = useState("");
  const [fcFrench, setFcFrench] = useState("");
  const [fcPersian, setFcPersian] = useState("");
  const [fcExample, setFcExample] = useState("");

  // Flashcards state for progress tracking
  const [flashcardSets, setFlashcardSets] = useState<any[]>([]);
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [flashcardProgress, setFlashcardProgress] = useState<any[]>([]);

  // Students active tab sub-section state
  const [studentsSubTab, setStudentsSubTab] = useState<"progress" | "analytics" | "messaging">("progress");
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [msgText, setMsgText] = useState("");
  const [recipientType, setRecipientType] = useState<"all" | "class" | "student">("all");
  const [recipientId, setRecipientId] = useState("");
  const [teacherFeedback, setTeacherFeedback] = useState<Record<string, string>>({}); // homeworkId_studentId -> text

  // Student plan editing states
  const [editActive, setEditActive] = useState(false);
  const [editLessonPlan, setEditLessonPlan] = useState("");
  const [editClassType, setEditClassType] = useState<"private" | "group">("private");
  const [editSessionsCount, setEditSessionsCount] = useState(2);
  const [editGroupName, setEditGroupName] = useState("");

  // Google Calendar Sync states
  const [isCalendarSynced, setIsCalendarSynced] = useState(true);
  const [syncedCalendars, setSyncedCalendars] = useState([
    { id: "primary", name: "Zahra Danesh_primary (زهرا دانشیار)", selected: true },
    { id: "classes", name: "Oh La La Français - Classes (کلاس‌ها)", selected: true },
  ]);
  const [autoInviteStudents, setAutoInviteStudents] = useState(true);

  useEffect(() => {
    if (selectedStudent) {
      setEditActive(!!selectedStudent.active);
      setEditLessonPlan(selectedStudent.lessonPlan || "");
      setEditClassType(selectedStudent.classType === "group" ? "group" : "private");
      setEditSessionsCount(selectedStudent.sessionsCount || 2);
      setEditGroupName(selectedStudent.groupName || "");
    }
  }, [selectedStudent]);

  const handleSaveStudentPlan = async () => {
    if (!selectedStudent) return;
    try {
      const res = await fetch(`/api/students/${selectedStudent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          active: editActive,
          lessonPlan: editLessonPlan,
          classType: editClassType,
          sessionsCount: editSessionsCount,
          groupName: editGroupName
        })
      });

      if (res.ok) {
        const data = await res.json();
        // Update students list in local state
        setUsers(prev => prev.map(u => u.id === selectedStudent.id ? { ...u, ...data.user } : u));
        setSelectedStudent(prev => prev ? { ...prev, ...data.user } : null);
        setAlertMsg("برنامه آموزشی و وضعیت هنرجو با موفقیت ثبت گردید. 🌸");
        setTimeout(() => setAlertMsg(""), 3500);
      } else {
        alert("خطا در ذخیره‌سازی اطلاعات برنامه هنرجو.");
      }
    } catch (e) {
      console.error(e);
      alert("خطا در ارتباط با سرور.");
    }
  };

  // Forms state
  const [classForm, setClassForm] = useState({ title: "", description: "", level: "A1", type: "group" as any, schedule: "", meetingLink: "" });
  const [hwForm, setHwForm] = useState({ title: "", description: "", dueDate: "", classId: "" });
  const [resForm, setResForm] = useState({ title: "", description: "", fileUrl: "", fileType: "pdf" as any, fileSize: "1.5 MB", level: "A1", isPublic: true });
  const [blogForm, setBlogForm] = useState({ title: "", excerpt: "", content: "", tags: "" });
  
  // Custom interactive quiz generator state
  const [quizForm, setQuizForm] = useState({ title: "", description: "", level: "A1", timeLimit: 10, isPublic: true });
  const [questionsForm, setQuestionsForm] = useState<Array<{ questionText: string; points: number; choices: Array<{ text: string; isCorrect: boolean }> }>>([
    {
      questionText: "",
      points: 5,
      choices: [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ]
    }
  ]);

  // Loading/Notification states
  const [alertMsg, setAlertMsg] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resClasses = await fetch("/api/classes");
      const dClasses = await resClasses.json();
      setClasses(dClasses.classes || []);
      setEnrollments(dClasses.enrollments || []);

      const resHw = await fetch("/api/homework");
      const dHw = await resHw.json();
      setHomework(dHw.homework || []);
      setHomeworkStatuses(dHw.homeworkStatuses || []);

      const resQuizzes = await fetch("/api/quizzes");
      const dQuizzes = await resQuizzes.json();
      setQuizzes(dQuizzes.quizzes || []);
      setSubmissions(dQuizzes.submissions || []);

      const resResources = await fetch("/api/resources");
      const dResources = await resResources.json();
      setResources(dResources.resources || []);

      const resBlog = await fetch("/api/blog");
      const dBlog = await resBlog.json();
      setPosts(dBlog.posts || []);

      // Fetch actual students dynamically
      const resStudents = await fetch("/api/students");
      const dStudents = await resStudents.json();
      setUsers(dStudents.students || []);

      // Fetch in-app messages
      const resMessages = await fetch("/api/messages");
      const dMessages = await resMessages.json();
      setMessages(dMessages.messages || []);

      const resFlashcards = await fetch("/api/flashcards");
      const dFlashcards = await resFlashcards.json();
      setFlashcardSets(dFlashcards.sets || []);
      setFlashcards(dFlashcards.cards || []);
      setFlashcardProgress(dFlashcards.progress || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;

    let targetId = recipientId;
    let targetName = "همه کاربران";

    if (recipientType === "all") {
      targetId = "all";
      targetName = "همه زبان‌آموزان";
    } else if (recipientType === "class") {
      const targetClass = classes.find((c) => c.id === targetId);
      targetName = targetClass ? `${targetClass.title} (کلاس)` : "کلاس نامشخص";
    } else if (recipientType === "student") {
      const targetStudent = users.find((u) => u.id === targetId);
      targetName = targetStudent ? targetStudent.name : "زبان‌آموز نامشخص";
    }

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: user.id,
          senderName: user.name,
          recipientId: targetId,
          recipientName: targetName,
          text: msgText,
        }),
      });

      if (res.ok) {
        setMsgText("");
        showNotification("پیام شما با موفقیت ارسال شد.");
        // Refetch messages
        const resMsg = await fetch("/api/messages");
        const dMsg = await resMsg.json();
        setMessages(dMsg.messages || []);
      } else {
        showNotification("خطا در ارسال پیام.");
      }
    } catch (error) {
      console.error(error);
      showNotification("خطا در برقراری ارتباط با سرور.");
    }
  };

  const handleSaveFeedback = async (homeworkId: string, studentId: string, feedbackText: string, gradeValue: string) => {
    try {
      const res = await fetch("/api/homework/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeworkId,
          userId: studentId,
          feedback: feedbackText,
          grade: gradeValue,
        }),
      });

      if (res.ok) {
        showNotification("بازخورد و نمره تکلیف با موفقیت ثبت شد.");
        fetchData();
      } else {
        showNotification("خطا در ثبت بازخورد.");
      }
    } catch (e) {
      console.error(e);
      showNotification("خطا در برقراری ارتباط با سرور.");
    }
  };

  const showNotification = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(""), 4000);
  };

  // Create class
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classForm.title || !classForm.schedule) return;
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(classForm)
      });
      if (res.ok) {
        showNotification("کلاس جدید با موفقیت ایجاد شد.");
        setClassForm({ title: "", description: "", level: "A1", type: "group", schedule: "", meetingLink: "" });
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // Toggle class status
  const handleToggleClassActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/classes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !currentStatus })
      });
      if (res.ok) {
        showNotification("وضعیت کلاس با موفقیت بروزرسانی شد.");
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // Delete class
  const handleDeleteClass = async (id: string) => {
    if (!confirm("آیا از حذف این کلاس اطمینان دارید؟ تمامی تکالیف پیوندخورده از بین خواهند رفت.")) return;
    try {
      const res = await fetch(`/api/classes/${id}`, { method: "DELETE" });
      if (res.ok) {
        showNotification("کلاس با موفقیت حذف شد.");
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // Create homework
  const handleCreateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwForm.title || !hwForm.dueDate || !hwForm.classId) return;
    try {
      const res = await fetch("/api/homework", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hwForm)
      });
      if (res.ok) {
        showNotification("تکلیف جدید با موفقیت ایجاد و ابلاغ شد.");
        setHwForm({ title: "", description: "", dueDate: "", classId: "" });
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // Add question field in quiz creator
  const addQuestionField = () => {
    setQuestionsForm([
      ...questionsForm,
      {
        questionText: "",
        points: 5,
        choices: [
          { text: "", isCorrect: true },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
        ]
      }
    ]);
  };

  // Handle choice texts change
  const handleChoiceChange = (qIdx: number, cIdx: number, text: string) => {
    const updated = [...questionsForm];
    updated[qIdx].choices[cIdx].text = text;
    setQuestionsForm(updated);
  };

  // Handle choice correctness radio toggle
  const handleChoiceCorrectToggle = (qIdx: number, cIdx: number) => {
    const updated = [...questionsForm];
    updated[qIdx].choices = updated[qIdx].choices.map((c, idx) => ({
      ...c,
      isCorrect: idx === cIdx
    }));
    setQuestionsForm(updated);
  };

  // Create Quiz
  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizForm.title) return;

    // Validate that questions are filled
    const invalid = questionsForm.some(q => !q.questionText || q.choices.some(c => !c.text));
    if (invalid) {
      alert("لطفاً تمام سوالات و گزینه‌ها را کامل پر کنید.");
      return;
    }

    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...quizForm,
          questionsAndChoices: questionsForm
        })
      });
      if (res.ok) {
        showNotification("کوییز جدید با موفقیت ایجاد شد.");
        setQuizForm({ title: "", description: "", level: "A1", timeLimit: 10, isPublic: true });
        setQuestionsForm([
          {
            questionText: "",
            points: 5,
            choices: [
              { text: "", isCorrect: true },
              { text: "", isCorrect: false },
              { text: "", isCorrect: false },
              { text: "", isCorrect: false },
            ]
          }
        ]);
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // Create Resource
  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resForm.title || !resForm.fileType) return;
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resForm)
      });
      if (res.ok) {
        showNotification("منبع آموزشی با موفقیت آپلود شد.");
        setResForm({ title: "", description: "", fileUrl: "", fileType: "pdf", fileSize: "1.5 MB", level: "A1", isPublic: true });
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // Delete Resource
  const handleDeleteResource = async (id: string) => {
    if (!confirm("آیا از حذف این منبع اطمینان دارید؟")) return;
    try {
      const res = await fetch(`/api/resources/${id}`, { method: "DELETE" });
      if (res.ok) {
        showNotification("منبع با موفقیت حذف شد.");
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  // 1. Update class schedule/time
  const handleUpdateSchedule = async (classId: string) => {
    const newSchedule = calendarEditSchedules[classId];
    if (!newSchedule) return;
    setIsUpdatingSchedule(prev => ({ ...prev, [classId]: true }));
    try {
      const res = await fetch(`/api/classes/${classId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedule: newSchedule })
      });
      if (res.ok) {
        showNotification("زمان کلاس با موفقیت بروزرسانی شد.");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdatingSchedule(prev => ({ ...prev, [classId]: false }));
    }
  };

  // 2. Enroll a student to a class/group
  const handleEnrollStudent = async (userId: string, classId: string) => {
    if (!userId || !classId) return;
    try {
      const res = await fetch("/api/classes/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, classId })
      });
      if (res.ok) {
        showNotification("هنرجو با موفقیت به کلاس اضافه شد.");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 3. Unenroll a student from a class/group
  const handleUnenrollStudent = async (userId: string, classId: string) => {
    if (!userId || !classId) return;
    try {
      const res = await fetch("/api/classes/unenroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, classId })
      });
      if (res.ok) {
        showNotification("هنرجو با موفقیت از کلاس حذف شد.");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 4. Create a flashcard set
  const handleCreateFlashcardSet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcSetTitle.trim()) return;
    try {
      const res = await fetch("/api/flashcards/set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: fcSetTitle,
          description: fcSetDesc,
          level: fcSetLevel,
          isPublic: true
        })
      });
      if (res.ok) {
        showNotification("دسته فلش‌کارت جدید با موفقیت ساخته شد.");
        setFcSetTitle("");
        setFcSetDesc("");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 5. Add a flashcard
  const handleAddFlashcard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcSelectedSetId || !fcFrench.trim() || !fcPersian.trim()) return;
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setId: fcSelectedSetId,
          french: fcFrench,
          persian: fcPersian,
          example: fcExample
        })
      });
      if (res.ok) {
        showNotification("کارت لغت جدید به دسته اضافه شد.");
        setFcFrench("");
        setFcPersian("");
        setFcExample("");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 6. Delete a flashcard set
  const handleDeleteFlashcardSet = async (setId: string) => {
    if (!confirm("آیا از حذف کامل این دسته فلش‌کارت و تمامی کارت‌های آن اطمینان دارید؟")) return;
    try {
      const res = await fetch(`/api/flashcards/set/${setId}`, { method: "DELETE" });
      if (res.ok) {
        showNotification("دسته فلش‌کارت با موفقیت حذف شد.");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 7. Delete a single flashcard
  const handleDeleteFlashcard = async (cardId: string) => {
    if (!confirm("آیا از حذف این کارت اطمینان دارید؟")) return;
    try {
      const res = await fetch(`/api/flashcards/${cardId}`, { method: "DELETE" });
      if (res.ok) {
        showNotification("کارت با موفقیت حذف شد.");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-striped-pink flex flex-col font-sans text-right select-none">
      
      {/* Teacher Dashboard Top Header */}
      <header className="bg-[#FFFCF6] border-b border-[#FFD6EB] px-4 py-4 sm:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FF91CD] text-black font-black flex items-center justify-center text-lg shadow-sm shrink-0 border border-[#FFD6EB]">
              زهرا
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#F06FA7] font-bold block">کنترل پنل ویژه مدیریت و آموزش</span>
              <h1 className="text-lg font-black text-stone-800">سلام، استاد {user.name} عزیز 🌸</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <div className="bg-[#FF91CD]/20 border border-[#FFD6EB] text-[#F06FA7] px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>مدرس رسمی زبان فرانسه</span>
            </div>
            <button 
              onClick={onLogout}
              className="bg-[#FFFCF6] border border-[#FFD6EB] hover:bg-stone-50 text-stone-600 hover:text-stone-800 font-bold text-xs px-4 py-2 rounded-full transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#F06FA7]" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating Notifications Alert banner */}
      {alertMsg && (
        <div className="bg-[#F06FA7] text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 shadow-xl fixed bottom-4 left-4 z-50 rounded-2xl flex items-center gap-2 border-2 border-[#FFD6EB] animate-bounce">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* Navigation Sub Tabs */}
      <div className="bg-[#FFFCF6]/95 backdrop-blur-md border-b border-[#FFD6EB] sticky top-[0px] z-10 px-4 sm:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto text-xs sm:text-sm font-semibold py-1">
          <button 
            onClick={() => setActiveTab("classes")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "classes" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            مدیریت کلاس‌ها ({classes.length})
          </button>
          <button 
            onClick={() => setActiveTab("homework")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "homework" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            تعریف و ابلاغ تکالیف ({homework.length})
          </button>
          <button 
            onClick={() => setActiveTab("quizzes")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "quizzes" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            طراح کوییز و ارزیابی ({quizzes.length})
          </button>
          <button 
            onClick={() => setActiveTab("resources")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "resources" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            آپلود فایل‌های کتابخانه ({resources.length})
          </button>
          <button 
            onClick={() => setActiveTab("calendar")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "calendar" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            📅 تقویم و ثبت برنامه کلاسی
          </button>
          <button 
            onClick={() => setActiveTab("flashcards")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "flashcards" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            🧠 مدیریت و اشتراک فلش‌کارت‌ها
          </button>
          <button 
            onClick={() => setActiveTab("students")}
            className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all font-bold ${activeTab === "students" ? "border-[#F06FA7] text-[#F06FA7]" : "border-transparent text-stone-500 hover:text-[#F06FA7]"}`}
          >
            نمرات و تکالیف دانش‌آموزان
          </button>
        </div>
      </div>

      {/* Core Panels Wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 flex flex-col gap-8">
        
        {/* PANEL 1: Manage Classes */}
        {activeTab === "classes" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Create Class form column */}
            <div className="lg:col-span-5 flex flex-col gap-6 self-start">
              <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[32px] p-6 shadow-[4px_4px_0px_0px_#FFD6EB]">
                <h2 className="text-base font-black text-stone-850 flex items-center gap-2 mb-6 border-b border-[#FFD6EB] pb-3">
                  <Plus className="w-5 h-5 text-[#F06FA7]" />
                  <span>تعریف دوره / کلاس جدید</span>
                </h2>

                <form onSubmit={handleCreateClass} className="flex flex-col gap-4 text-right">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">عنوان دوره کلاسی *</label>
                    <input 
                      type="text" 
                      required
                      value={classForm.title}
                      onChange={(e) => setClassForm({ ...classForm, title: e.target.value })}
                      className="bg-white border border-[#FFD6EB] rounded-xl px-3 py-2.5 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7] focus:ring-1 focus:ring-[#F06FA7]/30"
                      placeholder="مثال: دوره فشرده آمادگی آزمون تف کبک"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">سطح هدف *</label>
                      <select 
                        value={classForm.level}
                        onChange={(e) => setClassForm({ ...classForm, level: e.target.value })}
                        className="bg-white border border-[#FFD6EB] rounded-xl px-3 py-2.5 text-stone-850 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7]"
                      >
                        <option value="A1">A1 (مقدماتی)</option>
                        <option value="A2">A2 (پیش‌مقدماتی)</option>
                        <option value="B1">B1 (متوسط)</option>
                        <option value="B2">B2 (فوق‌متوسط)</option>
                        <option value="C1">C1 (پیشرفته)</option>
                      </select>
                    </div>
                    
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">نوع کلاس *</label>
                      <select 
                        value={classForm.type}
                        onChange={(e) => setClassForm({ ...classForm, type: e.target.value as any })}
                        className="bg-white border border-[#FFD6EB] rounded-xl px-3 py-2.5 text-stone-850 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7]"
                      >
                        <option value="group">گروهی</option>
                        <option value="semi-private">نیمه‌خصوصی</option>
                        <option value="private">خصوصی</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">برنامه کلاسی (ساعت و روز) *</label>
                    <input 
                      type="text" 
                      required
                      value={classForm.schedule}
                      onChange={(e) => setClassForm({ ...classForm, schedule: e.target.value })}
                      className="bg-white border border-[#FFD6EB] rounded-xl px-3 py-2.5 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7] focus:ring-1 focus:ring-[#F06FA7]/30"
                      placeholder="مثال: دوشنبه و چهارشنبه ساعت ۱۹ تا ۲۰:۳۰"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">لینک کلاس آنلاین (Google Meet) *</label>
                    <input 
                      type="url" 
                      required
                      value={classForm.meetingLink}
                      onChange={(e) => setClassForm({ ...classForm, meetingLink: e.target.value })}
                      className="bg-white border border-[#FFD6EB] rounded-xl px-3 py-2.5 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7] font-mono text-left"
                      style={{ direction: "ltr" }}
                      placeholder="https://meet.google.com/abc-defg-hij"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">توضیحات تکمیلی</label>
                    <textarea 
                      rows={3}
                      value={classForm.description}
                      onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
                      className="bg-white border border-[#FFD6EB] rounded-xl p-3 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7] resize-none"
                      placeholder="سرفصل‌ها یا پیش‌نیازهای ورود به کلاس..."
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-extrabold text-xs py-3 rounded-full transition-all shadow-md shadow-pink-100 border-none cursor-pointer"
                  >
                    افزودن و تعریف نهایی کلاس
                  </button>
                </form>
              </div>

              {/* Google Calendar Sync Panel */}
              <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-[32px] p-6 shadow-[4px_4px_0px_0px_#FFD6EB] text-right flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-[#FFD6EB] pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#F06FA7]" />
                    <h3 className="font-extrabold text-[#1A1A1A] text-sm sm:text-base">همگام‌سازی تقویم گوگل</h3>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${isCalendarSynced ? "bg-green-50 text-green-600 border border-green-200" : "bg-amber-50 text-amber-600 border border-amber-200"}`}>
                    {isCalendarSynced ? "فعال و متصل • Sync Active" : "غیرفعال"}
                  </span>
                </div>

                <p className="text-stone-500 text-xs leading-relaxed">
                  رویدادها، کلاس‌های خصوصی رزرو شده و جلسات مشاوره را به صورت خودکار با حساب تقویم گوگل (Google Calendar) خود یکپارچه سازید تا از تداخل زمانی جلوگیری شود.
                </p>

                <div className="flex flex-col gap-3 mt-1">
                  <div className="flex items-center justify-between text-xs bg-white border border-[#FFD6EB] rounded-2xl p-3 shadow-sm">
                    <span className="text-[#222222] font-semibold">اتصال به Google Calendar:</span>
                    <button 
                      onClick={() => {
                        setIsCalendarSynced(!isCalendarSynced);
                        setAlertMsg(isCalendarSynced ? "اتصال تقویم گوگل قطع شد." : "تقویم گوگل با موفقیت یکپارچه و همگام‌سازی شد! 🔄");
                        setTimeout(() => setAlertMsg(""), 3500);
                      }}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border-none cursor-pointer ${isCalendarSynced ? "bg-[#F06FA7] text-white" : "bg-stone-150 text-stone-600"}`}
                    >
                      {isCalendarSynced ? "قطع اتصال 🔌" : "اتصال مجدد 🔑"}
                    </button>
                  </div>

                  {isCalendarSynced && (
                    <>
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="text-[#F06FA7] font-bold">انتخاب تقویم فعال برای سینک:</span>
                        <div className="flex flex-col gap-1.5 mt-1">
                          {syncedCalendars.map((cal, idx) => (
                            <label key={cal.id} className="flex items-center gap-2 bg-white/60 p-2.5 rounded-xl border border-[#FFD6EB]/50 cursor-pointer hover:bg-[#FF91CD]/10 transition-colors">
                              <input 
                                type="checkbox"
                                checked={cal.selected}
                                onChange={() => {
                                  setSyncedCalendars(prev => prev.map((c, i) => i === idx ? { ...c, selected: !c.selected } : c));
                                }}
                                className="accent-[#F06FA7] cursor-pointer"
                              />
                              <span className="font-mono text-[11px] text-[#222222]">{cal.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs bg-[#FF91CD]/5 border border-[#FFD6EB] rounded-xl p-2.5 mt-1">
                        <span className="text-[#222222] font-semibold">ارسال خودکار دعوت‌نامه ایمیلی به زبان‌آموزان:</span>
                        <input 
                          type="checkbox"
                          checked={autoInviteStudents}
                          onChange={() => setAutoInviteStudents(!autoInviteStudents)}
                          className="accent-[#F06FA7] w-4 h-4 cursor-pointer"
                        />
                      </div>
                    </>
                  )}
                </div>

                <button 
                  onClick={() => {
                    setAlertMsg("تمام رویدادها و رزروهای کلاسی با تقویم گوگل شما همگام‌سازی شدند! 🔄");
                    setTimeout(() => setAlertMsg(""), 3500);
                  }}
                  disabled={!isCalendarSynced}
                  className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 disabled:opacity-40 text-black font-extrabold text-xs py-2.5 rounded-full text-center transition-all shadow-sm border-none cursor-pointer mt-1"
                >
                  همگام‌سازی فوری رویدادها 🔄
                </button>
              </div>
            </div>

            {/* List of current classes */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <h2 className="text-base font-extrabold text-stone-800">کلاس‌های آنلاین برنامه‌ریزی شده</h2>
              
              {classes.length === 0 ? (
                <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-500">
                  <p className="text-xs">هیچ کلاسی در حال حاضر تعریف نشده است.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {classes.map((c) => (
                    <div key={c.id} className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono bg-rose-50 text-rose-500 font-bold px-2.5 py-0.5 rounded">
                            {c.level}
                          </span>
                          <span className="text-stone-400 uppercase text-[9px] font-bold">{c.type}</span>
                        </div>
                        <h3 className="font-bold text-stone-800 mt-2 text-sm sm:text-base">{c.title}</h3>
                        <p className="text-[11px] text-stone-500 leading-relaxed mt-1">{c.schedule}</p>
                      </div>

                      <div className="border-t border-stone-100 pt-4 flex items-center justify-between">
                        <button 
                          onClick={() => handleToggleClassActive(c.id, c.active)}
                          className={`text-xs font-bold flex items-center gap-1.5 ${c.active ? "text-green-600" : "text-stone-400"}`}
                        >
                          <ToggleLeft className={`w-4 h-4 ${c.active ? "rotate-180" : ""}`} />
                          <span>{c.active ? "کلاس فعال" : "غیرفعال"}</span>
                        </button>
                        
                        <button 
                          onClick={() => handleDeleteClass(c.id)}
                          className="text-stone-400 hover:text-rose-500 transition-colors"
                          title="حذف کلاس"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* PANEL 2: Homework Assigning */}
        {activeTab === "homework" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Create Homework Form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm self-start">
              <h2 className="text-base font-extrabold text-stone-800 flex items-center gap-2 mb-6 border-b border-stone-50 pb-3">
                <ListTodo className="w-5 h-5 text-rose-500" />
                <span>تعریف و ابلاغ تکلیف جدید</span>
              </h2>

              <form onSubmit={handleCreateHomework} className="flex flex-col gap-4 text-right">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">انتخاب کلاس مخاطب *</label>
                  <select 
                    value={hwForm.classId}
                    onChange={(e) => setHwForm({ ...hwForm, classId: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs sm:text-sm focus:outline-none"
                    required
                  >
                    <option value="">-- لطفاً یک کلاس را انتخاب کنید --</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.title} ({c.level})</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">عنوان تکلیف کلاسی *</label>
                  <input 
                    type="text" 
                    required
                    value={hwForm.title}
                    onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-rose-400"
                    placeholder="مثال: ضبط صدای روخوانی متن صفحه ۲۰"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">مهلت ارسال پاسخ (Due Date) *</label>
                  <input 
                    type="date" 
                    required
                    value={hwForm.dueDate}
                    onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs sm:text-sm focus:outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">توضیحات و دستورالعمل تکلیف *</label>
                  <textarea 
                    rows={4}
                    required
                    value={hwForm.description}
                    onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg p-3 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:bg-white resize-none"
                    placeholder="لطفاً مشخص کنید زبان‌آموزان پاسخ را به چه شکلی بنویسند یا ضبط کنند..."
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md shadow-rose-100"
                >
                  ثبت و ابلاغ فوری تکلیف
                </button>
              </form>
            </div>

            {/* List of active homework */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <h2 className="text-base font-extrabold text-stone-800">تکالیف منزل تعریف شده</h2>
              
              {homework.length === 0 ? (
                <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-500">
                  <p className="text-xs">هیچ تکلیفی تعریف نشده است.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {homework.map((hw) => {
                    const linkedClass = classes.find(c => c.id === hw.classId);
                    const hwSubmissionsCount = homeworkStatuses.filter(s => s.homeworkId === hw.id && s.completed).length;

                    return (
                      <div key={hw.id} className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm text-right flex flex-col gap-2">
                        <div className="flex justify-between items-center text-xs text-stone-400">
                          <span>کلاس مخاطب: <strong>{linkedClass?.title || "ناشناخته"}</strong></span>
                          <span>مهلت: <strong className="font-mono text-rose-500">{hw.dueDate}</strong></span>
                        </div>

                        <h3 className="font-bold text-stone-800 text-sm sm:text-base mt-1">{hw.title}</h3>
                        <p className="text-stone-500 text-xs leading-relaxed">{hw.description}</p>
                        
                        <div className="border-t border-stone-100 pt-3 mt-2 flex justify-between items-center text-[10px] text-stone-400">
                          <span className="text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded">
                            تعداد دانش‌آموزان تحویل‌داده: {hwSubmissionsCount} نفر
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* PANEL 3: Interactive Quiz Creator */}
        {activeTab === "quizzes" && (
          <div className="max-w-4xl w-full mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm flex flex-col gap-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-extrabold text-stone-800 flex items-center gap-2">
                <Award className="w-5 h-5 text-rose-500" />
                <span>طراح هوشمند آزمون‌های تعاملی تستی</span>
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm">سوالات تستی خود را در این بخش بسازید. این کوییزها بلافاصله برای زبان‌آموزان در داشبوردشان نمایان خواهد شد.</p>
            </div>

            <form onSubmit={handleCreateQuiz} className="flex flex-col gap-6 text-right">
              
              {/* Quiz basic metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">عنوان کوییز *</label>
                  <input 
                    type="text" 
                    required
                    value={quizForm.title}
                    onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs focus:outline-none focus:border-rose-400"
                    placeholder="مثال: کوییز زمان‌های گذشته"
                  />
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">سطح آزمون *</label>
                  <select 
                    value={quizForm.level}
                    onChange={(e) => setQuizForm({ ...quizForm, level: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs focus:outline-none"
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">مدت زمان آزمون (دقیقه) *</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    value={quizForm.timeLimit}
                    onChange={(e) => setQuizForm({ ...quizForm, timeLimit: Number(e.target.value) })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-stone-700">توضیح یا دستورالعمل آزمون</label>
                <input 
                  type="text" 
                  value={quizForm.description}
                  onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                  className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs focus:outline-none"
                  placeholder="مثال: آزمون تکوینی تستی از گرامر ترم جاری..."
                />
              </div>

              {/* Questions design section */}
              <div className="border-t border-stone-100 pt-6 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-stone-800 text-sm">طراحی سوالات و گزینه‌ها</h3>
                  <button 
                    type="button"
                    onClick={addQuestionField}
                    className="text-rose-500 hover:text-rose-600 text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن سوال جدید</span>
                  </button>
                </div>

                <div className="flex flex-col gap-6">
                  {questionsForm.map((q, qIdx) => (
                    <div key={qIdx} className="bg-stone-50 p-5 rounded-2xl border border-stone-200/80 flex flex-col gap-4 relative">
                      <div className="absolute top-4 left-4 text-xs font-mono font-bold text-stone-400">
                        سوال #{qIdx + 1}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-9 flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-stone-700">صورت سوال تستی *</label>
                          <input 
                            type="text"
                            required
                            value={q.questionText}
                            onChange={(e) => {
                              const updated = [...questionsForm];
                              updated[qIdx].questionText = e.target.value;
                              setQuestionsForm(updated);
                            }}
                            className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs focus:outline-none"
                            placeholder="مثال: کدام گزینه درست است؟"
                          />
                        </div>
                        
                        <div className="sm:col-span-3 flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-stone-700">بارم امتیاز سوال *</label>
                          <input 
                            type="number"
                            required
                            min={1}
                            value={q.points}
                            onChange={(e) => {
                              const updated = [...questionsForm];
                              updated[qIdx].points = Number(e.target.value);
                              setQuestionsForm(updated);
                            }}
                            className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      {/* Choices list for this question */}
                      <div className="flex flex-col gap-3">
                        <label className="text-[11px] font-bold text-stone-500 block mb-1">گزینه‌های پاسخ (رادیو کناری گزینه صحیح را انتخاب کنید):</label>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {q.choices.map((ch, cIdx) => (
                            <div key={cIdx} className="bg-white p-2 rounded-lg border border-stone-150 flex items-center gap-3">
                              <input 
                                type="radio"
                                name={`correct-${qIdx}`}
                                checked={ch.isCorrect}
                                onChange={() => handleChoiceCorrectToggle(qIdx, cIdx)}
                                className="accent-rose-500"
                              />
                              <input 
                                type="text"
                                required
                                value={ch.text}
                                onChange={(e) => handleChoiceChange(qIdx, cIdx, e.target.value)}
                                className="flex-1 bg-transparent text-xs text-stone-800 font-mono focus:outline-none text-left"
                                style={{ direction: "ltr" }}
                                placeholder={`گزینه ${cIdx + 1}...`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm py-3.5 rounded-2xl transition-all shadow-md shadow-rose-100"
              >
                طراحی و ساخت نهایی کوییز تستی
              </button>

            </form>
          </div>
        )}

        {/* PANEL 4: Upload Content Resources */}
        {activeTab === "resources" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Create resource Form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm self-start">
              <h2 className="text-base font-extrabold text-stone-800 flex items-center gap-2 mb-6 border-b border-stone-50 pb-3">
                <FileText className="w-5 h-5 text-rose-500" />
                <span>بارگذاری فایل جدید در کتابخانه</span>
              </h2>

              <form onSubmit={handleCreateResource} className="flex flex-col gap-4 text-right">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">عنوان فایل آموزشی *</label>
                  <input 
                    type="text" 
                    required
                    value={resForm.title}
                    onChange={(e) => setResForm({ ...resForm, title: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none focus:border-rose-400"
                    placeholder="مثال: واژگان مکالمه در فرودگاه"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">فرمت فایل *</label>
                    <select 
                      value={resForm.fileType}
                      onChange={(e) => setResForm({ ...resForm, fileType: e.target.value as any })}
                      className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                    >
                      <option value="pdf">فایل PDF</option>
                      <option value="audio">فایل صوتی MP3</option>
                      <option value="link">لینک جانبی</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-stone-700">سطح هدف *</label>
                    <select 
                      value={resForm.level}
                      onChange={(e) => setResForm({ ...resForm, level: e.target.value })}
                      className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                    >
                      <option value="A1">A1</option>
                      <option value="A2">A2</option>
                      <option value="B1">B1</option>
                      <option value="B2">B2</option>
                      <option value="C1">C1</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">توضیح کوتاه منبع</label>
                  <input 
                    type="text" 
                    value={resForm.description}
                    onChange={(e) => setResForm({ ...resForm, description: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                    placeholder="مثال: پی‌دی‌اف خلاصه ساختارها..."
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-stone-700">آدرس لینک دانلود فایل (Mock URL) *</label>
                  <input 
                    type="text" 
                    required
                    value={resForm.fileUrl}
                    onChange={(e) => setResForm({ ...resForm, fileUrl: e.target.value })}
                    className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs sm:text-sm focus:outline-none font-mono text-left"
                    style={{ direction: "ltr" }}
                    placeholder="/assets/document.pdf"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md"
                >
                  افزودن و انتشار منبع
                </button>
              </form>
            </div>

            {/* List of resources */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <h2 className="text-base font-extrabold text-stone-800">منابع و کتابخانه موجود</h2>
              
              {resources.length === 0 ? (
                <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-500">
                  <p className="text-xs">هیچ منبعی موجود نیست.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resources.map((r) => (
                    <div key={r.id} className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono bg-stone-100 text-stone-600 font-bold px-2 py-0.5 rounded">
                            {r.level}
                          </span>
                          <span className="text-stone-400 font-bold uppercase text-[9px]">{r.fileType}</span>
                        </div>
                        <h3 className="font-bold text-stone-800 mt-2 text-sm sm:text-base">{r.title}</h3>
                        <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">{r.description}</p>
                      </div>

                      <div className="border-t border-stone-100 pt-3 flex items-center justify-between">
                        <span className="text-[10px] text-stone-400 font-mono font-bold">حجم: {r.fileSize}</span>
                        
                        <button 
                          onClick={() => handleDeleteResource(r.id)}
                          className="text-stone-400 hover:text-rose-500 transition-colors"
                          title="حذف منبع"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* PANEL 5: Calendar & Weekly Program / Group Management */}
        {activeTab === "calendar" && (
          <div className="flex flex-col gap-8 w-full text-right">
            
            {/* Header */}
            <div className="flex flex-col gap-1 border-b border-[#FFD6EB] pb-5">
              <h2 className="text-xl font-black text-[#1A1A1A] flex items-center gap-2">
                <Calendar className="w-6 h-6 text-[#F06FA7]" />
                <span>برنامه‌ریزی کلاسی و مدیریت گروه‌ها</span>
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm">
                زمان کلاس‌های آنلاین خود را ویرایش و ست کنید، روزهای هفته را ردیابی کنید و هنرجویان را به راحتی به گروه‌های کلاس اضافه یا حذف کنید.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              
              {/* Left Column: Weekly Calendar & Schedule Updater */}
              <div className="xl:col-span-8 flex flex-col gap-6 text-right">
                
                {/* 1. Weekly Schedule Grid */}
                <div className="bg-white p-6 rounded-3xl border border-[#FFD6EB] shadow-sm">
                  <h3 className="font-extrabold text-stone-850 text-base mb-4 flex items-center gap-2 justify-end">
                    <span>🗓️ نمای تقویم هفتگی کلاس‌ها</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                    {[
                      { day: "شنبه", label: "شنبه" },
                      { day: "یکشنبه", label: "یک‌شنبه" },
                      { day: "دوشنبه", label: "دو‌شنبه" },
                      { day: "سه شنبه", label: "سه‌شنبه" },
                      { day: "چهارشنبه", label: "چهارشنبه" },
                      { day: "پنجشنبه", label: "پنج‌شنبه" },
                      { day: "جمعه", label: "جمعه" },
                    ].map(({ day, label }) => {
                      // Filter classes matching this day
                      const dayClasses = classes.filter(c => {
                        const s = c.schedule || "";
                        // normalize unicode zwnj or spaces
                        const cleanS = s.replace(/‌/g, " ").replace(/-/g, " ");
                        return cleanS.includes(day) || cleanS.includes(label);
                      });

                      return (
                        <div key={day} className="bg-stone-50 rounded-2xl border border-stone-200 p-3 min-h-[140px] flex flex-col gap-2">
                          <div className="text-center pb-2 border-b border-stone-200 font-bold text-stone-800 text-xs bg-[#FF91CD]/10 py-1 rounded-lg">
                            {label}
                          </div>
                          
                          {dayClasses.length === 0 ? (
                            <span className="text-[10px] text-stone-400 text-center mt-4">کلاسی نیست</span>
                          ) : (
                            dayClasses.map(c => {
                              const enrolledCount = enrollments.filter(e => e.classId === c.id).length;
                              return (
                                <div key={c.id} className="bg-white border border-[#FFD6EB] p-2 rounded-xl text-right flex flex-col gap-1 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
                                  <span className="text-[10px] font-bold text-[#F06FA7] leading-tight truncate" title={c.title}>
                                    {c.title}
                                  </span>
                                  <span className="text-[9px] text-stone-500 font-mono">{c.schedule}</span>
                                  <span className="text-[9px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded self-start font-bold">
                                    👤 {enrolledCount} نفر
                                  </span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. All Classes Quick Schedule Editor */}
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                  <h3 className="font-extrabold text-stone-850 text-sm sm:text-base mb-4 flex items-center gap-2 justify-end">
                    <span>⏰ تنظیم و ویرایش فوری زمان کلاس‌ها</span>
                  </h3>

                  <div className="flex flex-col gap-3">
                    {classes.map(c => {
                      const currentVal = calendarEditSchedules[c.id] !== undefined ? calendarEditSchedules[c.id] : c.schedule;
                      return (
                        <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-150">
                          <div className="flex flex-col gap-1 sm:max-w-[45%] text-right">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded self-start ${
                              c.type === "private" ? "bg-purple-50 text-purple-600" :
                              c.type === "semi-private" ? "bg-sky-50 text-sky-600" :
                              "bg-pink-50 text-pink-600"
                            }`}>
                              {c.type === "private" ? "خصوصی (۱ نفره)" : c.type === "semi-private" ? "نیمه‌خصوصی" : "گروهی"} - {c.level}
                            </span>
                            <span className="font-bold text-xs text-stone-800 truncate">{c.title}</span>
                            <span className="text-[10px] text-stone-500 truncate font-mono">فعلی: {c.schedule}</span>
                          </div>

                          <div className="flex items-center gap-2 flex-1 sm:justify-end">
                            <input 
                              type="text"
                              value={currentVal}
                              onChange={(e) => setCalendarEditSchedules(prev => ({ ...prev, [c.id]: e.target.value }))}
                              placeholder="مثال: شنبه‌ها ساعت ۱۰:۰۰"
                              className="bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs text-stone-800 flex-1 max-w-[200px]"
                            />
                            <button
                              onClick={() => handleUpdateSchedule(c.id)}
                              disabled={isUpdatingSchedule[c.id]}
                              className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-bold text-[11px] px-3 py-2 rounded-lg transition-all"
                            >
                              {isUpdatingSchedule[c.id] ? "صبر کنید..." : "بروزرسانی زمان ⏰"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Right Column: Student Group Enrollment Management */}
              <div className="xl:col-span-4 flex flex-col gap-6 text-right">
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                  <h3 className="font-extrabold text-stone-800 text-base mb-2 flex items-center gap-2 justify-end">
                    <span>👥 مدیریت اعضای کلاس و گروه‌ها</span>
                  </h3>
                  <p className="text-stone-500 text-xs mb-5">
                    کلاس مورد نظر را انتخاب کرده و هنرجویان جدید را به آن گروه اضافه کنید یا اعضا را از آن حذف نمایید.
                  </p>

                  <div className="flex flex-col gap-4">
                    
                    {/* Select Class */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">انتخاب کلاس/دوره</label>
                      <select
                        value={calendarSelectedClassId}
                        onChange={(e) => setCalendarSelectedClassId(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                      >
                        <option value="">-- کلاس مورد نظر را انتخاب کنید --</option>
                        {classes.map(c => (
                          <option key={c.id} value={c.id}>{c.title} ({c.level})</option>
                        ))}
                      </select>
                    </div>

                    {calendarSelectedClassId && (
                      <div className="border-t border-stone-100 pt-4 mt-2 flex flex-col gap-4">
                        
                        {/* Currently Enrolled Members */}
                        <div>
                          <h4 className="text-xs font-bold text-stone-800 mb-2">هنرجویان فعال این کلاس:</h4>
                          {enrollments.filter(e => e.classId === calendarSelectedClassId).length === 0 ? (
                            <div className="bg-stone-50 p-4 rounded-xl text-center text-xs text-stone-400">
                              هنوز هیچ هنرجویی در این کلاس ثبت‌نام نکرده است.
                            </div>
                          ) : (
                            <div className="flex flex-col gap-2">
                              {enrollments.filter(e => e.classId === calendarSelectedClassId).map(e => {
                                const s = users.find(u => u.id === e.userId);
                                return (
                                  <div key={e.userId} className="flex items-center justify-between bg-[#FFFCF6] border border-[#FFD6EB] p-2.5 rounded-xl">
                                    <span className="text-xs font-bold text-stone-800">{s ? s.name : "کاربر ناشناس"}</span>
                                    <button
                                      onClick={() => handleUnenrollStudent(e.userId, calendarSelectedClassId)}
                                      className="text-stone-400 hover:text-rose-500 transition-colors text-xs font-bold flex items-center gap-1 bg-white hover:bg-rose-50 px-2 py-1 rounded-lg border border-stone-150"
                                      title="حذف هنرجو از این گروه کلاسی"
                                    >
                                      <span>حذف 🗑️</span>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Add New Student to this class */}
                        <div className="border-t border-stone-100 pt-4 flex flex-col gap-2">
                          <h4 className="text-xs font-bold text-stone-850">➕ افزودن هنرجوی جدید به کلاس:</h4>
                          
                          <div className="flex gap-2">
                            <select
                              value={calendarSelectedStudentId}
                              onChange={(e) => setCalendarSelectedStudentId(e.target.value)}
                              className="bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs text-stone-850 focus:outline-none flex-1"
                            >
                              <option value="">-- انتخاب هنرجو --</option>
                              {users
                                .filter(u => u.role !== "teacher" && !enrollments.some(e => e.classId === calendarSelectedClassId && e.userId === u.id))
                                .map(u => (
                                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                ))
                              }
                            </select>
                            <button
                              onClick={() => {
                                if (calendarSelectedStudentId) {
                                  handleEnrollStudent(calendarSelectedStudentId, calendarSelectedClassId);
                                  setCalendarSelectedStudentId("");
                                }
                              }}
                              className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-all"
                            >
                              افزودن
                            </button>
                          </div>
                        </div>

                      </div>
                    )}

                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PANEL 5.5: Flashcard Creator & Shared Vocabulary Club */}
        {activeTab === "flashcards" && (
          <div className="flex flex-col gap-8 w-full text-right">
            
            {/* Header */}
            <div className="flex flex-col gap-1 border-b border-[#FFD6EB] pb-5">
              <h2 className="text-xl font-black text-[#1A1A1A] flex items-center gap-2">
                <Layers className="w-6 h-6 text-[#F06FA7]" />
                <span>مدیریت، نگارش و اشتراک فلش‌کارت‌ها</span>
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm">
                کارت‌های باشگاه واژگان بسازید، واژگان را در قالب دسته‌بندی‌های سطح‌بندی شده برای زبان‌آموزان به اشتراک بگذارید تا به صورت هوشمند بر آن‌ها مسلط شوند.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Creator Forms */}
              <div className="lg:col-span-5 flex flex-col gap-6 text-right">
                
                {/* A. Create Flashcard Set */}
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                  <h3 className="text-base font-extrabold text-stone-800 flex items-center gap-2 mb-4 border-b border-stone-50 pb-2 justify-end">
                    <Plus className="w-5 h-5 text-rose-500" />
                    <span>ساخت دسته فلش‌کارت جدید (Set)</span>
                  </h3>

                  <form onSubmit={handleCreateFlashcardSet} className="flex flex-col gap-4 text-right">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">عنوان دسته *</label>
                      <input 
                        type="text" 
                        required
                        value={fcSetTitle}
                        onChange={(e) => setFcSetTitle(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                        placeholder="مثال: اصطلاحات ضروری در فرودگاه"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">توضیحات دسته</label>
                      <input 
                        type="text" 
                        value={fcSetDesc}
                        onChange={(e) => setFcSetDesc(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                        placeholder="توضیح دهید زبان‌آموزان چه لغاتی را در این دسته یاد می‌گیرند..."
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">سطح آموزشی زبان فرانسه *</label>
                      <select 
                        value={fcSetLevel}
                        onChange={(e) => setFcSetLevel(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs sm:text-sm focus:outline-none"
                        required
                      >
                        <option value="A1">A1 (مبتدی پایه)</option>
                        <option value="A2">A2 (مبتدی پیشرفته)</option>
                        <option value="B1">B1 (متوسط)</option>
                        <option value="B2">B2 (متوسط پیشرفته)</option>
                        <option value="C1">C1 (پیشرفته)</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-extrabold text-xs py-3 rounded-xl transition-all shadow-md"
                    >
                      ساخت دسته و به اشتراک‌گذاری با هنرجویان 🚀
                    </button>
                  </form>
                </div>

                {/* B. Add Flashcard to Set */}
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                  <h3 className="text-base font-extrabold text-stone-800 flex items-center gap-2 mb-4 border-b border-stone-50 pb-2 justify-end">
                    <Plus className="w-5 h-5 text-rose-500" />
                    <span>افزودن کارت لغت جدید به دسته</span>
                  </h3>

                  <form onSubmit={handleAddFlashcard} className="flex flex-col gap-4 text-right">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">انتخاب دسته فلش‌کارت مخاطب *</label>
                      <select 
                        value={fcSelectedSetId}
                        onChange={(e) => setFcSelectedSetId(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-xs sm:text-sm focus:outline-none"
                        required
                      >
                        <option value="">-- دسته مورد نظر را انتخاب کنید --</option>
                        {flashcardSets.map(s => (
                          <option key={s.id} value={s.id}>{s.title} ({s.level})</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">واژه یا عبارت فرانسوی (طرف اول) *</label>
                      <input 
                        type="text" 
                        required
                        value={fcFrench}
                        onChange={(e) => setFcFrench(e.target.value)}
                        dir="ltr"
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none font-mono text-left"
                        placeholder="e.g. Bonjour, comment ça va?"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">ترجمه یا توضیح فارسی (طرف دوم) *</label>
                      <input 
                        type="text" 
                        required
                        value={fcPersian}
                        onChange={(e) => setFcPersian(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-850 text-xs sm:text-sm focus:outline-none"
                        placeholder="مثال: سلام، اوضاع چطور است؟"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">جمله نمونه فرانسوی</label>
                      <textarea 
                        rows={2}
                        value={fcExample}
                        onChange={(e) => setFcExample(e.target.value)}
                        dir="ltr"
                        className="bg-stone-50 border border-stone-200 rounded-lg p-3 text-stone-850 text-xs focus:outline-none resize-none font-mono text-left"
                        placeholder="e.g. Bonjour Marie! Comment ça va aujourd'hui?"
                      ></textarea>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md"
                    >
                      افزودن کارت به دسته لغات ➕
                    </button>
                  </form>
                </div>

              </div>

              {/* Right Column: List & Manage Sets */}
              <div className="lg:col-span-7 flex flex-col gap-6 text-right">
                <h2 className="text-base font-extrabold text-stone-800">دسته‌ها و واژگان به اشتراک گذاشته شده</h2>
                
                {flashcardSets.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-500">
                    <p className="text-xs">هیچ دسته واژگانی در حال حاضر تعریف نشده است.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {flashcardSets.map((set) => {
                      const setCards = flashcards.filter(c => c.setId === set.id);
                      return (
                        <div key={set.id} className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm text-right flex flex-col gap-4">
                          
                          {/* Set Header Info */}
                          <div className="flex justify-between items-start gap-4 border-b border-stone-100 pb-3">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2 justify-end">
                                <h3 className="font-bold text-stone-800 text-base">{set.title}</h3>
                                <span className="bg-[#FF91CD]/20 text-[#F06FA7] px-2.5 py-0.5 rounded text-[10px] font-bold">
                                  {set.level}
                                </span>
                              </div>
                              <p className="text-stone-500 text-xs leading-relaxed">{set.description || "بدون توضیح"}</p>
                            </div>
                            
                            <button
                              onClick={() => handleDeleteFlashcardSet(set.id)}
                              className="text-stone-400 hover:text-rose-500 transition-colors text-xs font-bold flex items-center gap-1 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl"
                              title="حذف کامل این دسته"
                            >
                              <Trash className="w-4 h-4 text-rose-500" />
                              <span className="text-rose-600">حذف دسته</span>
                            </button>
                          </div>

                          {/* List of Cards Inside This Set */}
                          <div>
                            <h4 className="text-xs font-bold text-stone-700 mb-2 text-right">لیست کلمات موجود در این دسته ({setCards.length} کارت):</h4>
                            
                            {setCards.length === 0 ? (
                              <p className="text-[11px] text-stone-400 italic">هنوز هیچ واژه‌ای به این دسته اضافه نشده است.</p>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                                {setCards.map(c => (
                                  <div key={c.id} className="bg-stone-50 p-3 rounded-xl border border-stone-150 flex flex-col justify-between gap-2 text-right">
                                    <div>
                                      <div className="font-mono text-xs font-bold text-left text-stone-800" dir="ltr">
                                        {c.french}
                                      </div>
                                      <div className="text-xs text-stone-600 mt-1">
                                        {c.persian}
                                      </div>
                                      {c.example && (
                                        <div className="text-[10px] text-stone-400 italic font-mono text-left mt-1.5" dir="ltr">
                                          Ex: {c.example}
                                        </div>
                                      )}
                                    </div>

                                    <div className="border-t border-stone-200/50 pt-2 flex justify-end">
                                      <button
                                        onClick={() => handleDeleteFlashcard(c.id)}
                                        className="text-stone-400 hover:text-rose-500 transition-colors"
                                        title="حذف این لغت"
                                      >
                                        <Trash className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* PANEL 6: Students quiz grades and homework list */}
        {activeTab === "students" && (
          <div className="flex flex-col gap-6 text-right w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FFD6EB] pb-5">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-black text-[#1A1A1A] flex items-center gap-2">
                  <Users className="w-6 h-6 text-[#F06FA7]" />
                  <span>مدیریت، ردیابی و ارتباط با هنرجویان</span>
                </h2>
                <p className="text-stone-500 text-xs sm:text-sm">وضعیت آموزشی را تحلیل کنید، تمرین‌ها را تصحیح نمایید و برای زبان‌آموزان اطلاعیه و پیام شخصی بفرستید.</p>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-1 bg-[#FFFCF6] border border-[#FFD6EB] p-1.5 rounded-2xl self-start shadow-sm">
                <button
                  onClick={() => { setStudentsSubTab("progress"); setSelectedStudent(null); }}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border-none ${studentsSubTab === "progress" ? "bg-[#FF91CD] text-black shadow-sm" : "text-stone-600 hover:text-[#F06FA7] bg-transparent"}`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>ردیابی پیشرفت</span>
                </button>
                <button
                  onClick={() => setStudentsSubTab("analytics")}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border-none ${studentsSubTab === "analytics" ? "bg-[#FF91CD] text-black shadow-sm" : "text-stone-600 hover:text-[#F06FA7] bg-transparent"}`}
                >
                  <BarChart2 className="w-4 h-4" />
                  <span>آمار و ارزیابی</span>
                </button>
                <button
                  onClick={() => setStudentsSubTab("messaging")}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border-none ${studentsSubTab === "messaging" ? "bg-[#FF91CD] text-black shadow-sm" : "text-stone-600 hover:text-[#F06FA7] bg-transparent"}`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>پیام‌رسانی داخلی</span>
                </button>
              </div>
            </div>

            {/* SUB-TAB 1: STUDENT PROGRESS TRACKING */}
            {studentsSubTab === "progress" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Right Column: Students List with Search */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  <div className="relative">
                    <Search className="absolute right-3.5 top-3.5 w-4 h-4 text-[#F06FA7]" />
                    <input
                      type="text"
                      placeholder="جستجوی نام یا ایمیل هنرجو..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-2xl pr-10 pl-4 py-3 text-xs sm:text-sm focus:outline-none focus:border-[#F06FA7] shadow-sm text-right font-semibold"
                    />
                  </div>

                  <div className="flex flex-col gap-3 max-h-[550px] overflow-y-auto">
                    {users
                      .filter(u => u.name.includes(searchQuery) || u.email.includes(searchQuery))
                      .map((u) => {
                        const isSelected = selectedStudent?.id === u.id;
                        const studentEnrollments = enrollments.filter(e => e.userId === u.id);
                        return (
                          <button
                            key={u.id}
                            onClick={() => setSelectedStudent(u)}
                            className={`w-full text-right p-4 rounded-2xl border-2 transition-all flex flex-col gap-1.5 cursor-pointer ${
                              isSelected
                                ? "bg-[#FFFCF6] border-[#F06FA7] shadow-[2px_2px_0px_0px_#F06FA7] ring-1 ring-[#FFD6EB]"
                                : "bg-white border-[#FFD6EB] hover:border-[#FF91CD]/80"
                            }`}
                          >
                            <div className="flex justify-between items-center w-full">
                              <span className="font-extrabold text-[#1A1A1A] text-sm">{u.name}</span>
                              <span className="bg-[#FF91CD]/10 text-[#F06FA7] border border-[#FFD6EB]/60 px-2.5 py-0.5 rounded-full text-[9px] font-bold">
                                {studentEnrollments.length} کلاس
                              </span>
                            </div>
                            <div className="flex justify-between items-center w-full text-xs font-semibold">
                              <span className="text-stone-400 font-mono text-[11px]">{u.email}</span>
                              <span className={`text-[10px] ${u.active ? "text-green-600 font-bold" : "text-amber-500 font-bold"}`}>
                                {u.active ? "پنل فعال" : "در انتظار طرح درس"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    {users.length === 0 && (
                      <div className="bg-[#FFFCF6] rounded-2xl p-6 border-2 border-[#FFD6EB] text-center text-stone-500 text-xs shadow-sm">
                        هیچ هنرجویی ثبت‌نام نکرده است.
                      </div>
                    )}
                  </div>
                </div>

                {/* Left Column: Detailed Progress Profile */}
                <div className="lg:col-span-8">
                  {!selectedStudent ? (
                    <div className="bg-[#FFFCF6] rounded-[32px] border-2 border-[#FFD6EB] p-12 text-center text-stone-500 flex flex-col items-center justify-center gap-3 min-h-[350px] shadow-[4px_4px_0px_0px_#FFD6EB]">
                      <Users className="w-12 h-12 text-[#FF91CD]" />
                      <h3 className="font-extrabold text-[#1A1A1A] text-sm">انتخاب کارنامه هنرجو</h3>
                      <p className="text-stone-400 text-xs">برای دیدن گزارش‌های کوییز، نمرات تکالیف، مدیریت برنامه‌ کلاسی، و ثبت فیدبک، یکی از هنرجویان را از لیست راست انتخاب نمایید.</p>
                    </div>
                  ) : (
                    <div className="bg-[#FFFCF6] rounded-[32px] border-2 border-[#FFD6EB] p-6 sm:p-8 shadow-[4px_4px_0px_0px_#FFD6EB] flex flex-col gap-6 text-right">
                      {/* Student Header Info */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-100 pb-5">
                        <div>
                          <h3 className="font-extrabold text-stone-850 text-lg">{selectedStudent.name}</h3>
                          <span className="text-xs text-stone-400 font-mono block mt-1">{selectedStudent.email}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {classes
                            .filter(c => enrollments.some(e => e.userId === selectedStudent.id && e.classId === c.id))
                            .map(c => (
                              <span key={c.id} className="bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                                {c.title}
                              </span>
                            ))}
                          {enrollments.filter(e => e.userId === selectedStudent.id).length === 0 && (
                            <span className="bg-stone-50 text-stone-400 border border-stone-200/60 px-2.5 py-1 rounded-lg text-[10px] font-semibold">
                              فاقد کلاس فعال
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Manage Active Status and Lesson Plan */}
                      <div className="bg-[#FFFCF6] border-2 border-[#FFD6EB] rounded-2xl p-5 flex flex-col gap-4 shadow-sm text-right">
                        <h4 className="font-extrabold text-[#1A1A1A] text-sm flex items-center gap-1.5 border-r-2 border-[#F06FA7] pr-2">
                          <span>مدیریت وضعیت کلاسی و طرح درس هنرجو</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
                          <div className="flex flex-col gap-1 text-xs">
                            <span className="font-bold text-stone-700">وضعیت فعال‌سازی پنل کاربری:</span>
                            <div className="flex items-center gap-4 mt-1.5">
                              <label className="flex items-center gap-1.5 cursor-pointer font-bold text-stone-800">
                                <input 
                                  type="radio"
                                  name="editActive"
                                  checked={editActive}
                                  onChange={() => setEditActive(true)}
                                  className="accent-[#F06FA7]"
                                />
                                <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-[10px] border border-green-200">پنل فعال ✅</span>
                              </label>

                              <label className="flex items-center gap-1.5 cursor-pointer font-bold text-stone-800">
                                <input 
                                  type="radio"
                                  name="editActive"
                                  checked={!editActive}
                                  onChange={() => setEditActive(false)}
                                  className="accent-[#F06FA7]"
                                />
                                <span className="bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-[10px] border border-amber-200">در انتظار فعال‌سازی ⏳</span>
                              </label>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1 text-xs">
                            <span className="font-bold text-stone-700">نوع کلاس:</span>
                            <select
                              value={editClassType}
                              onChange={(e) => setEditClassType(e.target.value as any)}
                              className="bg-white border border-[#FFD6EB] rounded-lg p-2 mt-1 focus:outline-none focus:border-[#F06FA7]"
                            >
                              <option value="private">خصوصی انفرادی (Private 1-on-1)</option>
                              <option value="group">گروهی یا نیمه‌خصوصی (Group Class)</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1 text-xs">
                            <span className="font-bold text-stone-700">تعداد جلسات کلاسی در هفته:</span>
                            <input 
                              type="number"
                              min={1}
                              max={10}
                              value={editSessionsCount}
                              onChange={(e) => setEditSessionsCount(Number(e.target.value))}
                              className="bg-white border border-[#FFD6EB] rounded-lg p-2 mt-1 focus:outline-none focus:border-[#F06FA7] font-mono text-center"
                            />
                          </div>

                          <div className="flex flex-col gap-1 text-xs">
                            <span className="font-bold text-stone-700">گروه‌بندی کلاسی (نام گروه):</span>
                            <input 
                              type="text"
                              placeholder="مثال: گروه تف پیشرفته دوشنبه‌ها"
                              value={editGroupName}
                              onChange={(e) => setEditGroupName(e.target.value)}
                              className="bg-white border border-[#FFD6EB] rounded-lg p-2 mt-1 focus:outline-none focus:border-[#F06FA7] text-right"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 text-xs">
                          <span className="font-bold text-stone-700">برنامه درسی مصوب و سفارشی (Lesson Plan):</span>
                          <input 
                            type="text"
                            placeholder="مثال: پک فشرده آمادگی مکالمه توریستی و آزمون TCFQ"
                            value={editLessonPlan}
                            onChange={(e) => setEditLessonPlan(e.target.value)}
                            className="bg-white border border-[#FFD6EB] rounded-lg p-2.5 mt-1 focus:outline-none focus:border-[#F06FA7] text-right text-xs sm:text-sm"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleSaveStudentPlan}
                          className="bg-[#FF91CD] hover:bg-[#FF91CD]/90 text-black font-extrabold text-xs py-3 rounded-full transition-all shadow-sm border-none cursor-pointer flex items-center justify-center gap-1.5 mt-1"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>بروزرسانی وضعیت فعال‌سازی و طرح درس هنرجو</span>
                        </button>
                      </div>

                      {/* Quizzes Taken */}
                      <div className="flex flex-col gap-4">
                        <h4 className="font-bold text-stone-800 text-sm flex items-center gap-1.5 border-r-2 border-rose-500 pr-2">
                          <span>نتایج و کارنامه کوییزها</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {submissions.filter(sub => sub.userId === selectedStudent.id).map(sub => {
                            const q = quizzes.find(quiz => quiz.id === sub.quizId);
                            return (
                              <div key={sub.id} className="bg-stone-50/50 p-4 rounded-2xl border border-stone-200/80 flex justify-between items-center gap-4">
                                <div>
                                  <h5 className="font-bold text-stone-800 text-xs">{q?.title || "آزمون دوره"}</h5>
                                  <span className="text-[10px] text-stone-400 font-mono mt-1 block">{sub.date}</span>
                                </div>
                                <div className="bg-green-50 text-green-700 font-mono font-bold px-3 py-1.5 rounded-xl text-center shadow-sm">
                                  <span className="text-xs sm:text-sm">{sub.score} / {sub.totalPoints}</span>
                                  <span className="block text-[8px] font-sans text-green-500">امتیاز</span>
                                </div>
                              </div>
                            );
                          })}
                          {submissions.filter(sub => sub.userId === selectedStudent.id).length === 0 && (
                            <div className="bg-[#faf5f6] p-4 rounded-2xl border border-stone-150/50 text-center text-stone-400 text-xs col-span-2">
                              هنوز در هیچ کوییزی شرکت نکرده است.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Vocabulary Club activity */}
                      <div className="flex flex-col gap-4 mt-2">
                        <h4 className="font-bold text-stone-800 text-sm flex items-center gap-1.5 border-r-2 border-rose-500 pr-2">
                          <span>باشگاه واژگان (مرور فلش‌کارت‌ها)</span>
                        </h4>
                        
                        {(() => {
                          const studentProg = flashcardProgress.filter(p => p.userId === selectedStudent.id);
                          const totalReviewed = studentProg.length;
                          const masteredCount = studentProg.filter(p => p.known).length;
                          const needingReviewCount = totalReviewed - masteredCount;
                          const masteryPercent = totalReviewed > 0 ? Math.round((masteredCount / totalReviewed) * 100) : 0;

                          return (
                            <div className="bg-stone-50/50 p-5 rounded-2xl border border-stone-200/80 flex flex-col gap-4">
                              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                                <div className="text-right">
                                  <span className="text-xs text-stone-500 font-semibold block">کل لغات مرور شده توسط هنرجو:</span>
                                  <strong className="text-base text-stone-800 font-mono">{totalReviewed} واژه</strong>
                                </div>
                                <div className="flex items-center gap-4 text-xs font-bold text-stone-600">
                                  <span className="flex items-center gap-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                                    <span>تسلط کامل: {masteredCount} لغت</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                                    <span>نیاز به مرور: {needingReviewCount} لغت</span>
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <div className="flex justify-between items-center text-[10px] text-stone-500 font-bold">
                                  <span>درصد تسلط کلی هنرجو بر کلمات:</span>
                                  <span className="font-mono">{masteryPercent}٪</span>
                                </div>
                                <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                                  <div className="bg-green-500 h-full rounded-full transition-all duration-300" style={{ width: `${masteryPercent}%` }}></div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Homework status & inline grading feedback */}
                      <div className="flex flex-col gap-4 mt-2">
                        <h4 className="font-bold text-stone-800 text-sm flex items-center gap-1.5 border-r-2 border-rose-500 pr-2">
                          <span>وضعیت تکالیف منزل و تصحیح استاد</span>
                        </h4>

                        <div className="flex flex-col gap-4">
                          {homework
                            .filter(hw => enrollments.some(e => e.userId === selectedStudent.id && e.classId === hw.classId))
                            .map((hw) => {
                              const s = homeworkStatuses.find(status => status.homeworkId === hw.id && status.userId === selectedStudent.id);
                              const isCompleted = s?.completed;
                              
                              return (
                                <div key={hw.id} className="bg-[#fafafa] rounded-2xl border border-stone-200/80 p-5 flex flex-col gap-4">
                                  <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                                    <div>
                                      <h5 className="font-bold text-stone-800 text-sm">{hw.title}</h5>
                                      <span className="text-[10px] text-stone-400 font-mono">سررسید: {hw.dueDate}</span>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isCompleted ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
                                      {isCompleted ? "تحویل داده شده" : "در انتظار تحویل"}
                                    </span>
                                  </div>

                                  {isCompleted && (
                                    <div className="flex flex-col gap-3">
                                      <div className="bg-white p-3 rounded-xl border border-stone-150 text-xs text-right leading-relaxed">
                                        <span className="text-stone-400 font-bold block mb-1">متن پاسخ فرانسوی هنرجو:</span>
                                        {s?.submissionText ? (
                                          <p className="font-mono text-stone-700 text-left leading-relaxed font-semibold mb-2" style={{ direction: "ltr" }}>
                                            {s?.submissionText}
                                          </p>
                                        ) : (
                                          <p className="text-stone-400 italic text-xs text-center my-1">بدون پاسخ متنی</p>
                                        )}

                                        {/* Picture attachment */}
                                        {s?.submissionImage && (
                                          <div className="mt-3 border-2 border-[#FFD6EB] rounded-xl overflow-hidden max-w-sm mx-auto shadow-sm">
                                            <span className="text-[10px] text-[#F06FA7] font-bold block bg-[#FFFCF6] px-2 py-1 border-b border-[#FFD6EB] text-right">تصویر ارسالی هنرجو:</span>
                                            <img src={s.submissionImage} alt="تصویر پاسخ تکلیف" className="w-full h-auto object-contain max-h-[300px]" />
                                          </div>
                                        )}

                                        {/* Audio attachment */}
                                        {s?.submissionAudio && (
                                          <div className="mt-3 bg-[#FFFCF6] border border-[#FFD6EB] rounded-xl p-2.5">
                                            <span className="text-[10px] text-[#F06FA7] font-bold block text-right mb-1">فایل صوتی / تلفظ ارسالی هنرجو:</span>
                                            <audio src={s.submissionAudio} controls className="w-full h-10" />
                                          </div>
                                        )}

                                        <span className="text-[9px] text-stone-400 font-mono block text-left mt-2">ارسال شده در: {s?.submittedAt}</span>
                                      </div>

                                      {/* Teacher grading history if already graded */}
                                      {(s?.feedback || s?.grade) && (
                                        <div className="bg-rose-50/30 p-3 rounded-xl border border-rose-100 text-xs text-right leading-relaxed flex flex-col gap-1">
                                          <div className="flex justify-between items-center mb-1">
                                            <span className="text-rose-600 font-bold">نمره ثبت‌شده: {s?.grade || "ثبت نشده"}</span>
                                            <span className="text-stone-400 font-bold">بازخورد قبلی استاد</span>
                                          </div>
                                          <p className="text-stone-700 leading-relaxed font-semibold">{s?.feedback}</p>
                                        </div>
                                      )}

                                      {/* Inline Correction Form */}
                                      <div className="bg-white p-4 rounded-xl border border-stone-200/60 flex flex-col gap-3 shadow-inner">
                                        <span className="text-xs font-bold text-stone-800">فرم تصحیح و ثبت نمره استاد:</span>
                                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                          <div className="sm:col-span-3 flex flex-col gap-1">
                                            <input
                                              type="text"
                                              placeholder="توضیح تصحیح گرامری یا پیام تشویقی..."
                                              value={teacherFeedback[`${hw.id}`] || ""}
                                              onChange={(e) => setTeacherFeedback({ ...teacherFeedback, [`${hw.id}`]: e.target.value })}
                                              className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-rose-400 w-full"
                                            />
                                          </div>
                                          <div className="flex gap-2">
                                            <input
                                              type="text"
                                              placeholder="نمره (مثلاً ۱۸/۲۰)"
                                              id={`grade-${hw.id}`}
                                              className="bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-2 text-xs text-center focus:outline-none focus:border-rose-400 w-full font-mono font-bold"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const gradeEl = document.getElementById(`grade-${hw.id}`) as HTMLInputElement;
                                                const gradeVal = gradeEl ? gradeEl.value : "";
                                                const textVal = teacherFeedback[`${hw.id}`] || "";
                                                handleSaveFeedback(hw.id, selectedStudent.id, textVal, gradeVal);
                                              }}
                                              className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] px-3.5 py-2 rounded-lg transition-all shadow-sm shrink-0"
                                            >
                                              ثبت نهایی
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {!isCompleted && (
                                    <p className="text-stone-400 text-xs">هنرجو هنوز برای این تکلیف پاسخی ارسال نکرده است.</p>
                                  )}
                                </div>
                              );
                            })}
                          {homework.filter(hw => enrollments.some(e => e.userId === selectedStudent.id && e.classId === hw.classId)).length === 0 && (
                            <div className="bg-[#faf5f6] p-4 rounded-2xl border border-stone-150/50 text-center text-stone-400 text-xs">
                              تکلیفی به کلاس‌های این هنرجو اختصاص داده نشده است.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUB-TAB 2: CLASS ANALYTICS & INSIGHTS */}
            {studentsSubTab === "analytics" && (
              <div className="flex flex-col gap-6 w-full text-right">
                {/* Metrics Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-wider">کل شاگردان فعال</span>
                      <h3 className="text-3xl font-extrabold text-stone-850 mt-1 font-mono">
                        {users.length}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                      <Users className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-wider">کوییزهای برگزار شده</span>
                      <h3 className="text-3xl font-extrabold text-stone-850 mt-1 font-mono">
                        {quizzes.length}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                      <Award className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-wider">کل تکالیف تحویل‌شده</span>
                      <h3 className="text-3xl font-extrabold text-stone-850 mt-1 font-mono">
                        {homeworkStatuses.filter(s => s.completed).length}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-wider">میانگین امتیاز کوییزها</span>
                      <h3 className="text-3xl font-extrabold text-stone-850 mt-1 font-mono">
                        {submissions.length > 0
                          ? `${Math.round(
                              (submissions.reduce((acc, s) => acc + s.score, 0) /
                                submissions.reduce((acc, s) => acc + s.totalPoints, 0)) *
                                100
                            )}٪`
                          : "0٪"}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                {/* Quizzes Average Scores Analysis Table */}
                <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm">
                  <h3 className="font-bold text-stone-800 text-base mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-rose-500" />
                    <span>تحلیل عملکرد و میانگین نمرات بر حسب کوییز</span>
                  </h3>
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-right border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-stone-100 text-stone-400 font-bold">
                          <th className="py-3 px-4">عنوان کوییز</th>
                          <th className="py-3 px-4">سطح</th>
                          <th className="py-3 px-4">تعداد دفعات شرکت</th>
                          <th className="py-3 px-4">بالاترین نمره</th>
                          <th className="py-3 px-4 text-left">میانگین درصد موفقیت</th>
                        </tr>
                      </thead>
                      <tbody>
                        {quizzes.map((q) => {
                          const qSubs = submissions.filter(s => s.quizId === q.id);
                          const totalAttempts = qSubs.length;
                          const highest = qSubs.length > 0 ? Math.max(...qSubs.map(s => s.score)) : 0;
                          const totalPoints = qSubs[0]?.totalPoints || 10;
                          const avgPercent = totalAttempts > 0 
                            ? Math.round((qSubs.reduce((sum, s) => sum + s.score, 0) / (totalAttempts * totalPoints)) * 100) 
                            : 0;

                          return (
                            <tr key={q.id} className="border-b border-stone-50 hover:bg-stone-50/50">
                              <td className="py-3.5 px-4 font-bold text-stone-800">{q.title}</td>
                              <td className="py-3.5 px-4">
                                <span className="bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded text-[10px] font-bold">{q.level}</span>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-semibold">{totalAttempts} نفر</td>
                              <td className="py-3.5 px-4 font-mono text-green-600 font-bold">{highest} از {totalPoints}</td>
                              <td className="py-3.5 px-4 text-left font-mono font-bold text-rose-500">{avgPercent}٪</td>
                            </tr>
                          );
                        })}
                        {quizzes.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-stone-400 text-xs">کوییزی یافت نشد.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Class Homework Completion Analytics */}
                <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm">
                  <h3 className="font-bold text-stone-800 text-base mb-4 flex items-center gap-2">
                    <BookOpenCheck className="w-5 h-5 text-rose-500" />
                    <span>نرخ مشارکت و تحویل تکالیف بر اساس کلاس‌ها</span>
                  </h3>
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-right border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-stone-100 text-stone-400 font-bold">
                          <th className="py-3 px-4">عنوان کلاس</th>
                          <th className="py-3 px-4">برنامه برگزاری</th>
                          <th className="py-3 px-4">شاگردان ثبت‌نامی</th>
                          <th className="py-3 px-4">تعداد تکالیف تعریف‌شده</th>
                          <th className="py-3 px-4 text-left">نرخ کلی تحویل تکالیف</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classes.map((c) => {
                          const enrolledCount = enrollments.filter(e => e.classId === c.id).length;
                          const classHw = homework.filter(hw => hw.classId === c.id);
                          const totalExpected = enrolledCount * classHw.length;
                          const submittedCount = homeworkStatuses.filter(
                            s => s.completed && classHw.some(h => h.id === s.homeworkId)
                          ).length;
                          const completionRate = totalExpected > 0 ? Math.round((submittedCount / totalExpected) * 100) : 0;

                          return (
                            <tr key={c.id} className="border-b border-stone-50 hover:bg-stone-50/50">
                              <td className="py-3.5 px-4 font-bold text-stone-800">{c.title}</td>
                              <td className="py-3.5 px-4 text-stone-500 text-xs">{c.schedule}</td>
                              <td className="py-3.5 px-4 font-mono">{enrolledCount} زبان‌آموز</td>
                              <td className="py-3.5 px-4 font-mono">{classHw.length} تکلیف</td>
                              <td className="py-3.5 px-4 text-left font-mono font-bold">
                                <span className={`px-2.5 py-1 rounded-lg text-xs ${completionRate > 60 ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
                                  {completionRate}٪ تحویل
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                        {classes.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-stone-400 text-xs">کلاسی یافت نشد.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: IN-APP MESSAGING PANEL */}
            {studentsSubTab === "messaging" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Right Column: Compose Message */}
                <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm self-start">
                  <h3 className="font-bold text-stone-800 text-base mb-5 flex items-center gap-1.5 border-b border-stone-50 pb-3">
                    <Send className="w-5 h-5 text-rose-500" />
                    <span>ارسال پیام یا اطلاعیه جدید</span>
                  </h3>

                  <form onSubmit={handleSendMessage} className="flex flex-col gap-4">
                    {/* Recipient Type Selector */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">گیرنده پیام *</label>
                      <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl text-center">
                        <button
                          type="button"
                          onClick={() => { setRecipientType("all"); setRecipientId(""); }}
                          className={`py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${recipientType === "all" ? "bg-white text-rose-600 shadow-sm" : "text-stone-500"}`}
                        >
                          همه هنرجویان
                        </button>
                        <button
                          type="button"
                          onClick={() => { setRecipientType("class"); setRecipientId(classes[0]?.id || ""); }}
                          className={`py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${recipientType === "class" ? "bg-white text-rose-600 shadow-sm" : "text-stone-500"}`}
                        >
                          کلاس خاص
                        </button>
                        <button
                          type="button"
                          onClick={() => { setRecipientType("student"); setRecipientId(users[0]?.id || ""); }}
                          className={`py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${recipientType === "student" ? "bg-white text-rose-600 shadow-sm" : "text-stone-500"}`}
                        >
                          هنرجوی خاص
                        </button>
                      </div>
                    </div>

                    {/* Class Dropdown */}
                    {recipientType === "class" && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-stone-700">انتخاب کلاس گیرنده *</label>
                        <select
                          value={recipientId}
                          onChange={(e) => setRecipientId(e.target.value)}
                          className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-xs focus:outline-none"
                        >
                          {classes.map(c => (
                            <option key={c.id} value={c.id}>{c.title}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Student Dropdown */}
                    {recipientType === "student" && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-stone-700">انتخاب زبان‌آموز گیرنده *</label>
                        <select
                          value={recipientId}
                          onChange={(e) => setRecipientId(e.target.value)}
                          className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-xs focus:outline-none"
                        >
                          {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Textarea */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-stone-700">متن پیام / اطلاعیه *</label>
                      <textarea
                        rows={6}
                        required
                        value={msgText}
                        onChange={(e) => setMsgText(e.target.value)}
                        className="bg-stone-50 border border-stone-200 rounded-lg p-3 text-stone-850 text-xs focus:outline-none resize-none leading-relaxed"
                        placeholder="پیام یا اطلاعیه خود را بنویسید..."
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md shadow-rose-100 flex items-center justify-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ارسال پیام نهایی</span>
                    </button>
                  </form>
                </div>

                {/* Left Column: Sent Messages History */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  <h3 className="font-bold text-stone-800 text-base flex items-center gap-1.5">
                    <Mail className="w-5 h-5 text-rose-500" />
                    <span>تاریخچه پیام‌های ارسال‌شده شما</span>
                  </h3>

                  <div className="flex flex-col gap-4 max-h-[520px] overflow-y-auto pr-1">
                    {messages
                      .filter(m => m.senderId === user.id)
                      .reverse()
                      .map((m) => (
                        <div key={m.id} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col gap-3">
                          <div className="flex justify-between items-center text-[10px]">
                            <div className="flex items-center gap-2">
                              <span className="text-stone-400 font-bold">گیرنده:</span>
                              <span className="bg-rose-50 text-rose-600 border border-rose-100 font-bold px-2 py-0.5 rounded">
                                {m.recipientName}
                              </span>
                            </div>
                            <span className="text-stone-400 font-mono font-semibold">{m.timestamp}</span>
                          </div>
                          <p className="text-stone-700 text-xs sm:text-sm leading-relaxed whitespace-pre-line text-right">
                            {m.text}
                          </p>
                        </div>
                      ))}

                    {messages.filter(m => m.senderId === user.id).length === 0 && (
                      <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-400 text-xs">
                        هیچ پیامی تا کنون ارسال نکرده‌اید.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
