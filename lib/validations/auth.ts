export function validateEmail(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.includes("@");
}
