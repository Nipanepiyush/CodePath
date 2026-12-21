export async function updateProfile(req, res, next) {
  try {
    const allowedUpdates = {};
    if (typeof req.body.name === 'string' && req.body.name.trim().length >= 2) {
      allowedUpdates.name = req.body.name.trim();
    }
    if (['Beginner', 'Intermediate', 'Advanced'].includes(req.body.skillLevel)) {
      allowedUpdates.skillLevel = req.body.skillLevel;
    }
    if (typeof req.body.goal === 'string') {
      allowedUpdates.goal = req.body.goal.trim().slice(0, 200);
    }
    if (typeof req.body.avatar === 'string') {
      allowedUpdates.avatar = req.body.avatar.trim();
    }

    Object.assign(req.user, allowedUpdates);
    await req.user.save();

    res.json({ user: req.user.toJSON() });
  } catch (err) {
    next(err);
  }
}
