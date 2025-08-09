const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createTask,
  getTasks,
  getTodaysTasks,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  getTaskById
} = require('../controller/taskController');

// All routes are protected
router.use(auth);

// Task routes
router.post('/', createTask);
router.get('/today', getTodaysTasks);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/toggle', toggleTaskCompletion);

module.exports = router;
