export const COMMENT_MAX = 2000;

/** Trim, normalise line endings and collapse runs of blank lines (at most one empty line). */
export function cleanCommentBody(value: string) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function validateCommentBody(value: string) {
  const v = cleanCommentBody(value);
  return v.length >= 2 && v.length <= COMMENT_MAX;
}
