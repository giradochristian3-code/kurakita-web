export interface StudentIdentity {
  name: string;
  nim: string;
  isConfigured: boolean;
}

export function getStudentIdentity(
  env: Record<string, string | undefined> = process.env
): StudentIdentity {
  const rawName = env.STUDENT_NAME?.trim() ?? "";
  const rawNim = env.STUDENT_NIM?.trim() ?? "";
  const isConfigured = rawName.length > 0 && rawNim.length > 0;

  return {
    name: rawName || "[Konfigurasi belum selesai: STUDENT_NAME]",
    nim: rawNim || "[Konfigurasi belum selesai: STUDENT_NIM]",
    isConfigured,
  };
}

export function getAllowedImageHosts(
  env: Record<string, string | undefined> = process.env
): string[] {
  const raw = env.ALLOWED_IMAGE_HOSTS?.trim() ?? "";
  if (!raw) return [];
  return raw
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
}

export function getWhatsAppNumber(
  env: Record<string, string | undefined> = process.env
): string {
  return env.WHATSAPP_NUMBER?.trim() ?? "";
}
