import mongoose from 'mongoose';
import Reference from '../models/Reference.js';
import Book from '../models/Book.js';
import Course from '../models/Course.js';

async function resolveCourseId(courseIdOrSlug) {
  if (!courseIdOrSlug) return null;
  if (mongoose.Types.ObjectId.isValid(courseIdOrSlug)) return courseIdOrSlug;
  const course = await Course.findOne({ slug: courseIdOrSlug }).select('_id');
  return course ? course._id : null;
}

export async function getChapterReferences(req, res, next) {
  try {
    const filter = { verified: true, status: 'active' };

    if (req.query.courseId) {
      const resolved = await resolveCourseId(req.query.courseId);
      if (!resolved) {
        return res.json({ references: [], tutorials: [], books: [], practice: [] });
      }
      filter.courseId = resolved;
    }
    if (req.query.chapterId) {
      filter.chapterId = String(req.query.chapterId);
    }
    if (req.query.topicId && mongoose.Types.ObjectId.isValid(req.query.topicId)) {
      filter.topicId = req.query.topicId;
    }

    const references = await Reference.find(filter)
      .populate('bookId')
      .populate('courseId', 'title slug')
      .sort({ sourceType: 1, createdAt: 1 });

    const tutorials = references.filter(
      (r) => r.sourceType === 'article' || r.sourceType === 'official_documentation'
    );
    const books = references.filter((r) => r.sourceType === 'book');
    const practice = references.filter((r) => r.sourceType === 'practice');

    res.json({ references, tutorials, books, practice });
  } catch (err) {
    next(err);
  }
}

export async function getBooks(_req, res, next) {
  try {
    const books = await Book.find({ verified: true }).sort({ title: 1 });
    res.json({ books });
  } catch (err) {
    next(err);
  }
}

// Admin Management Endpoints
export async function getAllReferencesAdmin(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }
    const [references, books] = await Promise.all([
      Reference.find()
        .populate('courseId', 'title slug chapters')
        .populate('bookId', 'title authors edition')
        .sort({ updatedAt: -1 }),
      Book.find().sort({ title: 1 }),
    ]);
    res.json({ references, books });
  } catch (err) {
    next(err);
  }
}

export async function createReference(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }

    const {
      courseId,
      chapterId,
      topicId,
      title,
      description,
      sourceName,
      sourceType,
      url,
      bookId,
      relevantChapter,
      pageRange,
      difficulty,
      estimatedReadingTime,
    } = req.body;

    if (!courseId || !chapterId || !title || !description || !sourceName || !sourceType || !url) {
      return res.status(400).json({ message: 'Missing required reference fields.' });
    }

    // Never automatically publish unverified URLs
    const reference = await Reference.create({
      courseId,
      chapterId,
      topicId: topicId || null,
      title: title.trim(),
      description: description.trim(),
      sourceName: sourceName.trim(),
      sourceType,
      url: url.trim(),
      bookId: bookId || null,
      relevantChapter: relevantChapter || '',
      pageRange: pageRange || '',
      difficulty: difficulty || 'Beginner',
      estimatedReadingTime: estimatedReadingTime || '',
      verified: false,
      status: 'active',
    });

    res.status(201).json({ reference });
  } catch (err) {
    next(err);
  }
}

export async function updateReference(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }

    const allowed = {};
    const fields = [
      'courseId',
      'chapterId',
      'topicId',
      'title',
      'description',
      'sourceName',
      'sourceType',
      'url',
      'bookId',
      'relevantChapter',
      'pageRange',
      'difficulty',
      'estimatedReadingTime',
      'status',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) allowed[f] = req.body[f];
    }

    // If URL changed, require re-verification
    if (req.body.url !== undefined) {
      allowed.verified = false;
    }

    const reference = await Reference.findByIdAndUpdate(req.params.id, allowed, { new: true });
    if (!reference) {
      return res.status(404).json({ message: 'Reference not found.' });
    }
    res.json({ reference });
  } catch (err) {
    next(err);
  }
}

export async function verifyReferenceUrl(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }

    const reference = await Reference.findById(req.params.id);
    if (!reference) {
      return res.status(404).json({ message: 'Reference not found.' });
    }

    let reachable = false;
    let httpStatus = 0;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(reference.url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timeout);
      httpStatus = response.status;
      reachable = response.ok;
    } catch {
      reachable = false;
    }

    if (reachable) {
      reference.verified = true;
      reference.status = 'active';
      reference.lastVerifiedAt = new Date();
    } else {
      reference.verified = false;
      reference.status = 'unavailable';
    }
    await reference.save();

    res.json({ reference, reachable, httpStatus });
  } catch (err) {
    next(err);
  }
}

export async function deleteReference(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }
    const deleted = await Reference.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Reference not found.' });
    }
    res.json({ message: 'Reference deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function upsertBook(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }
    const { id } = req.params;
    const payload = {
      title: req.body.title,
      authors: req.body.authors,
      edition: req.body.edition || '',
      publisher: req.body.publisher || '',
      isbn: req.body.isbn || '',
      description: req.body.description,
      difficulty: req.body.difficulty || 'Beginner',
      topicsCovered: req.body.topicsCovered || [],
      chapters: req.body.chapters || [],
      officialUrl: req.body.officialUrl,
      verified: Boolean(req.body.verified),
    };

    let book;
    if (id) {
      book = await Book.findByIdAndUpdate(id, payload, { new: true });
      if (!book) return res.status(404).json({ message: 'Book not found.' });
    } else {
      const slug =
        req.body.slug ||
        String(req.body.title || 'book')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-');
      book = await Book.create({ ...payload, slug });
    }
    res.status(id ? 200 : 201).json({ book });
  } catch (err) {
    next(err);
  }
}
