import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  BookOpen,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { useAppStore } from '../store';
import { Course, Lesson } from '../types';

const CoursesPage: React.FC = () => {
  const { courses, fetchCourses, progress, setCurrentCourse, setCurrentLesson } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const languages = ['all', 'English', 'Japanese', 'Korean'];
  const levels = ['all', 'beginner', 'intermediate', 'advanced'];

  const getLanguageLabel = (lang: string) => {
    const labels: Record<string, string> = {
      all: '全部',
      English: '英语',
      Japanese: '日语',
      Korean: '韩语'
    };
    return labels[lang] || lang;
  };

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      all: '全部',
      beginner: '初级',
      intermediate: '中级',
      advanced: '高级'
    };
    return labels[level] || level;
  };

  const getLessonTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      vocabulary: '单词记忆',
      grammar: '语法练习',
      speaking: '口语跟读',
      listening: '听力训练'
    };
    return labels[type] || type;
  };

  const filteredCourses = courses.filter((course: Course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLanguage = selectedLanguage === 'all' || course.language === selectedLanguage;
    const matchesLevel = selectedLevel === 'all' || course.level === selectedLevel;
    return matchesSearch && matchesLanguage && matchesLevel;
  });

  const startLesson = (course: Course, lesson: Lesson) => {
    setCurrentCourse(course);
    setCurrentLesson(lesson);
  };

  if (selectedCourse) {
    const courseProgress = progress[selectedCourse.id];
    const completedLessons = courseProgress?.completedLessons || [];

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <button
              onClick={() => setSelectedCourse(null)}
              className="inline-flex items-center text-blue-200 hover:text-white mb-6 transition-colors"
            >
              <ChevronRight className="h-5 w-5 rotate-180 mr-2" />
              返回课程列表
            </button>
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="flex-1">
                <div className="flex gap-3 mb-4">
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                    {getLanguageLabel(selectedCourse.language)}
                  </span>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                    {getLevelLabel(selectedCourse.level)}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">{selectedCourse.title}</h1>
                <p className="text-xl text-blue-100 mb-6">{selectedCourse.description}</p>
                {selectedCourse.lessons.length > 0 && (
                  <button
                    onClick={() => startLesson(selectedCourse, selectedCourse.lessons[0])}
                    className="inline-flex items-center px-8 py-4 bg-white text-blue-800 font-semibold rounded-xl hover:bg-blue-50 transition-all transform hover:scale-105 shadow-lg"
                  >
                    开始学习
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </button>
                )}
              </div>
              <div className="lg:w-80">
                <img
                  src={selectedCourse.image}
                  alt={selectedCourse.title}
                  className="w-full h-48 object-cover rounded-xl shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">课程内容</h2>
              <div className="space-y-4">
                {selectedCourse.lessons.map((lesson: Lesson, index: number) => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  return (
                    <div
                      key={lesson.id}
                      className={`bg-white rounded-xl p-6 shadow-sm border transition-all ${
                        isCompleted ? 'border-green-200 bg-green-50' : 'border-gray-100 hover:border-blue-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isCompleted ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              <span className="font-semibold">{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className={`font-semibold ${isCompleted ? 'text-green-800' : 'text-gray-900'}`}>
                                {lesson.title}
                              </h3>
                              <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">
                                {getLessonTypeLabel(lesson.type)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => startLesson(selectedCourse, lesson)}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            isCompleted
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-blue-800 text-white hover:bg-blue-700'
                          }`}
                        >
                          {isCompleted ? '复习' : '开始'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6">
              {courseProgress && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">学习进度</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">完成度</span>
                        <span className="font-medium text-blue-800">
                          {Math.round(completedLessons.length / selectedCourse.lessons.length * 100)}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                          style={{ width: `${Math.round(completedLessons.length / selectedCourse.lessons.length * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{completedLessons.length}</p>
                        <p className="text-sm text-gray-600">已完成课程</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{courseProgress.wordsLearned}</p>
                        <p className="text-sm text-gray-600">掌握单词</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">课程信息</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">语言</span>
                    <span className="font-medium">{getLanguageLabel(selectedCourse.language)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">难度</span>
                    <span className="font-medium">{getLevelLabel(selectedCourse.level)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">课时</span>
                    <span className="font-medium">{selectedCourse.lessons.length} 课</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">课程中心</h1>
          <p className="text-gray-600">探索各种语言课程，开启你的学习之旅</p>
        </div>
      </div>

      <div className="bg-white border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索课程..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>{getLanguageLabel(lang)}</option>
                ))}
              </select>
            </div>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {levels.map((level) => (
                <option key={level} value={level}>{getLevelLabel(level)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredCourses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">没有找到课程</h3>
            <p className="text-gray-600">尝试调整筛选条件</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course: Course) => {
              const courseProgress = progress[course.id];
              const completionRate = course.lessons.length > 0 && courseProgress
                ? Math.round((courseProgress.completedLessons.length / course.lessons.length) * 100)
                : 0;

              return (
                <div
                  key={course.id}
                  onClick={() => setSelectedCourse(course)}
                  className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-xl transition-all transform hover:-translate-y-2 cursor-pointer group"
                >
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
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-500">{course.lessons.length} 课时</span>
                      {courseProgress && (
                        <span className="text-sm font-medium text-blue-800">{completionRate}% 完成</span>
                      )}
                    </div>
                    {courseProgress && (
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                          style={{ width: `${completionRate}%` }}
                        />
                      </div>
                    )}
                    <button className="w-full py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                      {courseProgress ? '继续学习' : '开始学习'}
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesPage;
