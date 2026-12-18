const express = require('express');
const router = express.Router();
const { login, signup, forgotPassword } = require('../controllers/UserCont');
const { createMessage } = require('../controllers/ContactCont');
const { authenticate } = require("../middlewares/auth");
const { createRoadmap, getRoadmaps, getRoadmapById, updateRoadmap, updateRoadmapFromQuiz, deleteRoadmap } = require('../controllers/RoadmapCont');
const { generateQuiz, submitQuiz, getAttempt, getUserAttempts } = require('../controllers/QuizCont');

router.post('/login', login);
router.post('/signup', signup);
router.post('/forgot-password', forgotPassword);

router.post('/contact', createMessage);

router.post("/roadmaps", authenticate, createRoadmap);
router.get("/roadmaps", authenticate, getRoadmaps);
router.get("/roadmaps/:id", authenticate, getRoadmapById);
router.put("/roadmaps/:id", authenticate, updateRoadmap);
router.delete("/roadmaps/:id", authenticate, deleteRoadmap);
router.post('/:id/quiz-update', authenticate, updateRoadmapFromQuiz);

router.post('/quizzes', generateQuiz);
router.post('/quizzes/:id/submit', authenticate, submitQuiz);
router.get('/quizzes/attempts', authenticate, getUserAttempts);
router.get('/quizzes/:quizId/attempt', authenticate, getAttempt);


module.exports = router;