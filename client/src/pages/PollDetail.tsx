import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { Poll } from '../types';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trash2 } from 'lucide-react';

const PollDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchPoll = async () => {
    try {
      const { data } = await api.get(`/polls/${id}`);
      setPoll(data);
    } catch (err) {
      setError('获取投票失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPoll();
  }, [id]);

  const handleVote = async () => {
    if (!poll) return;
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (poll.isMultiple) {
         await api.post(`/polls/${id}/vote`, { selectedOptions });
      } else {
         await api.post(`/polls/${id}/vote`, { optionIndex: selectedOption });
      }
      fetchPoll(); // Refresh to see new results
      // Reset selection
      setSelectedOption(null);
      setSelectedOptions([]);
    } catch (err: any) {
      setError(err.response?.data?.message || '投票失败');
    }
  };

  const handleDelete = async () => {
      if (!confirm('确定要删除这个投票吗？')) return;
      try {
          await api.delete(`/polls/${id}`);
          navigate('/');
      } catch (err: any) {
          setError(err.response?.data?.message || '删除失败');
      }
  }

  const toggleOption = (index: number) => {
      if (selectedOptions.includes(index)) {
          setSelectedOptions(selectedOptions.filter(i => i !== index));
      } else {
          setSelectedOptions([...selectedOptions, index]);
      }
  }

  if (loading) return <div className="text-center mt-10">加载中...</div>;
  if (!poll) return <div className="text-center mt-10 text-red-500">未找到投票</div>;

  const totalVotes = poll.options.reduce((acc, curr) => acc + curr.votes, 0);
  const isCreator = user && (typeof poll.creator === 'string' ? poll.creator === user._id : poll.creator._id === user._id);
  const isExpired = poll.expiresAt && new Date(poll.expiresAt) < new Date();

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
      <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{poll.title}</h1>
            <p className="text-gray-600">{poll.description}</p>
            <div className="text-sm text-gray-500 mt-2">
                创建者: {(typeof poll.creator === 'object') ? poll.creator.username : '未知'}
                {poll.isAnonymous && <span className="ml-2 bg-gray-200 px-2 py-1 rounded text-xs">匿名</span>}
                {poll.isMultiple && <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">多选</span>}
                {isExpired && <span className="ml-2 bg-red-100 text-red-800 px-2 py-1 rounded text-xs">已结束</span>}
            </div>
          </div>
          {isCreator && (
              <button onClick={handleDelete} className="text-red-500 hover:text-red-700 p-2">
                  <Trash2 size={24} />
              </button>
          )}
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">投票</h2>
          {isExpired ? (
              <p className="text-red-500">投票已截止。</p>
          ) : (
            <div className="space-y-3">
                {poll.options.map((option, index) => (
                <div
                    key={index}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    (poll.isMultiple ? selectedOptions.includes(index) : selectedOption === index)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                    onClick={() => poll.isMultiple ? toggleOption(index) : setSelectedOption(index)}
                >
                    <div className="flex items-center">
                    <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 ${
                        (poll.isMultiple ? selectedOptions.includes(index) : selectedOption === index)
                            ? 'border-indigo-600'
                            : 'border-gray-400'
                        }`}
                    >
                        {(poll.isMultiple ? selectedOptions.includes(index) : selectedOption === index) && (
                        <div className="w-3 h-3 rounded-full bg-indigo-600" />
                        )}
                    </div>
                    <span className="text-gray-800">{option.text}</span>
                    </div>
                </div>
                ))}
                
                {!user && <p className="text-sm text-gray-500 mt-2">请登录后投票。</p>}

                <button
                onClick={handleVote}
                disabled={!user || (poll.isMultiple ? selectedOptions.length === 0 : selectedOption === null)}
                className="w-full mt-4 bg-indigo-600 text-white font-bold py-2 px-4 rounded hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                提交投票
                </button>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">结果</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={poll.options} layout="vertical" margin={{ left: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="text" type="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="votes" fill="#4f46e5" radius={[0, 4, 4, 0]}>
                    {poll.options.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#4f46e5', '#818cf8', '#6366f1'][index % 3]} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4">
              <p className="font-medium text-gray-700">总票数: {totalVotes}</p>
              <ul className="mt-2 space-y-1">
                  {poll.options.map((opt, i) => (
                      <li key={i} className="flex justify-between text-sm text-gray-600">
                          <span>{opt.text}</span>
                          <span>{opt.votes} 票 ({totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0}%)</span>
                      </li>
                  ))}
              </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PollDetail;
