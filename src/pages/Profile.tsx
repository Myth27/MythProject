
import React from 'react';
import { 
  User, 
  Settings, 
  LogOut, 
  BookOpen,
  Trophy,
  Mail,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { useAppStore } from '../store';
import { Link } from 'react-router-dom';

const Profile: React.FC = () => {
  const { user, logout, isAuthenticated } = useAppStore();

  const menuItems = [
    { icon: <BookOpen className="h-5 w-5" />, label: '我的课程', path: '/courses' },
    { icon: <Trophy className="h-5 w-5" />, label: '学习进度', path: '/progress' },
    { icon: <Settings className="h-5 w-5" />, label: '设置' },
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-4">请先登录</h2>
          <div className="flex gap-4 justify-center">
            <Link
              to="/login"
              className="px-6 py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
            >
              登录
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              注册
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <span className="text-4xl font-bold">{user?.name.charAt(0).toUpperCase()}</span>
            </div>
            <h1 className="text-2xl font-bold mb-2">{user?.name}</h1>
            <p className="text-blue-100 mb-4">{user?.email}</p>
            <div className="flex items-center justify-center gap-2 bg-white/10 rounded-full px-4 py-2">
              <Trophy className="h-4 w-4" />
              <span className="font-medium">等级 {user?.level}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">7</p>
            <p className="text-gray-500 text-sm">学习天数</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">24</p>
            <p className="text-gray-500 text-sm">已完成课程</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">156</p>
            <p className="text-gray-500 text-sm">掌握单词</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-8">
          {menuItems.map((item, index) => (
            <Link
              key={index}
              to={item.path || '#'}
              className="flex items-center justify-between p-6 border-b border-gray-100 hover:bg-gray-50 transition-colors last:border-b-0"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  {item.icon}
                </div>
                <span className="font-medium text-gray-900">{item.label}</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">账户信息</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <span className="text-gray-600">邮箱</span>
              </div>
              <span className="text-gray-900">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-gray-600">注册时间</span>
              </div>
              <span className="text-gray-900">2024年1月</span>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-3 p-6 bg-white rounded-2xl shadow-sm hover:bg-red-50 transition-colors text-red-600"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">退出登录</span>
        </button>
      </div>
    </div>
  );
};

export default Profile;

