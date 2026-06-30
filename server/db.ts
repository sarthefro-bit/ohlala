import fs from "fs";
import path from "path";
import crypto from "crypto";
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
  Post,
  Message,
} from "../src/types.js";

// Helper for ESM/CJS paths
const DB_FILE = process.env.DB_FILE_PATH || path.join(process.cwd(), "db.json");

interface DatabaseSchema {
  users: User[];
  classes: Class[];
  enrollments: Enrollment[];
  homework: Homework[];
  homeworkStatuses: HomeworkStatus[];
  flashcardSets: FlashcardSet[];
  flashcards: Flashcard[];
  flashcardProgress: FlashcardProgress[];
  quizzes: Quiz[];
  questions: Question[];
  choices: Choice[];
  submissions: QuizSubmission[];
  resources: Resource[];
  posts: Post[];
  messages: Message[];
}

// Salt for password hashing
const SALT = "ohlala_french_secret_salt_2026";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + SALT).digest("hex");
}

const DEFAULT_DB: DatabaseSchema = {
  users: [
    {
      id: "u-teacher",
      email: "teacher@ohlala.fr",
      password: hashPassword("teacher123"),
      name: "زهرا دانشیار",
      role: "teacher",
      active: true,
    },
    {
      id: "u-student",
      email: "student@ohlala.fr",
      password: hashPassword("student123"),
      name: "آرمین رضایی",
      role: "student",
      active: true,
      lessonPlan: "برنامه آمادگی آزمون TEF کانادا - سطح B2",
      classType: "group",
      sessionsCount: 3,
      groupName: "گروه آمادگی تف آلفا",
    },
    {
      id: "u-student2",
      email: "sara@ohlala.fr",
      password: hashPassword("sara123"),
      name: "سارا حسینی",
      role: "student",
      active: true,
      lessonPlan: "دوره جامع مکالمه صفر فرانسه - سطح A1",
      classType: "group",
      sessionsCount: 2,
      groupName: "گروه مقدماتی بتای فرانسه",
    }
  ],
  classes: [
    {
      id: "c-1",
      title: "آمادگی آزمون TEF/TCF کانادا (گروهی)",
      description: "کلاس ویژه تقویت مهارت‌های شنیداری و گفتاری برای متقاضیان مهاجرت به کانادا. تمرکز روی اصطلاحات پرکاربرد و تکنیک‌های آزمون.",
      level: "B2",
      type: "group",
      schedule: "یکشنبه‌ها و سه‌شنبه‌ها ساعت ۱۸:۳۰ تا ۲۰:۰۰",
      meetingLink: "https://meet.google.com/abc-defg-hij",
      active: true,
    },
    {
      id: "c-2",
      title: "دوره جامع مکالمه فرانسه از صفر (نیمه خصوصی)",
      description: "شروع آموزش زبان فرانسه از الفبا تا مکالمات روزمره. مناسب برای کسانی که هیچ پیش‌زمینه‌ای ندارند.",
      level: "A1",
      type: "semi-private",
      schedule: "شنبه‌ها و دوشنبه‌ها ساعت ۱۷:۰۰ تا ۱۸:۳۰",
      meetingLink: "https://meet.google.com/xyz-lmn-opq",
      active: true,
    },
    {
      id: "c-3",
      title: "کلاس خصوصی تقویت مکالمه و گرامر پیشرفته",
      description: "برنامه درسی کاملا شخصی‌سازی شده برای آمادگی مصاحبه کاری و تحصیل در فرانسه و سوئیس.",
      level: "C1",
      type: "private",
      schedule: "پنجشنبه‌ها ساعت ۱۰:۰۰ تا ۱۱:۳۰",
      meetingLink: "https://meet.google.com/prs-tuv-wxy",
      active: true,
    },
  ],
  enrollments: [
    { userId: "u-student", classId: "c-1" },
    { userId: "u-student", classId: "c-2" },
    { userId: "u-student2", classId: "c-2" },
  ],
  homework: [
    {
      id: "h-1",
      title: "تمرین توصیف یک خاطره مسافرت به فرانسه",
      description: "لطفاً متنی در حدود ۱۰۰ کلمه بنویسید و در آن از زمان گذشته ساده (Passé Composé) استفاده کنید. تجربیات خود را در سفر توصیف کنید.",
      dueDate: "2026-07-05",
      classId: "c-1",
    },
    {
      id: "h-2",
      title: "ضبط صدای معرفی خود به زبان فرانسه",
      description: "یک فایل صوتی ۲ دقیقه‌ای ضبط کنید و در آن خود، سن، شغل، و علایقتان را به فرانسوی معرفی کنید و در پنل بفرستید.",
      dueDate: "2026-07-08",
      classId: "c-2",
    },
    {
      id: "h-3",
      title: "حل تمرینات گرامر صفحه ۴۵ کتاب ادیتو",
      description: "سوالات ۱ تا ۵ بخش ضمایر مفعولی مستقیم و غیرمستقیم (COD / COI) را در دفتر خود حل کرده و آپلود کنید.",
      dueDate: "2026-07-10",
      classId: "c-2",
    },
  ],
  homeworkStatuses: [
    {
      homeworkId: "h-1",
      userId: "u-student",
      completed: true,
      submittedAt: "2026-06-29 14:30",
      submissionText: "L'été dernier, je suis allé à Paris avec ma famille. Nous avons visité la Tour Eiffel et le musée du Louvre. C'était incroyable!",
    },
    {
      homeworkId: "h-2",
      userId: "u-student",
      completed: false,
    }
  ],
  flashcardSets: [
    {
      id: "fs-1",
      title: "لغات ضروری و روزمره فرانسه (سطح مقدماتی)",
      description: "بیش از ۲۰ لغت فوق‌العاده کاربردی برای احوالپرسی، خرید، و کارهای روزانه در فرانسه.",
      level: "A1",
      isPublic: true,
    },
    {
      id: "fs-2",
      title: "اصطلاحات تخصصی آزمون مهاجرت کانادا (TEF Express)",
      description: "مجموعه اصطلاحات پرکاربرد بخش نوشتاری و گفتاری بخش مهاجرت به کبک و فدرال.",
      level: "B2",
      isPublic: true,
    },
  ],
  flashcards: [
    {
      id: "fc-1",
      setId: "fs-1",
      french: "Enchanté / Enchantée",
      persian: "از ملاقات شما خوشبختم / خوشحال شدم",
      example: "Enchanté de faire votre connaissance. (از آشنایی با شما خوشبختم.)",
    },
    {
      id: "fc-2",
      setId: "fs-1",
      french: "S'il vous plaît",
      persian: "لطفاً (محترمانه)",
      example: "Un café, s'il vous plaît. (یک قهوه، لطفاً.)",
    },
    {
      id: "fc-3",
      setId: "fs-1",
      french: "Où se trouve la gare ?",
      persian: "ایستگاه قطار کجاست؟",
      example: "Excusez-moi, où se trouve la gare ? (ببخشید، ایستگاه قطار کجاست؟)",
    },
    {
      id: "fc-4",
      setId: "fs-1",
      french: "Je ne comprends pas",
      persian: "من متوجه نمی‌شوم / نمی‌فهمم",
      example: "Désolé, je ne comprends pas le français. (متاسفم، من فرانسوی متوجه نمی‌شوم.)",
    },
    {
      id: "fc-5",
      setId: "fs-2",
      french: "Prendre des mesures",
      persian: "اقدام کردن / تدابیر اتخاذ کردن",
      example: "Le gouvernement doit prendre des mesures urgentes. (دولت باید اقدامات فوری انجام دهد.)",
    },
    {
      id: "fc-6",
      setId: "fs-2",
      french: "Atteindre un objectif",
      persian: "به یک هدف رسیدن",
      example: "J'espère atteindre mon objectif d'ici la fin de l'année. (امیدوارم تا پایان سال به هدفم برسم.)",
    },
  ],
  flashcardProgress: [
    { userId: "u-student", cardId: "fc-1", known: true },
    { userId: "u-student", cardId: "fc-2", known: true },
    { userId: "u-student", cardId: "fc-3", known: false },
  ],
  quizzes: [
    {
      id: "q-1",
      title: "آزمون ارزیابی گرامر حال ساده و گذشته استمراری",
      description: "یک کوییز ۱۰ دقیقه‌ای تستی برای سنجش میزان تسلط روی زمان‌های حال ساده (Présent) و گذشته استمراری (Imparfait).",
      level: "A2",
      timeLimit: 10,
      isPublic: true,
    },
    {
      id: "q-2",
      title: "کوییز درک مطلب و واژگان آزمون TEF کانادا",
      description: "شبیه‌ساز بخش خواندن آزمون TEF برای سطح متوسط به بالا.",
      level: "B2",
      timeLimit: 15,
      isPublic: true,
    },
  ],
  questions: [
    {
      id: "qu-1",
      quizId: "q-1",
      questionText: "کدام گزینه شکل درست فعل «faire» برای دوم شخص جمع (vous) در زمان حال ساده است؟",
      points: 5,
    },
    {
      id: "qu-2",
      quizId: "q-1",
      questionText: "کدام جمله در زمان گذشته استمراری (Imparfait) نوشته شده است؟",
      points: 5,
    },
    {
      id: "qu-3",
      quizId: "q-2",
      questionText: "معنی اصطلاح فرانسوی «faire la grasse matinée» چیست؟",
      points: 10,
    },
  ],
  choices: [
    { id: "ch-1", questionId: "qu-1", text: "vous faisez", isCorrect: false },
    { id: "ch-2", questionId: "qu-1", text: "vous faites", isCorrect: true },
    { id: "ch-3", questionId: "qu-1", text: "vous fassiez", isCorrect: false },
    { id: "ch-4", questionId: "qu-1", text: "vous ferez", isCorrect: false },

    { id: "ch-5", questionId: "qu-2", text: "Hier, j'ai mangé une pomme.", isCorrect: false },
    { id: "ch-6", questionId: "qu-2", text: "Quand j'étais petit, je jouais au football.", isCorrect: true },
    { id: "ch-7", questionId: "qu-2", text: "Je vais partir demain.", isCorrect: false },
    { id: "ch-8", questionId: "qu-2", text: "Je suis fatigué.", isCorrect: false },

    { id: "ch-9", questionId: "qu-3", text: "ورزش صبحگاهی کردن", isCorrect: false },
    { id: "ch-10", questionId: "qu-3", text: "تا دیروقت در رختخواب خوابیدن / تنبلی کردن در صبح", isCorrect: true },
    { id: "ch-11", questionId: "qu-3", text: "یک صبحانه سنگین و چرب خوردن", isCorrect: false },
  ],
  submissions: [
    {
      id: "sub-1",
      quizId: "q-1",
      userId: "u-student",
      score: 10,
      totalPoints: 10,
      date: "2026-06-28 16:15",
      answers: {
        "qu-1": "ch-2",
        "qu-2": "ch-6"
      }
    }
  ],
  resources: [
    {
      id: "r-1",
      title: "جزوه گرامر کامل ضمایر مفعولی (COD / COI) به زبان ساده",
      description: "فایل راهنمای عالی با مثال‌های فارسی و فرانسوی برای یادگیری دائم جایگاه ضمایر در جملات.",
      fileUrl: "/assets/grammar-cod-coi.pdf",
      fileType: "pdf",
      fileSize: "1.8 MB",
      level: "A2",
      isPublic: true,
    },
    {
      id: "r-2",
      title: "پادکست صوتی مکالمه در ایستگاه مترو پاریس",
      description: "فایل صوتی به همراه متن ترانسکریپت برای تمرین لیسنینگ و شبیه‌سازی مکالمات واقعی سفر.",
      fileUrl: "/assets/metro-conversation.mp3",
      fileType: "audio",
      fileSize: "4.2 MB",
      level: "A1",
      isPublic: true,
    },
    {
      id: "r-3",
      title: "لیست ۵۰ فعل پرکاربرد زبان فرانسه با صرف کامل",
      description: "یک منبع فوق‌العاده کاربردی برای مرور سریع صرف افعال گروه اول، دوم و سوم در زمان‌های اصلی.",
      fileUrl: "/assets/50-verbs-conjugation.pdf",
      fileType: "pdf",
      fileSize: "3.1 MB",
      level: "A1",
      isPublic: false,
    },
  ],
  posts: [
    {
      id: "p-1",
      title: "راهنمای جامع آزمون TEF Canada برای مهاجرت کاری و تحصیلی",
      slug: "tef-canada-comprehensive-guide",
      excerpt: "اگر قصد مهاجرت به کانادا را دارید، آزمون تف کانادا یکی از معتبرترین مدارکی است که می‌توانید ارائه دهید. در این مقاله به ساختار و رازهای موفقیت در آن می‌پردازیم.",
      content: `### چرا آزمون TEF Canada تا این حد مهم است؟

کشور کانادا به ویژه استان کبک و برنامه‌های اکسپرس انتری فدرال، برای زبان فرانسه امتیازات فوق‌العاده چشمگیری قائل می‌شوند. داشتن مدرک زبان فرانسه سطح B2 می‌تواند شانس پذیرش شما را تا چندین برابر افزایش دهد و امتیاز شما را در سیستم جامع رتبه‌بندی (CRS) به شدت بالا ببرد.

### بخش‌های مختلف آزمون تف کانادا:

۱. **درک مطلب شنیداری (Compréhension Orale):** شامل ۴۰ سوال تستی برای ارزیابی مهارت شنیدن مکالمات، اخبار و اطلاعیه‌ها.
۲. **درک مطلب نوشتاری (Compréhension Écrite):** شامل ۵۰ سوال تستی با هدف سنجش میزان درک متون اداری، خبری و مقالات علمی.
۳. **بیان شفاهی (Expression Orale):** شامل ۲ بخش تعاملی (تبلیغات و موضوع متقاعدکننده) با ممتحن برای ارزیابی روانی و دایره لغات شما.
۴. **بیان کتبی (Expression Écrite):** نوشتن دو متن (یک خبر کوتاه و یک مقاله استدلالی) برای ارزیابی توانایی نوشتار سازمان‌یافته.

### توصیه زهرا دانشیار برای موفقیت سریع در آزمون:
- روزانه حداقل ۳۰ دقیقه پادکست‌های فرانسوی گوش کنید.
- با ساختار آزمون آشنا شوید و نمونه سوالات سال‌های گذشته را بارها حل کنید.
- نوشتن اصولی را با استفاده از کانکتورهای منطقی (comme, bien que, en effet) تمرین کنید.`,
      tags: ["کانادا", "مهاجرت", "آزمون TEF"],
      isPublished: true,
      publishDate: "2026-06-25",
    },
    {
      id: "p-2",
      title: "تفاوت‌های کلیدی بین زمان گذشته ساده (Passé Composé) و گذشته استمراری (Imparfait)",
      slug: "passe-compose-vs-imparfait",
      excerpt: "یکی از بزرگ‌ترین چالش‌های زبان‌آموزان فارسی‌زبان، درک تفاوت و کاربرد همزمان این دو زمان گذشته در زبان فرانسه است. این مطلب را بخوانید تا برای همیشه یاد بگیرید.",
      content: `### گذشته استمراری (Imparfait) در مقابل گذشته ساده (Passé Composé)

بسیاری از دانش‌آموزان در انتخاب بین این دو زمان گیج می‌شوند. دلیل آن این است که ما در فارسی معادل‌های متفاوتی برای آن‌ها داریم، اما کاربرد دقیق آن‌ها در فرانسوی از قوانین مشخصی پیروی می‌کند:

#### ۱. چه زمانی از Imparfait استفاده می‌کنیم؟
- **توصیف هوا، مکان یا حالت روحی در گذشته:**
  *Ex: Il faisait beau, j'étais heureux. (هوا خوب بود، خوشحال بودم.)*
- **عادت‌های تکرارشونده در گذشته (معادل «می‌کردم» در فارسی):**
  *Ex: Quand j'étais jeune, je lisais beaucoup. (وقتی جوان بودم، خیلی مطالعه می‌کردم.)*
- **کارهای پس‌زمینه و ناتمام:**
  *Ex: Je dormais quand le téléphone a sonné. (داشتم می‌خوابیدم وقتی تلفن زنگ خورد.)*

#### ۲. چه زمانی از Passé Composé استفاده می‌کنیم؟
- **یک کار مشخص، تمام‌شده و با زمان معین:**
  *Ex: Hier, je suis allé au cinéma. (دیروز به سینما رفتم.)*
- **یک سری از کارهای متوالی پشت سر هم:**
  *Ex: Il est entré, il a pris son manteau, et il est parti. (او وارد شد، کتش را برداشت و رفت.)*
- **کاری که کار پس‌زمینه را قطع می‌کند:**
  *Ex: Pendant que je étudiais, mon ami m'a appelé. (در حالی که درس می‌خواندم، دوستم به من زنگ زد.)*`,
      tags: ["گرامر", "گذشته", "آموزش گرامر"],
      isPublished: true,
      publishDate: "2026-06-28",
    },
  ],
  messages: [
    {
      id: "msg-1",
      senderId: "u-teacher",
      senderName: "زهرا دانشیار",
      recipientId: "all",
      recipientName: "همه زبان‌آموزان",
      text: "سلام به همه زبان‌آموزان عزیز Oh La La Français! امیدوارم هفته عالی و پرانرژی رو شروع کرده باشید. لطفاً بخش کتابخانه و وبلاگ آموزشی رو هفتگی چک کنید.",
      timestamp: "2026-06-29 10:00"
    },
    {
      id: "msg-2",
      senderId: "u-teacher",
      senderName: "زهرا دانشیار",
      recipientId: "class:c-1",
      recipientName: "آمادگی آزمون TEF/TCF کانادا (گروهی)",
      text: "دوستان عزیز کلاس تف کانادا، تکلیف گرامری جدید در پنل قرار گرفت. لطفاً تا مهلت مقرر حتماً فایل متنی توصیف سفرتون رو ثبت کنید تا بتونم تصحیحش کنم.",
      timestamp: "2026-06-29 11:15"
    },
    {
      id: "msg-3",
      senderId: "u-teacher",
      senderName: "زهرا دانشیار",
      recipientId: "student:u-student",
      recipientName: "آرمین رضایی",
      text: "آرمین عزیز، تلفظ‌های بخش لغات ضروری شما عالی بود. بسیار ریتم زیبا و لهجه روانی داری. حتماً تمرینات مربوط به گذشته استمراری رو هم حل کن.",
      timestamp: "2026-06-29 14:45"
    }
  ],
};

class LocalDB {
  private data: DatabaseSchema;

  constructor() {
    this.data = { ...DEFAULT_DB };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(fileContent);
        // Make sure all required fields exist
        for (const key of Object.keys(DEFAULT_DB)) {
          if (!this.data[key as keyof DatabaseSchema]) {
            (this.data as any)[key] = (DEFAULT_DB as any)[key];
          }
        }
      } else {
        this.save();
      }
    } catch (e) {
      console.error("Error reading database file, using defaults:", e);
      this.data = { ...DEFAULT_DB };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Error writing to database file:", e);
    }
  }

  // Collection Accessors
  getCollection<K extends keyof DatabaseSchema>(collection: K): DatabaseSchema[K] {
    this.load();
    return this.data[collection];
  }

  setCollection<K extends keyof DatabaseSchema>(collection: K, value: DatabaseSchema[K]) {
    this.data[collection] = value;
    this.save();
  }

  // Helper CRUDs
  insert<K extends keyof DatabaseSchema>(collection: K, item: any): any {
    this.load();
    const items = this.data[collection] as any[];
    if (!item.id && !item.userId) {
      item.id = `${collection.substring(0, 2)}-${Math.random().toString(36).substr(2, 9)}`;
    }
    items.push(item);
    this.save();
    return item;
  }

  update<K extends keyof DatabaseSchema>(collection: K, id: string, fields: any): boolean {
    this.load();
    const items = this.data[collection] as any[];
    const idx = items.findIndex((i: any) => i.id === id);
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...fields };
      this.save();
      return true;
    }
    return false;
  }

  delete<K extends keyof DatabaseSchema>(collection: K, id: string): boolean {
    this.load();
    const items = this.data[collection] as any[];
    const initialLen = items.length;
    this.data[collection] = items.filter((i: any) => i.id !== id) as any;
    this.save();
    return this.data[collection].length < initialLen;
  }
}

export const db = new LocalDB();
