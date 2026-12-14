export type ExistingUnit = {
  id: string;
  unitCode: string;
  blockers: number;
};

/** Numeric value of a zero-padded unit code ("03" -> 3); null when not numeric. */
function numericCode(code: string): number | null {
  const trimmed = code.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return Number.parseInt(trimmed, 10);
}

/**
 * Plans a unit-count sync: create sequential zero-padded codes when growing,
 * delete the highest-code unused units when shrinking. A unit with any
 * booking/lease history can never be deleted by a shrink.
 */
export function planUnitSync(
  existing: readonly ExistingUnit[],
  desired: number,
): { createCodes: string[]; deleteIds: string[] } | { error: string } {
  if (desired === existing.length) return { createCodes: [], deleteIds: [] };

  if (desired > existing.length) {
    const maxCode = existing.reduce(
      (max, unit) => Math.max(max, numericCode(unit.unitCode) ?? 0),
      existing.length,
    );
    const createCodes: string[] = [];
    for (
      let code = maxCode + 1;
      createCodes.length < desired - existing.length;
      code++
    ) {
      const padded = String(code).padStart(2, "0");
      if (!existing.some((unit) => unit.unitCode === padded)) {
        createCodes.push(padded);
      }
    }
    return { createCodes, deleteIds: [] };
  }

  const needed = existing.length - desired;
  const deletable = [...existing]
    .filter((unit) => unit.blockers === 0)
    .sort(
      (a, b) =>
        (numericCode(b.unitCode) ?? -1) - (numericCode(a.unitCode) ?? -1),
    );
  if (deletable.length < needed) {
    return {
      error:
        "Jumlah unit tidak dapat dikurangi karena ada unit yang sudah terpakai. Kosongkan unit tersebut terlebih dahulu melalui riwayat sewa.",
    };
  }
  return {
    createCodes: [],
    deleteIds: deletable.slice(0, needed).map((unit) => unit.id),
  };
}
