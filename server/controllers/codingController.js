import mongoose from 'mongoose';
import { CodingProblem, CodeSubmission } from '../models/CodingProblem.js';

async function findProblem(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await CodingProblem.findById(idOrSlug);
    if (byId) return byId;
  }
  return CodingProblem.findOne({ slug: idOrSlug });
}

export async function getProblems(req, res, next) {
  try {
    const filter = {};
    if (req.query.puzzleType && req.query.puzzleType !== 'All') {
      filter.puzzleType = req.query.puzzleType;
    }
    if (req.query.difficulty && req.query.difficulty !== 'All') {
      filter.difficulty = req.query.difficulty;
    }
    if (req.query.language && req.query.language !== 'All') {
      filter.language = req.query.language;
    }

    const problems = await CodingProblem.find(filter)
      .select('-expectedSolution')
      .sort({ createdAt: 1 });
    res.json({ problems });
  } catch (err) {
    next(err);
  }
}

export async function getProblemById(req, res, next) {
  try {
    const problem = await findProblem(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: 'Coding problem not found.' });
    }
    const obj = problem.toObject();
    delete obj.expectedSolution;
    res.json({ problem: obj });
  } catch (err) {
    next(err);
  }
}

export async function getProgressiveHint(req, res, next) {
  try {
    const problem = await findProblem(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: 'Coding problem not found.' });
    }
    const hints = problem.hints || [];
    const step = Math.max(0, Number(req.query.step) || 0);
    if (hints.length === 0) {
      return res.json({ hint: 'Break the problem down into input, transformation, and output.', hasMore: false, totalHints: 0 });
    }
    const clampedIndex = Math.min(step, hints.length - 1);
    res.json({
      hint: hints[clampedIndex],
      step: clampedIndex,
      totalHints: hints.length,
      hasMore: clampedIndex < hints.length - 1,
    });
  } catch (err) {
    next(err);
  }
}

export async function submitSolution(req, res, next) {
  try {
    const problem = await findProblem(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: 'Coding problem not found.' });
    }

    const code = typeof req.body.code === 'string' ? req.body.code.trim() : '';
    if (code.length < 2) {
      return res.status(400).json({ message: 'Please enter your solution before submitting.' });
    }

    // Safe static structural evaluation (no arbitrary code execution on Express server)
    const matched = (problem.expectedKeywords || []).every((kw) =>
      code.toLowerCase().includes(kw.toLowerCase())
    );
    const status = matched ? 'Accepted (Static Evaluation)' : 'Needs Review';
    const feedback = matched
      ? `Submission saved! Static check passed for "${problem.title}" (${problem.puzzleType}).`
      : `Submission saved. Review your answer to ensure key concepts (${(problem.expectedKeywords || []).join(', ')}) are addressed.`;

    const submission = await CodeSubmission.create({
      user: req.user._id,
      problem: problem._id,
      language: problem.language,
      code,
      status,
      feedback,
    });

    res.status(201).json({
      submission,
      passed: matched,
      status,
      feedback,
      explanation: matched ? problem.explanation : undefined,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMySubmissions(req, res, next) {
  try {
    const submissions = await CodeSubmission.find({ user: req.user._id })
      .populate('problem', 'title slug difficulty language puzzleType')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ submissions });
  } catch (err) {
    next(err);
  }
}
