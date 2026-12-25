/* On a public demo (DEMO=true), what a visitor creates is seen only by them and deleted after a day.
   Users, posts and images carry an expiry date, and MongoDB removes them when it passes. */
const DAY = 24 * 60 * 60 * 1000;

const isDemo = () => process.env.DEMO === "true";

const newExpiry = () => (isDemo() ? new Date(Date.now() + DAY) : undefined);

// The schema field: a TTL index that ignores documents without a date.
const expiresAt = { type: Date, expires: 0 };

// The filter for lists and single items: everything permanent, plus the visitor's own.
const visibleTo = (userId, ownerField) => ({
  $or: [{ expiresAt: { $exists: false } }, ...(userId ? [{ [ownerField]: userId }] : [])],
});

module.exports = { isDemo, newExpiry, expiresAt, visibleTo };
