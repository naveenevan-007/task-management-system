const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Task = require('../models/Task');

const sampleUsers = [
  { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123', role: 'admin' },
  { name: 'Bob Smith', email: 'bob@example.com', password: 'password123', role: 'user' }
];

const sampleTasks = (userId) => [
  { title: 'Set up project infrastructure', description: 'Initialize repositories, configure CI/CD pipeline, and set up development environment.', status: 'completed', priority: 'high', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), tags: ['setup', 'devops'], createdBy: userId },
  { title: 'Design database schema', description: 'Create MongoDB schemas for users, tasks, and activity logs with proper indexing.', status: 'completed', priority: 'high', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), tags: ['database', 'architecture'], createdBy: userId },
  { title: 'Implement authentication API', description: 'Build JWT-based auth with register, login, and profile endpoints.', status: 'in-progress', priority: 'high', dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), tags: ['backend', 'auth'], createdBy: userId },
  { title: 'Build React frontend', description: 'Create all pages and components with Tailwind CSS styling and dark mode support.', status: 'in-progress', priority: 'high', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), tags: ['frontend', 'react'], createdBy: userId },
  { title: 'Write unit tests', description: 'Add comprehensive test coverage for API endpoints and React components.', status: 'pending', priority: 'medium', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), tags: ['testing'], createdBy: userId },
  { title: 'Configure deployment pipeline', description: 'Set up Vercel for frontend and Render for backend with environment variables.', status: 'pending', priority: 'medium', dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), tags: ['deployment', 'devops'], createdBy: userId },
  { title: 'Write API documentation', description: 'Document all endpoints with request/response examples using Swagger or Postman.', status: 'pending', priority: 'low', dueDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), tags: ['documentation'], createdBy: userId },
  { title: 'Performance optimization', description: 'Analyze and optimize database queries, add caching where appropriate.', status: 'pending', priority: 'low', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), tags: ['performance'], createdBy: userId }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskmanager');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = await User.create(sampleUsers);
    console.log(`Created ${createdUsers.length} users`);

    // Create tasks for first user
    const tasks = sampleTasks(createdUsers[0]._id);
    await Task.create(tasks);
    console.log(`Created ${tasks.length} tasks`);

    console.log('\n✅ Seeding complete!');
    console.log('Login credentials:');
    sampleUsers.forEach(u => console.log(`  ${u.email} / ${u.password}`));

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
