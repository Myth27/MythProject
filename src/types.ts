
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  level: number;
  experience: number;
}

export interface Course {
  id: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  description: string;
  image: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  content: any;
  order: number;
}

export interface Progress {
  userId: string;
  courseId: string;
  completedLessons: string[];
  totalTime: number;
  wordsLearned: number;
  lastStudied: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  content: string;
  likes: number;
  comments: Comment[];
  createdAt: Date;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: Date;
}
