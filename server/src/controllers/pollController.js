const Poll = require('../models/Poll');
const Vote = require('../models/Vote');

// @desc    Create a new poll
// @route   POST /api/polls
// @access  Private
const createPoll = async (req, res) => {
  const { title, description, options, isMultiple, isAnonymous, expiresAt } = req.body;

  if (!options || options.length < 2) {
    res.status(400).json({ message: '投票至少需要两个选项' });
    return;
  }

  const poll = new Poll({
    title,
    description,
    options: options.map((opt) => ({ text: opt, votes: 0 })),
    creator: req.user._id,
    isMultiple,
    isAnonymous,
    expiresAt,
  });

  const createdPoll = await poll.save();
  res.status(201).json(createdPoll);
};

// @desc    Get all polls
// @route   GET /api/polls
// @access  Public
const getPolls = async (req, res) => {
  const { creator, search } = req.query;
  const filter = {};

  if (creator) {
    filter.creator = creator;
  }

  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }

  const polls = await Poll.find(filter).sort({ createdAt: -1 }).populate('creator', 'username');
  res.json(polls);
};

// @desc    Get poll by ID
// @route   GET /api/polls/:id
// @access  Public
const getPollById = async (req, res) => {
  const poll = await Poll.findById(req.params.id).populate('creator', 'username');

  if (poll) {
    res.json(poll);
  } else {
    res.status(404).json({ message: '未找到投票' });
  }
};

// @desc    Vote on a poll
// @route   POST /api/polls/:id/vote
// @access  Private
const votePoll = async (req, res) => {
  const { optionIndex, selectedOptions } = req.body;
  const poll = await Poll.findById(req.params.id);

  if (!poll) {
    res.status(404).json({ message: '未找到投票' });
    return;
  }

  // Check if poll is expired
  if (poll.expiresAt && new Date() > new Date(poll.expiresAt)) {
    res.status(400).json({ message: '投票已结束' });
    return;
  }

  // Check if user already voted
  const existingVote = await Vote.findOne({
    user: req.user._id,
    poll: poll._id,
  });

  if (existingVote) {
    res.status(400).json({ message: '您已经在此投票中投过票了' });
    return;
  }

  // Handle voting logic
  if (poll.isMultiple) {
    if (!selectedOptions || !Array.isArray(selectedOptions) || selectedOptions.length === 0) {
       res.status(400).json({ message: '请至少选择一个选项' });
       return;
    }
    
    // Update votes for each selected option
    for (const index of selectedOptions) {
        if (index >= 0 && index < poll.options.length) {
            poll.options[index].votes += 1;
        }
    }

    await Vote.create({
        user: req.user._id,
        poll: poll._id,
        selectedOptions
    });

  } else {
      if (optionIndex === undefined || optionIndex < 0 || optionIndex >= poll.options.length) {
        res.status(400).json({ message: '无效的选项' });
        return;
      }

      poll.options[optionIndex].votes += 1;
      
      await Vote.create({
        user: req.user._id,
        poll: poll._id,
        optionIndex
      });
  }

  await poll.save();
  res.json({ message: '投票成功' });
};

// @desc    Delete a poll
// @route   DELETE /api/polls/:id
// @access  Private
const deletePoll = async (req, res) => {
  const poll = await Poll.findById(req.params.id);

  if (poll) {
    if (poll.creator.toString() !== req.user._id.toString()) {
      res.status(401).json({ message: '无权删除此投票' });
      return;
    }

    await poll.deleteOne();
    await Vote.deleteMany({ poll: poll._id });
    res.json({ message: '投票已删除' });
  } else {
    res.status(404).json({ message: '未找到投票' });
  }
};

module.exports = {
  createPoll,
  getPolls,
  getPollById,
  votePoll,
  deletePoll,
};
