const express = require('express');
const router = express.Router();
const {
  createPoll,
  getPolls,
  getPollById,
  votePoll,
  deletePoll,
} = require('../controllers/pollController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Polls
 *   description: Poll management API
 */

/**
 * @swagger
 * /api/polls:
 *   get:
 *     summary: Get all polls
 *     tags: [Polls]
 *     responses:
 *       200:
 *         description: List of polls
 *   post:
 *     summary: Create a new poll
 *     tags: [Polls]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - options
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               options:
 *                 type: array
 *                 items:
 *                   type: string
 *               isMultiple:
 *                 type: boolean
 *               isAnonymous:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Poll created successfully
 */
router.route('/')
  .get(getPolls)
  .post(protect, createPoll);

/**
 * @swagger
 * /api/polls/{id}:
 *   get:
 *     summary: Get poll by ID
 *     tags: [Polls]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Poll details
 *       404:
 *         description: Poll not found
 *   delete:
 *     summary: Delete a poll
 *     tags: [Polls]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Poll deleted
 */
router.route('/:id')
  .get(getPollById)
  .delete(protect, deletePoll);

/**
 * @swagger
 * /api/polls/{id}/vote:
 *   post:
 *     summary: Vote on a poll
 *     tags: [Polls]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               optionIndex:
 *                 type: integer
 *               selectedOptions:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Vote recorded
 */
router.route('/:id/vote')
  .post(protect, votePoll);

module.exports = router;
