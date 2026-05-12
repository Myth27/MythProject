
import React, { useEffect } from 'react';
import { 
  Trophy, 
  TrendingUp, 
  Clock, 
  BookOpen,
  ChevronRight,
  Calendar,
  Star,
  Award
} from 'lucide-react';
import { useAppStore } from '../store';

const Progress: React.FC = () => {
  const { courses, progress, achievements, fetchCourses, fetchAchievements, user, isAuthenticated } = useAppStore();

  useEffect(() => {
    fetchCourses();
    if (isAuthenticated) {
      fetchAchievements(user!.id);
    }
  }, [fetchCourses, fetchAchievements, isAuthenticated, user]);

  const totalStudyTime = Object.values(progress).reduce((sum, p) => sum + p.totalTime, 0);
  const totalWords = Object.values(progress).reduce((sum, p) => sum + p.wordsLearned, 0);
  const coursesStarted = Object.keys(progress).length;
  const totalLessonsCompleted = Object.values(progress).reduce((sum, p) => sum + p.completedLessons.length, 0);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    }
    return `${minutes}分钟`;
  };

  const stats = [
    {
      icon: <Clock className="h-6 w-6 text-blue-600" />,
      label: '学习时长',
      value: formatTime(totalStudyTime),
      color: 'from-blue-50 to-blue-100',
      textColor: 'text-blue-900'
    },
    {
      icon: <BookOpen className="h-6 w-6 text-green-600" />,
      label: '掌握单词',
      value: totalWords.toString(),
      color: 'from-green-50 to-green-100',
      textColor: 'text-green-900'
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-purple-600" />,
      label: '完成课程',
      value: totalLessonsCompleted.toString(),
      color: 'from-purple-50 to-purple-100',
      textColor: 'text-purple-900'
    },
    {
      icon: <Award className="h-6 w-6 text-amber-600" />,
      label: '获得成就',
      value: achievements.filter(a => a.unlocked).length.toString(),
      color: 'from-amber-50 to-amber-100',
      textColor: 'text-amber-900'
    }
  ];

  const weeklyData = [
    { day: '周一', minutes: 45 },
    { day: '周二', minutes: 60 },
    { day: '周三', minutes: 30 },
    { day: '周四', minutes: 90 },
    { day: '周五', minutes: 50 },
    { day: '周六', minutes: 120 },
    { day: '周日', minutes: 75 }
  ];

  const maxMinutes = Math.max(...weeklyData.map(d => d.minutes));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">学习进度</h1>
            <p className="text-blue-100">追踪你的语言学习之旅</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br ${stat.color} p-6 rounded-2xl shadow-sm`}
            >
              <div className="flex items-center justify-between mb-4">
                {stat.icon}
              </div>
              <p className={`text-3xl font-bold mb-1 ${stat.textColor}`}>{stat.value}</p>
              <p className="text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">本周学习</h2>
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
            <div className="flex items-end justify-between h-48 gap-2">
              {weeklyData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-blue-100 rounded-t-lg relative" style={{ height: '100%' }}>
                    <div
                      className="absolute bottom-0 w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-500"
                      style={{ height: `${(data.minutes / maxMinutes) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{data.day}</p>
                  <p className="text-xs text-gray-400">{data.minutes}m</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">课程进度</h2>
            <div className="space-y-4">
              {courses.slice(0, 4).map((course) => {
                const courseProgress = progress[course.id];
                const completionRate = course.lessons.length > 0 && courseProgress
                  ? Math.round((courseProgress.completedLessons.length / course.lessons.length) * 100)
                  : 0;

                return (
                  <div key={course.id} className="border border-gray-100 rounded-xl p-4 hover:border-blue-200 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">{course.title}</h3>
                        <p className="text-sm text-gray-500">{course.language}</p>
                      </div>
                      <span className="text-sm font-medium text-blue-800">{completionRate}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${completionRate}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">成就系统</h2>
            <span className="text-sm text-gray-500">
              {achievements.filter(a => a.unlocked).length}/{achievements.length} 已解锁
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-6 rounded-2xl border-2 transition-all ${
                  achievement.unlocked
                    ? 'border-amber-200 bg-amber-50'
                    : 'border-gray-100 bg-gray-50 opacity-60'
                }`}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 mx-auto ${
                  achievement.unlocked
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600'
                    : 'bg-gray-200'
                }`}>
                  <span className="text-2xl">{achievement.icon}</span>
                </div>
                <h3 className={`font-semibold text-center mb-1 ${
                  achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                }`}>{achievement.name}</h3>
                <p className="text-sm text-gray-500 text-center">{achievement.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Progress;

