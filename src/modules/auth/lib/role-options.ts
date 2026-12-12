import type { PublicRegisterRole } from "@/lib/permissions";

/** Self-service account types offered on registration step 1. */
export const ROLE_OPTIONS = [
  {
    value: "TENANT",
    label: "Pencari Kost",
    description: "Cari dan booking kost",
  },
  {
    value: "OWNER",
    label: "Pemilik Kost",
    description: "Kelola properti Anda",
  },
] as const satisfies readonly {
  value: PublicRegisterRole;
  label: string;
  description: string;
}[];

export function getRoleLabel(role: PublicRegisterRole) {
  return ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
}
