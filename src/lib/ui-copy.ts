export function withoutTrailingPeriod(text: string): string {
  return text.trimEnd().replace(/\.+$/, "");
}
