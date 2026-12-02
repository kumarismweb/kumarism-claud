export function isPublicPost(data: { draft?: boolean; publishAt?: Date | string | null }, now = new Date()) {
  if (data.draft === true) return false;
  if (!data.publishAt) return true;
  const scheduled = data.publishAt instanceof Date ? data.publishAt : new Date(data.publishAt);
  return Number.isFinite(scheduled.getTime()) && scheduled <= now;
}