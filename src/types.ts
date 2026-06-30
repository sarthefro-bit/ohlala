/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "teacher" | "student";

export interface User {
  id: string;
  email: string;
  password?: string; // Stored hashed on server, omitted on client
  name: string;
  role: UserRole;
  active?: boolean;
  lessonPlan?: string;
  classType?: "private" | "group";
  sessionsCount?: number;
  groupName?: string;
  learnerType?: "new" | "existing";
  trialClassTime?: string;
  bio?: string;
  avatarUrl?: string;
  paymentReminder?: string;
}

export interface Class {
  id: string;
  title: string;
  description: string;
  level: string; // e.g., "A1", "A2", "B1", "B2", "C1", "C2"
  type: "private" | "semi-private" | "group";
  schedule: string; // e.g., "شنبه‌ها و دوشنبه‌ها ساعت ۱۸:۰۰"
  meetingLink: string;
  active: boolean;
  price?: number;
  isBooking?: boolean;
  createdByStudentId?: string;
}

export interface Enrollment {
  userId: string;
  classId: string;
}

export interface Homework {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  classId: string;
}

export interface HomeworkStatus {
  homeworkId: string;
  userId: string;
  completed: boolean;
  submittedAt?: string;
  submissionText?: string;
  feedback?: string;
  grade?: string;
  submissionImage?: string;
  submissionAudio?: string;
}

export interface FlashcardSet {
  id: string;
  title: string;
  description: string;
  level: string;
  isPublic: boolean;
}

export interface Flashcard {
  id: string;
  setId: string;
  french: string;
  persian: string;
  example: string; // French example sentence with Persian translation
}

export interface FlashcardProgress {
  userId: string;
  cardId: string;
  known: boolean;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  level: string;
  timeLimit: number; // in minutes
  isPublic: boolean;
}

export interface Question {
  id: string;
  quizId: string;
  questionText: string;
  points: number;
}

export interface Choice {
  id: string;
  questionId: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  totalPoints: number;
  date: string; // YYYY-MM-DD HH:mm
  answers: Record<string, string>; // questionId -> choiceId
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  fileUrl: string; // Mock or actual url
  fileType: "pdf" | "audio" | "link";
  fileSize?: string; // e.g. "2.4 MB"
  level: string;
  isPublic: boolean;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  isPublished: boolean;
  publishDate: string; // YYYY-MM-DD
}

// Global Chat API Types
export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string; // "all" | "class:classId" | "student:userId"
  recipientName: string;
  text: string;
  timestamp: string; // YYYY-MM-DD HH:mm
}
