
import { create } from 'zustand';
import { User, Course, Progress, Achievement, Post, Lesson } from './types';

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  courses: Course[];
  progress: Record<string, Progress>;
  achievements: Achievement[];
  posts: Post[];
  currentCourse: Course | null;
  currentLesson: Lesson | null;
  
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  fetchCourses: () => Promise<void>;
  fetchProgress: (userId: string) => Promise<void>;
  fetchAchievements: (userId: string) => Promise<void>;
  fetchPosts: () => Promise<void>;
  setCurrentCourse: (course: Course | null) => void;
  setCurrentLesson: (lesson: Lesson | null) => void;
  updateProgress: (courseId: string, lessonId: string, wordsLearned?: number) => Promise<void>;
  addPost: (content: string) => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  addComment: (postId: string, content: string) => Promise<void>;
}

// Mock data for demonstration
const mockCourses: Course[] = [
  {
    id: '1',
    language: 'English',
    level: 'beginner',
    title: '英语入门',
    description: '从零开始学习英语基础，掌握日常用语和基础语法',
    image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800',
    lessons: [
      {
        id: 'l1',
        title: '基础问候',
        type: 'vocabulary',
        order: 1,
        content: {
          words: [
            { word: 'Hello', meaning: '你好', example: 'Hello, nice to meet you!' },
            { word: 'Goodbye', meaning: '再见', example: 'Goodbye, see you tomorrow!' },
            { word: 'Thank you', meaning: '谢谢', example: 'Thank you very much!' },
            { word: 'Please', meaning: '请', example: 'Please, sit down.' },
          ]
        }
      },
      {
        id: 'l2',
        title: '自我介绍',
        type: 'grammar',
        order: 2,
        content: {
          exercises: [
            { question: 'I ___ a student.', options: ['am', 'is', 'are'], answer: 'am' },
            { question: 'She ___ from Japan.', options: ['come', 'comes', 'coming'], answer: 'comes' },
          ]
        }
      },
      {
        id: 'l3',
        title: '数字与时间',
        type: 'vocabulary',
        order: 3,
        content: {
          words: [
            { word: 'One', meaning: '一', example: 'I have one apple.' },
            { word: 'Two', meaning: '二', example: 'There are two books.' },
            { word: 'Three', meaning: '三', example: 'Three people are here.' },
          ]
        }
      }
    ]
  },
  {
    id: '2',
    language: 'English',
    level: 'intermediate',
    title: '英语进阶',
    description: '提升英语听说读写能力，学习更复杂的语法和词汇',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
    lessons: [
      {
        id: 'l4',
        title: '过去时态',
        type: 'grammar',
        order: 1,
        content: {
          exercises: [
            { question: 'I ___ to the park yesterday.', options: ['go', 'went', 'gone'], answer: 'went' },
          ]
        }
      }
    ]
  },
  {
    id: '3',
    language: 'English',
    level: 'advanced',
    title: '英语精通',
    description: '高级英语表达与应用，掌握专业词汇和复杂句式',
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800',
    lessons: []
  },
  {
    id: '4',
    language: 'Japanese',
    level: 'beginner',
    title: '日语入门',
    description: '学习五十音图与基础语法，开启日语学习之旅',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
    lessons: [
      {
        id: 'l5',
        title: '五十音图（上）',
        type: 'vocabulary',
        order: 1,
        content: {
          words: [
            { word: 'あ', meaning: 'a', example: 'ありがとう (谢谢)' },
            { word: 'い', meaning: 'i', example: 'いえ (家)' },
            { word: 'う', meaning: 'u', example: 'うみ (海)' },
          ]
        }
      }
    ]
  },
  {
    id: '5',
    language: 'Japanese',
    level: 'intermediate',
    title: '日语进阶',
    description: '日语会话与阅读训练，提升实际应用能力',
    image: 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=800',
    lessons: []
  },
  {
    id: '6',
    language: 'Korean',
    level: 'beginner',
    title: '韩语入门',
    description: '学习韩文字母与基础表达，感受韩流文化',
    image: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?w=800',
    lessons: [
      {
        id: 'l6',
        title: '韩文字母',
        type: 'vocabulary',
        order: 1,
        content: {
          words: [
            { word: '안녕', meaning: '你好', example: '안녕하세요!' },
            { word: '감사', meaning: '感谢', example: '감사합니다!' },
          ]
        }
      }
    ]
  }
];

const mockAchievements: Achievement[] = [
  { id: 'a1', name: '初学者', description: '完成第一节课', icon: '🎓', unlocked: false },
  { id: 'a2', name: '学习达人', description: '连续学习7天', icon: '🔥', unlocked: false },
  { id: 'a3', name: '词汇大师', description: '掌握100个单词', icon: '📚', unlocked: false },
  { id: 'a4', name: '社交新星', description: '在社区发布第一条帖子', icon: '💬', unlocked: false },
];

const mockPosts: Post[] = [
  {
    id: 'p1',
    userId: 'u1',
    userName: '学习者小明',
    content: '今天开始学习英语，感觉很有趣！大家一起加油！💪',
    likes: 12,
    comments: [
      { id: 'c1', userId: 'u2', userName: '日语爱好者', content: '加油！一起学习！', createdAt: new Date() }
    ],
    createdAt: new Date(Date.now() - 86400000)
  },
  {
    id: 'p2',
    userId: 'u3',
    userName: '韩语达人',
    content: '分享一下我学习韩语的经验：多看韩剧真的很有帮助！',
    likes: 28,
    comments: [],
    createdAt: new Date(Date.now() - 172800000)
  }
];

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  courses: [],
  progress: {},
  achievements: [],
  posts: [],
  currentCourse: null,
  currentLesson: null,

  login: async (email: string, password: string) => {
    const mockUser: User = {
      id: 'u1',
      email,
      name: email.split('@')[0],
      level: 1,
      experience: 0
    };
    set({ user: mockUser, isAuthenticated: true });
  },

  register: async (email: string, password: string, name: string) => {
    const mockUser: User = {
      id: 'u' + Date.now(),
      email,
      name,
      level: 1,
      experience: 0
    };
    set({ user: mockUser, isAuthenticated: true });
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },

  fetchCourses: async () => {
    set({ courses: mockCourses });
  },

  fetchProgress: async (userId: string) => {
    set({ 
      progress: {
        '1': {
          userId,
          courseId: '1',
          completedLessons: ['l1'],
          totalTime: 1200,
          wordsLearned: 4,
          lastStudied: new Date()
        }
      }
    });
  },

  fetchAchievements: async (userId: string) => {
    set({ achievements: mockAchievements });
  },

  fetchPosts: async () => {
    set({ posts: mockPosts });
  },

  setCurrentCourse: (course: Course | null) => {
    set({ currentCourse: course });
  },

  setCurrentLesson: (lesson: Lesson | null) => {
    set({ currentLesson: lesson });
  },

  updateProgress: async (courseId: string, lessonId: string, wordsLearned: number = 0) => {
    const { progress, user } = get();
    if (!user) return;
    
    const currentProgress = progress[courseId] || {
      userId: user.id,
      courseId,
      completedLessons: [],
      totalTime: 0,
      wordsLearned: 0,
      lastStudied: new Date()
    };

    const newProgress = {
      ...currentProgress,
      completedLessons: [...new Set([...currentProgress.completedLessons, lessonId])],
      totalTime: currentProgress.totalTime + 300,
      wordsLearned: currentProgress.wordsLearned + wordsLearned,
      lastStudied: new Date()
    };

    set({ 
      progress: { ...progress, [courseId]: newProgress }
    });
  },

  addPost: async (content: string) => {
    const { user, posts } = get();
    if (!user) return;
    
    const newPost: Post = {
      id: 'p' + Date.now(),
      userId: user.id,
      userName: user.name,
      content,
      likes: 0,
      comments: [],
      createdAt: new Date()
    };
    
    set({ posts: [newPost, ...posts] });
  },

  likePost: async (postId: string) => {
    const { posts } = get();
    set({
      posts: posts.map(post => 
        post.id === postId ? { ...post, likes: post.likes + 1 } : post
      )
    });
  },

  addComment: async (postId: string, content: string) => {
    const { user, posts } = get();
    if (!user) return;
    
    const newComment: any = {
      id: 'c' + Date.now(),
      userId: user.id,
      userName: user.name,
      content,
      createdAt: new Date()
    };
    
    set({
      posts: posts.map(post => 
        post.id === postId 
          ? { ...post, comments: [...post.comments, newComment] } 
          : post
      )
    });
  }
}));

