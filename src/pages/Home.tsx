import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Brain, 
  MessageCircle, 
  Headphones,
  ArrowRight,
  TrendingUp,
  Clock,
  Award
} from 'lucide-react';
import { useAppStore } from '../store';
import { Course } from '../types';

const Home: React.FC = () => {
  const { courses, fetchCourses, isAuthenticated, progress, user } = useAppStore();

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const featuredCourses = courses.slice(0, 3);

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      beginner: '初级',
      intermediate: '中级',
      advanced: '高级'
    };
    return labels[level] || level;
  };

  const getLanguageLabel = (lang: string) => {
    const labels: Record<string, string> = {
      English: '英语',
      Japanese: '日语',
      Korean: '韩语'
    };
    return labels[lang] || lang;
  };

  const totalStudyTime = Object.values(progress).reduce((sum, p) => sum + p.totalTime, 0);
  const totalWords = Object.values(progress).reduce((sum, p) => sum + p.wordsLearned, 0);
  const coursesStarted = Object.keys(progress).length;

  const features = [
    { icon: BookOpen, title: '分级课程', description: '从入门到精通，系统学习语言知识' },
    { icon: Brain, title: '单词记忆', description: '科学记忆法，高效掌握词汇' },
    { icon: MessageCircle, title: '口语练习', description: '智能跟读，提升口语能力' },
    { icon: Headphones, title: '听力训练', description: '真实语境，培养听力理解' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              开启你的语言学习之旅
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              沉浸式学习体验，让你轻松掌握英语、日语、韩语等多种语言
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/courses"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-800 font-semibold rounded-xl hover:bg-blue-50 transition-all transform hover:scale-105 shadow-lg"
              >
                开始学习
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-blue-800 transition-all"
                >
                  免费注册
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {isAuthenticated && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <Clock className="h-8 w-8 text-blue-600" />
                  <span className="text-2xl font-bold text-blue-800">Lv.{user?.level}</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{Math.floor(totalStudyTime / 60)}</p>
                <p className="text-gray-600">学习分钟</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{totalWords}</p>
                <p className="text-gray-600">掌握单词</p>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <Award className="h-8 w-8 text-amber-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{coursesStarted}</p>
                <p className="text-gray-600">课程进度</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">为什么选择我们</h2>
            <p className="text-xl text-gray-600">全方位的语言学习体验</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-lg transition-all transform hover:-translate-y-1"
              >
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="h-7 w-7 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">精选课程</h2>
              <p className="text-gray-600">开始你的语言学习之旅</p>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center text-blue-800 font-semibold hover:text-blue-700"
            >
              查看全部
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCourses.map((course: Course) => {
              const courseProgress = progress[course.id];
              const completionRate = course.lessons.length > 0
                ? Math.round((courseProgress?.completedLessons.length || 0) / course.lessons.length * 100)
                : 0;

              return (
                <Link
                  key={course.id}
                  to="/courses"
                  className="group"
                >
                  <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-xl transition-all transform hover:-translate-y-2">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-gray-800">
                          {getLanguageLabel(course.language)}
                        </span>
                        <span className="px-3 py-1 bg-blue-600/90 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                          {getLevelLabel(course.level)}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-800 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
                      {courseProgress && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">学习进度</span>
                            <span className="font-medium text-blue-800">{completionRate}%</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                              style={{ width: `${completionRate}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            准备好开始学习了吗？
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            加入我们，和数百万学习者一起进步
          </p>
          <Link
            to={isAuthenticated ? "/courses" : "/register"}
            className="inline-flex items-center px-8 py-4 bg-white text-blue-800 font-semibold rounded-xl hover:bg-blue-50 transition-all transform hover:scale-105 shadow-lg"
          >
            {isAuthenticated ? "继续学习" : "立即开始"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
