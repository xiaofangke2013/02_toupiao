import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import type { Poll } from '../types';
import { Link } from 'react-router-dom';
import { Trash2, Edit2, Check, X } from 'lucide-react';

const Profile = () => {
  const { user, login } = useAuth();
  
  // Profile state
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  // Polls state
  const [myPolls, setMyPolls] = useState<Poll[]>([]);
  const [loadingPolls, setLoadingPolls] = useState(true);
  const [pollsError, setPollsError] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
      fetchMyPolls();
    }
  }, [user]);

  const fetchMyPolls = async () => {
    if (!user) return;
    try {
      setLoadingPolls(true);
      // Filter polls by creator ID
      const { data } = await api.get(`/polls?creator=${user._id}`);
      setMyPolls(data);
    } catch (err) {
      setPollsError('Failed to fetch your polls');
    } finally {
      setLoadingPolls(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage({ type: '', text: '' });

    if (password && password !== confirmPassword) {
      setProfileMessage({ type: 'error', text: '两次密码不一致' });
      return;
    }

    try {
      const { data } = await api.put('/auth/profile', {
        username,
        email,
        password: password || undefined,
      });
      
      login(data); // Update user in context and local storage
      setProfileMessage({ type: 'success', text: '个人资料更新成功' });
      setIsEditing(false);
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setProfileMessage({ 
        type: 'error', 
        text: err.response?.data?.message || '更新失败' 
      });
    }
  };

  const handleDeletePoll = async (id: string) => {
    if (!window.confirm('确定要删除这个投票吗？此操作无法撤销。')) {
      return;
    }

    try {
      await api.delete(`/polls/${id}`);
      setMyPolls(myPolls.filter(poll => poll._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || '删除投票失败');
    }
  };

  if (!user) return <div className="text-center mt-10">请先登录查看个人资料。</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">我的资料</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Section */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">账户详情</h2>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                {isEditing ? <X size={20} /> : <Edit2 size={20} />}
              </button>
            </div>

            {profileMessage.text && (
              <div className={`p-3 rounded mb-4 ${
                profileMessage.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
              }`}>
                {profileMessage.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">用户名</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    !isEditing ? 'bg-gray-100 text-gray-500' : ''
                  }`}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">邮箱</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    !isEditing ? 'bg-gray-100 text-gray-500' : ''
                  }`}
                />
              </div>

              {isEditing && (
                <>
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">新密码 (可选)</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="留空则保持当前密码"
                      className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2">确认新密码</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="确认新密码"
                      className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Check size={18} /> 保存更改
                  </button>
                </>
              )}
            </form>
          </div>
        </div>

        {/* My Polls Section */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">我的投票</h2>
            
            {loadingPolls ? (
              <p className="text-gray-500">加载您的投票中...</p>
            ) : pollsError ? (
              <p className="text-red-500">{pollsError}</p>
            ) : myPolls.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500 mb-4">您还没有创建任何投票。</p>
                <Link to="/create" className="text-indigo-600 hover:underline font-medium">
                  创建您的第一个投票
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myPolls.map((poll) => (
                  <div key={poll._id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
                    <div className="flex-1 min-w-0 mr-4">
                      <Link to={`/poll/${poll._id}`} className="block">
                        <h3 className="text-lg font-medium text-gray-900 truncate">{poll.title}</h3>
                        <p className="text-sm text-gray-500 truncate">{poll.description || '无描述'}</p>
                        <div className="text-xs text-gray-400 mt-1">
                          创建时间: {new Date(poll.createdAt).toLocaleDateString()} • 
                          总票数: {poll.options.reduce((acc, curr) => acc + curr.votes, 0)} • 
                          状态: {poll.expiresAt && new Date(poll.expiresAt) < new Date() ? '已结束' : '进行中'}
                        </div>
                      </Link>
                    </div>
                    <button
                      onClick={() => handleDeletePoll(poll._id)}
                      className="text-gray-400 hover:text-red-600 p-2 transition-colors"
                      title="删除投票"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
