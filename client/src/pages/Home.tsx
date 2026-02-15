import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import type { Poll } from '../types';
import { Clock, Users } from 'lucide-react';

const Home = () => {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const { data } = await api.get('/polls');
        setPolls(data);
      } catch (err) {
        setError('获取投票列表失败');
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, []);

  const filteredPolls = polls.filter(poll => 
    poll.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="text-center mt-10">加载投票中...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">热门投票</h1>
        <input
          type="text"
          placeholder="搜索投票..."
          className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredPolls.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-lg shadow">
          <p className="text-gray-500 text-lg">暂无投票。</p>
          <Link to="/create" className="mt-4 inline-block text-indigo-600 hover:underline">
            立即创建
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPolls.map((poll) => (
            <Link key={poll._id} to={`/poll/${poll._id}`} className="block">
              <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 h-full flex flex-col">
                <h2 className="text-xl font-semibold mb-2 text-gray-800 line-clamp-2">{poll.title}</h2>
                <p className="text-gray-600 mb-4 line-clamp-3 flex-grow">
                  {poll.description || '暂无描述。'}
                </p>
                <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between text-sm text-gray-500">
                  <div className="flex items-center">
                     <Users size={16} className="mr-1" />
                     <span>{(typeof poll.creator === 'object') ? poll.creator.username : '未知用户'}</span>
                  </div>
                  {poll.expiresAt && (
                    <div className="flex items-center">
                      <Clock size={16} className="mr-1" />
                      <span>{new Date(poll.expiresAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
