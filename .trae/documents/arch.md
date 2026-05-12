
## 1. Architecture Design
```mermaid
graph TD
    A[Frontend React] -->|API Calls| B[Backend Express]
    B -->|Database| C[(Supabase PostgreSQL)]
    A -->|Auth| C
    B -->|Auth| C
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + tailwindcss@3 + vite + react-router-dom + zustand
- Initialization Tool: vite-init with react-express-ts template
- Backend: Express@4 + TypeScript
- Database: Supabase (PostgreSQL)
- Authentication: Supabase Auth

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | 首页 - 课程推荐和学习概览 |
| /courses | 课程页面 - 分级课程列表 |
| /learn/:courseId | 学习页面 - 互动学习模块 |
| /progress | 进度页面 - 学习统计和成就 |
| /community | 社区页面 - 交流讨论 |
| /profile | 个人中心 - 用户信息 |
| /login | 登录页面 |
| /register | 注册页面 |

## 4. API Definitions
### 4.1 Type Definitions
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  level: number;
  experience: number;
}

interface Course {
  id: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  description: string;
  image: string;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  content: any;
}

interface Progress {
  userId: string;
  courseId: string;
  completedLessons: string[];
  totalTime: number;
  wordsLearned: number;
  lastStudied: Date;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

interface Post {
  id: string;
  userId: string;
  userName: string;
  content: string;
  likes: number;
  comments: Comment[];
  createdAt: Date;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: Date;
}
```

### 4.2 API Endpoints
```typescript
// Auth
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout

// Courses
GET /api/courses
GET /api/courses/:id

// Progress
GET /api/progress/:userId
PUT /api/progress/:userId

// Achievements
GET /api/achievements/:userId

// Community
GET /api/posts
POST /api/posts
POST /api/posts/:id/like
POST /api/posts/:id/comments
```

## 5. Data Model
### 5.1 Data Model Definition
```mermaid
erDiagram
    USERS ||--o{ PROGRESS : has
    USERS ||--o{ ACHIEVEMENTS : earns
    USERS ||--o{ POSTS : creates
    USERS ||--o{ COMMENTS : writes
    COURSES ||--o{ PROGRESS : tracks
    COURSES ||--o{ LESSONS : contains
    POSTS ||--o{ COMMENTS : has

    USERS {
        string id PK
        string email
        string name
        string avatar
        int level
        int experience
        timestamp created_at
    }

    COURSES {
        string id PK
        string language
        string level
        string title
        string description
        string image
        timestamp created_at
    }

    LESSONS {
        string id PK
        string course_id FK
        string title
        string type
        json content
        int order
    }

    PROGRESS {
        string id PK
        string user_id FK
        string course_id FK
        string[] completed_lessons
        int total_time
        int words_learned
        timestamp last_studied
    }

    ACHIEVEMENTS {
        string id PK
        string user_id FK
        string name
        string description
        string icon
        boolean unlocked
        timestamp unlocked_at
    }

    POSTS {
        string id PK
        string user_id FK
        string user_name
        string content
        int likes
        timestamp created_at
    }

    COMMENTS {
        string id PK
        string post_id FK
        string user_id FK
        string user_name
        string content
        timestamp created_at
    }
```

### 5.2 Data Definition Language
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT,
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Courses table
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    language TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    title TEXT NOT NULL,
    description TEXT,
    image TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons table
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('vocabulary', 'grammar', 'speaking', 'listening')),
    content JSONB,
    "order" INTEGER NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Progress table
CREATE TABLE progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    course_id UUID NOT NULL,
    completed_lessons UUID[] DEFAULT '{}',
    total_time INTEGER DEFAULT 0,
    words_learned INTEGER DEFAULT 0,
    last_studied TIMESTAMPTZ,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id),
    UNIQUE(user_id, course_id)
);

-- Achievements table
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    unlocked BOOLEAN DEFAULT false,
    unlocked_at TIMESTAMPTZ,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Posts table
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    user_name TEXT NOT NULL,
    content TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Comments table
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL,
    user_id UUID NOT NULL,
    user_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (post_id) REFERENCES posts(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own data" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Courses are viewable by everyone" ON courses FOR SELECT USING (true);

CREATE POLICY "Lessons are viewable by everyone" ON lessons FOR SELECT USING (true);

CREATE POLICY "Users can view their own progress" ON progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own progress" ON progress FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own achievements" ON achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own achievements" ON achievements FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Posts are viewable by everyone" ON posts FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own posts" ON posts FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
CREATE POLICY "Users can create comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT ON courses TO anon;
GRANT SELECT ON lessons TO anon;
GRANT SELECT ON posts TO anon;
GRANT SELECT ON comments TO anon;

GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON progress TO authenticated;
GRANT ALL PRIVILEGES ON achievements TO authenticated;
GRANT ALL PRIVILEGES ON posts TO authenticated;
GRANT ALL PRIVILEGES ON comments TO authenticated;
GRANT SELECT, INSERT, UPDATE ON courses TO authenticated;
GRANT SELECT, INSERT, UPDATE ON lessons TO authenticated;

-- Insert sample courses
INSERT INTO courses (language, level, title, description, image) VALUES
('English', 'beginner', '英语入门', '从零开始学习英语基础', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800'),
('English', 'intermediate', '英语进阶', '提升英语听说读写能力', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800'),
('English', 'advanced', '英语精通', '高级英语表达与应用', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800'),
('Japanese', 'beginner', '日语入门', '五十音图与基础语法', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800'),
('Japanese', 'intermediate', '日语进阶', '日语会话与阅读', 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=800'),
('Korean', 'beginner', '韩语入门', '韩文字母与基础表达', 'https://images.unsplash.com/photo-1538485399081-7191377e8241?w=800');

-- Insert sample lessons
INSERT INTO lessons (course_id, title, type, content, "order") VALUES
((SELECT id FROM courses WHERE title = '英语入门'), '基础问候', 'vocabulary', '{"words": [{"word": "Hello", "meaning": "你好", "example": "Hello, nice to meet you!"}, {"word": "Goodbye", "meaning": "再见", "example": "Goodbye, see you tomorrow!"}]}', 1),
((SELECT id FROM courses WHERE title = '英语入门'), '自我介绍', 'grammar', '{"exercises": [{"question": "I ___ a student.", "options": ["am", "is", "are"], "answer": "am"}]}', 2);
```
