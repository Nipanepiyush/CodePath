import mongoose from 'mongoose';
import { CodingProblem, CodeSubmission } from '../models/CodingProblem.js';

async function findProblem(idOrSlug) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await CodingProblem.findById(idOrSlug);
    if (byId) return byId;
  }
  return CodingProblem.findOne({ slug: idOrSlug });
}

export async function getProblems(_req, res, next) {
  try {
    const problems = await CodingProblem.find().sort({ createdAt: 1 });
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
    res.json({ problem });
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
    if (code.length < 15) {
      return res.status(400).json({ message: 'Please write a complete solution before submitting.' });
    }

    // Safe static evaluation (no arbitrary code execution on Express server)
    const matched = (problem.expectedKeywords || []).every((kw) => code.includes(kw));
    const status = matched ? 'Accepted (Static Evaluation)' : 'Needs Review';
    const feedback = matched
      ? `Submission saved. Static structural check passed for "${problem.title}" (${problem.language}).`
      : `Submission saved. Review your logic to ensure required constructs (${(problem.expectedKeywords || []).join(', ')}) are included.`;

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
    });
  } catch (err) {
    next(err);
  }
}

export async function getMySubmissions(req, res, next) {
  try {
    const submissions = await CodeSubmission.find({ user: req.user._id })
      .populate('problem', 'title slug difficulty language')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ submissions });
  } catch (err) {
    next(err);
  }
}
