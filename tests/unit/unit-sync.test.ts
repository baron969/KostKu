import { describe, expect, it } from "vitest";

import { planUnitSync } from "@/modules/owner/lib/unit-sync";

const unit = (code: string, blockers = 0) => ({
  id: `id-${code}`,
  unitCode: code,
  blockers,
});

describe("planUnitSync", () => {
  it("creates zero-padded codes from scratch", () => {
    expect(planUnitSync([], 3)).toEqual({
      createCodes: ["01", "02", "03"],
      deleteIds: [],
    });
  });

  it("continues after the highest existing padded code", () => {
    expect(planUnitSync([unit("01"), unit("02")], 4)).toEqual({
      createCodes: ["03", "04"],
      deleteIds: [],
    });
  });

  it("shrinking deletes the highest zero-padded codes first", () => {
    expect(planUnitSync([unit("01"), unit("02"), unit("03")], 2)).toEqual({
      createCodes: [],
      deleteIds: ["id-03"],
    });
  });

  it("never deletes units with booking/lease history", () => {
    const blocked = planUnitSync(
      [unit("01"), unit("02"), unit("03", 1)],
      2,
    );
    // 03 is blocked, so the plan deletes 02 instead.
    expect(blocked).toEqual({ createCodes: [], deleteIds: ["id-02"] });

    const impossible = planUnitSync([unit("01", 1), unit("02", 2)], 1);
    expect(impossible).toHaveProperty("error");
  });

  it("is a no-op when the count already matches", () => {
    expect(planUnitSync([unit("01")], 1)).toEqual({
      createCodes: [],
      deleteIds: [],
    });
  });
});
