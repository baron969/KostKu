"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  createLeaseAction,
  updateLeaseAction,
} from "@/modules/owner/actions/tenant.actions";

export type TenantLeaseFormInitial = {
  leaseId: string;
  roomUnitId: string;
  startDate: string;
  endDate: string;
};

function findUnitLocation(unitTree: UnitTree, unitId: string | undefined) {
  if (!unitId) return { propertyId: "", roomId: "" };
  for (const property of unitTree) {
    for (const room of property.rooms) {
      if (room.units.some((unit) => unit.id === unitId)) {
        return { propertyId: property.id, roomId: room.id };
      }
    }
  }
  return { propertyId: "", roomId: "" };
}

type UnitTree = {
  id: string;
  name: string;
  rooms: {
    id: string;
    name: string;
    units: { id: string; unitCode: string; status: string }[];
  }[];
}[];

export function TenantLeaseForm({
  mode,
  tenants = [],
  tenantLabel,
  unitTree,
  initial,
  cancelHref,
}: {
  mode: "create" | "edit";
  tenants?: { id: string; name: string; email: string }[];
  tenantLabel?: string;
  unitTree: UnitTree;
  initial?: TenantLeaseFormInitial;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createLeaseAction : updateLeaseAction,
    null,
  );
  const errors = state && !state.ok ? state.fieldErrors : undefined;

  const [propertyId, setPropertyId] = useState(() =>
    findUnitLocation(unitTree, initial?.roomUnitId).propertyId,
  );
  const [roomId, setRoomId] = useState(() =>
    findUnitLocation(unitTree, initial?.roomUnitId).roomId,
  );

  const rooms = unitTree.find((property) => property.id === propertyId)?.rooms ?? [];
  const units = rooms.find((room) => room.id === roomId)?.units ?? [];

  return (
    <form action={formAction} className="space-y-5">
      {mode === "edit" && initial ? (
        <input type="hidden" name="leaseId" value={initial.leaseId} />
      ) : null}

      {state && !state.ok ? (
        <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
          {state.message}
        </Alert>
      ) : null}
      {state?.ok ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          {state.message}
        </Alert>
      ) : null}

      {mode === "create" ? (
        <Field
          label="Penghuni"
          error={errors?.tenantId?.[0]}
          hint="Pilih akun pencari kost yang terdaftar."
          required
        >
          {(fieldProps) => (
            <Select {...fieldProps} name="tenantId" placeholder="Pilih penghuni">
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.email})
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : tenantLabel ? (
        <div>
          <p className="text-sm font-medium text-foreground">Penghuni</p>
          <p className="mt-1 text-sm text-muted-foreground">{tenantLabel}</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="lease-property" className="text-sm font-medium text-foreground">
            Properti
          </label>
          <Select
            id="lease-property"
            value={propertyId}
            onChange={(event) => {
              setPropertyId(event.target.value);
              setRoomId("");
            }}
            className="mt-2"
          >
            <option value="">Pilih properti</option>
            {unitTree.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="lease-room" className="text-sm font-medium text-foreground">
            Tipe kamar
          </label>
          <Select
            id="lease-room"
            value={roomId}
            onChange={(event) => setRoomId(event.target.value)}
            disabled={!propertyId}
            className="mt-2"
          >
            <option value="">Pilih tipe kamar</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </Select>
        </div>

        <Field label="Unit kamar" error={errors?.roomUnitId?.[0]} required>
          {(fieldProps) => (
            <Select
              {...fieldProps}
              name="roomUnitId"
              placeholder="Pilih unit"
              disabled={!roomId}
              defaultValue={initial?.roomUnitId ?? ""}
              key={roomId || initial?.roomUnitId}
            >
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  Unit {unit.unitCode}
                  {unit.status !== "ACTIVE" ? ` (${unit.status})` : ""}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tanggal mulai sewa" error={errors?.startDate?.[0]} required>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              name="startDate"
              type="date"
              defaultValue={initial?.startDate ?? ""}
            />
          )}
        </Field>
        <Field
          label="Tanggal akhir sewa"
          error={errors?.endDate?.[0]}
          hint="Tanggal akhir tidak termasuk masa sewa."
          required
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              name="endDate"
              type="date"
              defaultValue={initial?.endDate ?? ""}
            />
          )}
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" isLoading={pending} loadingLabel="Menyimpan">
          {mode === "create" ? "Catat penghuni" : "Simpan perubahan"}
        </Button>
        <Button asChild variant="ghost">
          <Link href={cancelHref}>Batal</Link>
        </Button>
      </div>
    </form>
  );
}
