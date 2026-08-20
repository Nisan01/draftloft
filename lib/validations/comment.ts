export function validateCommentBody(value: string) {
  return value.trim().length >= 2 && value.trim().length <= 2000;
}
