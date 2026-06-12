const { validationResult } = require('express-validator');
const Task = require('../models/Task');

// @desc    Get all tasks for logged in user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const {
      status, priority, search,
      sortBy = 'createdAt', sortOrder = 'desc',
      page = 1, limit = 10
    } = req.query;

    // Build query
    const query = { createdBy: req.user.id };

    if (status && status !== 'all') query.status = status;
    if (priority && priority !== 'all') query.priority = priority;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const sortObj = {};
    const validSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'title', 'status'];
    if (validSortFields.includes(sortBy)) {
      sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortObj.createdAt = -1;
    }

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .populate('createdBy', 'name email'),
      Task.countDocuments(query)
    ]);

    res.json({
      tasks,
      pagination: {
        current: pageNum,
        pages: Math.ceil(total / limitNum),
        total,
        limit: limitNum
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    }).populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      createdBy: req.user.id,
      activityLog: [{
        action: 'Task created',
        user: req.user.name
      }]
    });

    await task.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tags'];
    const changes = [];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'status' && task.status !== req.body[field]) {
          changes.push(`Status changed to ${req.body[field]}`);
        } else if (field === 'priority' && task.priority !== req.body[field]) {
          changes.push(`Priority changed to ${req.body[field]}`);
        }
        task[field] = req.body[field];
      }
    });

    if (changes.length > 0) {
      task.activityLog.push({
        action: changes.join('. '),
        user: req.user.name
      });
    } else {
      task.activityLog.push({
        action: 'Task updated',
        user: req.user.name
      });
    }

    await task.save();
    await task.populate('createdBy', 'name email');

    res.json({ message: 'Task updated', task });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/tasks/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [statusStats, priorityStats, recentTasks, overdueTasks] = await Promise.all([
      Task.aggregate([
        { $match: { createdBy: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Task.aggregate([
        { $match: { createdBy: userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Task.find({ createdBy: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title status priority dueDate createdAt'),
      Task.countDocuments({
        createdBy: userId,
        dueDate: { $lt: new Date() },
        status: { $ne: 'completed' }
      })
    ]);

    const stats = {
      byStatus: { pending: 0, 'in-progress': 0, completed: 0 },
      byPriority: { low: 0, medium: 0, high: 0 },
      total: 0,
      overdue: overdueTasks,
      recentTasks
    };

    statusStats.forEach(s => {
      stats.byStatus[s._id] = s.count;
      stats.total += s.count;
    });

    priorityStats.forEach(p => {
      stats.byPriority[p._id] = p.count;
    });

    res.json({ stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getStats };
