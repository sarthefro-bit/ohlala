import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { db, hashPassword } from "./server/db.js";

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("GEMINI_API_KEY environment variable is not defined. AI Tutor features will run in mock mode.");
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Middleware
  app.use(express.json());

  // --- API Routes ---

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date() });
  });

  // Authentication
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "لطفاً ایمیل و کلمه عبور را وارد کنید." });
    }

    const users = db.getCollection("users");
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.password !== hashPassword(password)) {
      return res.status(401).json({ error: "ایمیل یا کلمه عبور اشتباه است." });
    }

    // Omit password hash on response
    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  app.post("/api/auth/register", (req, res) => {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "لطفاً همه فیلدهای اجباری را پر کنید." });
    }

    const users = db.getCollection("users");
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "این ایمیل قبلاً در سیستم ثبت شده است." });
    }

    const userRole = role === "teacher" ? "teacher" : "student";
    const newUser = {
      id: `u-${Math.random().toString(36).substr(2, 9)}`,
      email: email.toLowerCase(),
      password: hashPassword(password),
      name,
      role: userRole,
      active: userRole === "teacher", // True for teachers, false for newly registered students (waiting for plan)
      lessonPlan: "",
      classType: "private",
      sessionsCount: 2,
      groupName: "",
    };

    db.insert("users", newUser);
    const { password: _, ...safeUser } = newUser;
    res.status(201).json({ user: safeUser });
  });

  // Students list
  app.get("/api/students", (req, res) => {
    const users = db.getCollection("users");
    const students = users.filter((u) => u.role === "student");
    const safeStudents = students.map(({ password: _, ...u }) => u);
    res.json({ students: safeStudents });
  });

  // Update student (activation, lessonPlan, classType, sessionsCount, groupName, learnerType, trialClassTime)
  app.put("/api/students/:id", (req, res) => {
    const { id } = req.params;
    const { active, lessonPlan, classType, sessionsCount, groupName, learnerType, trialClassTime } = req.body;

    const users = db.getCollection("users");
    const userIdx = users.findIndex((u) => u.id === id);

    if (userIdx !== -1) {
      const updatedUser = {
        ...users[userIdx],
        active: active !== undefined ? !!active : users[userIdx].active,
        lessonPlan: lessonPlan !== undefined ? lessonPlan : users[userIdx].lessonPlan,
        classType: classType !== undefined ? classType : users[userIdx].classType,
        sessionsCount: sessionsCount !== undefined ? Number(sessionsCount) : users[userIdx].sessionsCount,
        groupName: groupName !== undefined ? groupName : users[userIdx].groupName,
        learnerType: learnerType !== undefined ? learnerType : users[userIdx].learnerType,
        trialClassTime: trialClassTime !== undefined ? trialClassTime : users[userIdx].trialClassTime,
      };
      users[userIdx] = updatedUser;
      db.setCollection("users", users);

      const { password: _, ...safeUser } = updatedUser;
      res.json({ success: true, student: safeUser, user: safeUser }); // support both keys 'student' and 'user'
    } else {
      res.status(404).json({ error: "هنرجو یافت نشد." });
    }
  });

  // Classes
  app.get("/api/classes", (req, res) => {
    const classes = db.getCollection("classes");
    const enrollments = db.getCollection("enrollments");
    res.json({ classes, enrollments });
  });

  app.post("/api/classes", (req, res) => {
    // Usually verify role, simplified for simple single-process node deployment
    const { title, description, level, type, schedule, meetingLink } = req.body;
    if (!title || !level || !type) {
      return res.status(400).json({ error: "عنوان، سطح و نوع کلاس الزامی هستند." });
    }

    const newClass = {
      id: `c-${Math.random().toString(36).substr(2, 9)}`,
      title,
      description: description || "",
      level,
      type,
      schedule: schedule || "",
      meetingLink: meetingLink || "",
      active: true,
    };

    db.insert("classes", newClass);
    res.status(201).json(newClass);
  });

  app.put("/api/classes/:id", (req, res) => {
    const { id } = req.params;
    const success = db.update("classes", id, req.body);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "کلاس پیدا نشد." });
    }
  });

  app.delete("/api/classes/:id", (req, res) => {
    const { id } = req.params;
    const success = db.delete("classes", id);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "کلاس پیدا نشد." });
    }
  });

  app.post("/api/classes/enroll", (req, res) => {
    const { userId, classId } = req.body;
    if (!userId || !classId) {
      return res.status(400).json({ error: "شناسه کاربر و کلاس الزامی است." });
    }

    const enrollments = db.getCollection("enrollments");
    const alreadyEnrolled = enrollments.some((e) => e.userId === userId && e.classId === classId);

    if (alreadyEnrolled) {
      return res.json({ success: true, message: "کاربر قبلاً ثبت نام شده است." });
    }

    db.insert("enrollments", { userId, classId });
    res.json({ success: true });
  });

  app.post("/api/classes/unenroll", (req, res) => {
    const { userId, classId } = req.body;
    if (!userId || !classId) {
      return res.status(400).json({ error: "شناسه کاربر و کلاس الزامی است." });
    }

    const enrollments = db.getCollection("enrollments");
    const filtered = enrollments.filter((e) => !(e.userId === userId && e.classId === classId));
    db.setCollection("enrollments", filtered);
    res.json({ success: true });
  });

  // Homework
  app.get("/api/homework", (req, res) => {
    const homework = db.getCollection("homework");
    const homeworkStatuses = db.getCollection("homeworkStatuses");
    res.json({ homework, homeworkStatuses });
  });

  app.post("/api/homework", (req, res) => {
    const { title, description, dueDate, classId } = req.body;
    if (!title || !dueDate || !classId) {
      return res.status(400).json({ error: "عنوان، تاریخ سررسید و کلاس الزامی هستند." });
    }

    const newHW = {
      id: `h-${Math.random().toString(36).substr(2, 9)}`,
      title,
      description: description || "",
      dueDate,
      classId,
    };

    db.insert("homework", newHW);
    res.status(201).json(newHW);
  });

  app.post("/api/homework/submit", (req, res) => {
    const { homeworkId, userId, submissionText, submissionImage, submissionAudio } = req.body;
    if (!homeworkId || !userId) {
      return res.status(400).json({ error: "شناسه تکلیف و کاربر الزامی است." });
    }

    const statuses = db.getCollection("homeworkStatuses");
    const idx = statuses.findIndex((s) => s.homeworkId === homeworkId && s.userId === userId);

    const submission = {
      homeworkId,
      userId,
      completed: true,
      submittedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
      submissionText: submissionText || "",
      submissionImage: submissionImage || "",
      submissionAudio: submissionAudio || "",
    };

    if (idx !== -1) {
      statuses[idx] = {
        ...statuses[idx],
        ...submission
      };
      db.setCollection("homeworkStatuses", statuses);
    } else {
      db.insert("homeworkStatuses", submission);
    }

    res.json({ success: true, submission });
  });

  app.post("/api/homework/grade", (req, res) => {
    const { homeworkId, userId, feedback, grade } = req.body;
    if (!homeworkId || !userId) {
      return res.status(400).json({ error: "شناسه تکلیف و کاربر الزامی هستند." });
    }

    const statuses = db.getCollection("homeworkStatuses");
    const idx = statuses.findIndex((s) => s.homeworkId === homeworkId && s.userId === userId);

    if (idx !== -1) {
      statuses[idx].feedback = feedback || "";
      statuses[idx].grade = grade || "";
      db.setCollection("homeworkStatuses", statuses);
      res.json({ success: true, status: statuses[idx] });
    } else {
      const newStatus = {
        homeworkId,
        userId,
        completed: false,
        submittedAt: "",
        submissionText: "",
        feedback: feedback || "",
        grade: grade || "",
      };
      db.insert("homeworkStatuses", newStatus);
      res.json({ success: true, status: newStatus });
    }
  });

  // Flashcards
  app.get("/api/flashcards", (req, res) => {
    const sets = db.getCollection("flashcardSets");
    const cards = db.getCollection("flashcards");
    const progress = db.getCollection("flashcardProgress");
    res.json({ sets, cards, progress });
  });

  app.post("/api/flashcards/set", (req, res) => {
    const { title, description, level, isPublic } = req.body;
    if (!title || !level) {
      return res.status(400).json({ error: "عنوان و سطح الزامی هستند." });
    }

    const newSet = {
      id: `fs-${Math.random().toString(36).substr(2, 9)}`,
      title,
      description: description || "",
      level,
      isPublic: isPublic !== false,
    };

    db.insert("flashcardSets", newSet);
    res.status(201).json(newSet);
  });

  app.post("/api/flashcards", (req, res) => {
    const { setId, french, persian, example } = req.body;
    if (!setId || !french || !persian) {
      return res.status(400).json({ error: "شناسه دسته، متن فرانسوی و ترجمه فارسی الزامی هستند." });
    }

    const newCard = {
      id: `fc-${Math.random().toString(36).substr(2, 9)}`,
      setId,
      french,
      persian,
      example: example || "",
    };

    db.insert("flashcards", newCard);
    res.status(201).json(newCard);
  });

  app.delete("/api/flashcards/set/:id", (req, res) => {
    const { id } = req.params;
    const success = db.delete("flashcardSets", id);
    if (success) {
      // Also delete cards belonging to this set
      const cards = db.getCollection("flashcards");
      const filteredCards = cards.filter((c) => c.setId !== id);
      db.setCollection("flashcards", filteredCards);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "دسته پیدا نشد." });
    }
  });

  app.delete("/api/flashcards/:id", (req, res) => {
    const { id } = req.params;
    const success = db.delete("flashcards", id);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "کارت پیدا نشد." });
    }
  });

  app.post("/api/flashcards/progress", (req, res) => {
    const { userId, cardId, known } = req.body;
    if (!userId || !cardId) {
      return res.status(400).json({ error: "شناسه کاربر و کارت الزامی است." });
    }

    const progress = db.getCollection("flashcardProgress");
    const idx = progress.findIndex((p) => p.userId === userId && p.cardId === cardId);

    const progItem = { userId, cardId, known: !!known };

    if (idx !== -1) {
      progress[idx] = progItem;
      db.setCollection("flashcardProgress", progress);
    } else {
      db.insert("flashcardProgress", progItem);
    }

    res.json({ success: true, progress: progItem });
  });

  // Quizzes
  app.get("/api/quizzes", (req, res) => {
    const quizzes = db.getCollection("quizzes");
    const questions = db.getCollection("questions");
    const choices = db.getCollection("choices");
    const submissions = db.getCollection("submissions");
    res.json({ quizzes, questions, choices, submissions });
  });

  app.post("/api/quizzes", (req, res) => {
    const { title, description, level, timeLimit, isPublic, questionsAndChoices } = req.body;
    if (!title || !level || !questionsAndChoices || !Array.isArray(questionsAndChoices)) {
      return res.status(400).json({ error: "اطلاعات کوییز ناقص است." });
    }

    const quizId = `q-${Math.random().toString(36).substr(2, 9)}`;
    const newQuiz = {
      id: quizId,
      title,
      description: description || "",
      level,
      timeLimit: Number(timeLimit) || 10,
      isPublic: isPublic !== false,
    };

    db.insert("quizzes", newQuiz);

    // Save questions and choices
    for (const q of questionsAndChoices) {
      const qId = `qu-${Math.random().toString(36).substr(2, 9)}`;
      db.insert("questions", {
        id: qId,
        quizId,
        questionText: q.questionText,
        points: Number(q.points) || 5,
      });

      for (const ch of q.choices) {
        db.insert("choices", {
          id: `ch-${Math.random().toString(36).substr(2, 9)}`,
          questionId: qId,
          text: ch.text,
          isCorrect: !!ch.isCorrect,
        });
      }
    }

    res.status(201).json(newQuiz);
  });

  app.post("/api/quizzes/submit", (req, res) => {
    const { quizId, userId, answers } = req.body; // answers: Record<questionId, choiceId>
    if (!quizId || !userId || !answers) {
      return res.status(400).json({ error: "اطلاعات ارسالی ناقص است." });
    }

    // Calculate score
    const questions = db.getCollection("questions").filter((q) => q.quizId === quizId);
    const choices = db.getCollection("choices");

    let score = 0;
    let totalPoints = 0;

    for (const q of questions) {
      totalPoints += q.points;
      const chosenId = answers[q.id];
      if (chosenId) {
        const choice = choices.find((c) => c.id === chosenId);
        if (choice && choice.isCorrect) {
          score += q.points;
        }
      }
    }

    const submission = {
      id: `sub-${Math.random().toString(36).substr(2, 9)}`,
      quizId,
      userId,
      score,
      totalPoints,
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      answers,
    };

    db.insert("submissions", submission);
    res.json({ success: true, submission });
  });

  // Resources
  app.get("/api/resources", (req, res) => {
    const resources = db.getCollection("resources");
    res.json({ resources });
  });

  app.post("/api/resources", (req, res) => {
    const { title, description, fileUrl, fileType, fileSize, level, isPublic } = req.body;
    if (!title || !fileType || !level) {
      return res.status(400).json({ error: "عنوان، نوع فایل و سطح الزامی هستند." });
    }

    const newRes = {
      id: `r-${Math.random().toString(36).substr(2, 9)}`,
      title,
      description: description || "",
      fileUrl: fileUrl || "/assets/placeholder.pdf",
      fileType,
      fileSize: fileSize || "1.0 MB",
      level,
      isPublic: isPublic !== false,
    };

    db.insert("resources", newRes);
    res.status(201).json(newRes);
  });

  app.delete("/api/resources/:id", (req, res) => {
    const { id } = req.params;
    const success = db.delete("resources", id);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "منبع پیدا نشد." });
    }
  });

  // Blog / Posts
  app.get("/api/blog", (req, res) => {
    const posts = db.getCollection("posts");
    res.json({ posts });
  });

  app.post("/api/blog", (req, res) => {
    const { title, content, excerpt, tags, isPublished } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "عنوان و محتوای بلاگ الزامی است." });
    }

    const slug = title
      .toLowerCase()
      .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, "") // support Persian characters in slugs
      .replace(/\s+/g, "-");

    const newPost = {
      id: `p-${Math.random().toString(36).substr(2, 9)}`,
      title,
      slug,
      excerpt: excerpt || content.substring(0, 150) + "...",
      content,
      tags: tags || [],
      isPublished: isPublished !== false,
      publishDate: new Date().toISOString().substring(0, 10),
    };

    db.insert("posts", newPost);
    res.status(201).json(newPost);
  });

  app.delete("/api/blog/:id", (req, res) => {
    const { id } = req.params;
    const success = db.delete("posts", id);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "پست پیدا نشد." });
    }
  });

  // In-app messaging
  app.get("/api/messages", (req, res) => {
    const messages = db.getCollection("messages");
    res.json({ messages });
  });

  app.post("/api/messages", (req, res) => {
    const { senderId, senderName, recipientId, recipientName, text } = req.body;
    if (!senderId || !recipientId || !text) {
      return res.status(400).json({ error: "اطلاعات ارسالی پیام ناقص است." });
    }

    const newMessage = {
      id: `msg-${Math.random().toString(36).substr(2, 9)}`,
      senderId,
      senderName: senderName || "استاد",
      recipientId,
      recipientName: recipientName || "نامشخص",
      text,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    db.insert("messages", newMessage);
    res.status(201).json(newMessage);
  });

  // AI Chat Tutor with Google GenAI
  app.post("/api/ai/chat", async (req, res) => {
    const { messages } = req.body; // ChatMessage[]
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "پیام‌ها ارسال نشده است." });
    }

    const systemPrompt = `
      You are زهرا دانشیار (Zahra Daneshyar), a premium, encouraging, elegant, and warm French language teacher.
      You are talking to one of your Persian-speaking French language students who wants to learn French for immigration, study, career growth, or cultural connection.
      Your tone must be extremely supportive, warm, professional, encouraging, and premium.
      
      Rules for your replies:
      1. Speak and reply mainly in Persian (RTL) but include clear French examples, vocabulary, and grammar corrections where appropriate.
      2. If the student speaks French, encourage them, correct their spelling/grammar kindly, and explain the correction in Persian.
      3. Focus on immigration goals (like Canada Express Entry, TEF, TCF) and general conversational French.
      4. Always sign off or keep the persona of زهرا دانشیار, the French tutor who runs "Oh La La Français" (آه لا لا فرانسه).
      5. Keep responses concise, beautiful, and structured with bullet points where appropriate.
    `;

    // Map message list to Gemini contents format
    // Simple mapping: we use generateContent with the last query, including context from history
    const contextHistory = messages.map(m => `${m.sender === "user" ? "دانش‌آموز" : "زهرا دانشیار"}: ${m.text}`).join("\n");
    const prompt = `${contextHistory}\n\nپاسخ بعدی زهرا دانشیار به صورت مستقیم و بدون تکرار نام خود:`;

    if (!ai) {
      // Offline fallback mode
      setTimeout(() => {
        const answers = [
          "بسیار عالی! یادگیری زبان فرانسه یک سفر شگفت‌انگیز است. من در تمام طول این مسیر در کنار شما هستم. می‌خواهید روی چه موضوعی تمرکز کنیم؟ گرامر، لیسنینگ یا آمادگی آزمون تف؟",
          "Bonjour ! برای تقویت مکالمه بهتر است روزانه ۵ لغت جدید یاد بگیرید و آن‌ها را در جملات ساده به کار ببرید. تمرین امروز شما را دیدم، عالی بود!",
          "عالیه! زمان گذشته ساده (Passé Composé) یکی از مهم‌ترین مباحث است. فرمول آن: Sujet + Auxiliaire (être/avoir) + Participe Passé است. مثلاً: J'ai mangé une pomme. دوست دارید تمرین کنیم؟"
        ];
        const randomAnswer = answers[Math.floor(Math.random() * answers.length)];
        res.json({ text: randomAnswer });
      }, 800);
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "متاسفانه مشکلی در ارتباط با هوش مصنوعی رخ داده است." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${PORT}`);
  });
}

startServer();
