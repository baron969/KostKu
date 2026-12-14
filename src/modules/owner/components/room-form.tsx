"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CircleAlert, CircleCheck, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import {
  createRoomAction,
  updateRoomAction,
} from "@/modules/owner/actions/room.actions";

export type RoomFormValues = {
  id: string;
  name: string;
  description: string | null;
  unitCount: number;
  facilityIds: string[];
  rentalOptions: {
    durationMonths: number;
    price: number;
    dpAmount: number;
    isActive: boolean;
  }[];
};

type OptionDraft = {
  duration: string;
  price: string;
  dp: string;
  active: boolean;
};

const emptyOption = (): OptionDraft => ({
  duration: "1",
  price: "",
  dp: "",
  active: true,
});

export function RoomForm({
  mode,
  propertyId,
  facilities,
  room,
}: {
  mode: "create" | "edit";
  propertyId: string;
  facilities: { id: string; name: string }[];
  room?: RoomFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createRoomAction : updateRoomAction,
    null,
  );
  const errors = state && !state.ok ? state.fieldErrors : undefined;

  const [optionRows, setOptionRows] = useState<OptionDraft[]>(
    room && room.rentalOptions.length > 0
      ? room.rentalOptions.map((option) => ({
          duration: String(option.durationMonths),
          price: String(option.price),
          dp: String(option.dpAmount),
          active: option.isActive,
        }))
      : [emptyOption()],
  );
  const updateOption = (index: number, patch: Partial<OptionDraft>) =>
    setOptionRows((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="propertyId" value={propertyId} />
      {room ? <input type="hidden" name="roomId" value={room.id} /> : null}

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

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>
            {mode === "create" ? "Tambah tipe kamar" : "Ubah tipe kamar"}
          </CardTitle>
          <CardDescription>
            Tipe kamar adalah golongan kamar; unit fisik di dalamnya yang
            ditempati penghuni satu per satu.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 px-5 pb-5">
          <Field
            label="Nama tipe kamar"
            error={errors?.name?.[0]}
            hint="Contoh: Kamar Standard, Kamar Deluxe"
            required
          >
            {(fieldProps) => (
              <Input
                {...fieldProps}
                name="name"
                defaultValue={room?.name ?? ""}
                maxLength={191}
                autoComplete="off"
              />
            )}
          </Field>

          <Field
            label="Deskripsi kamar"
            error={errors?.description?.[0]}
            hint="Opsional. Jelaskan ukuran, jendela, atau suasana kamar."
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                name="description"
                defaultValue={room?.description ?? ""}
                rows={3}
                maxLength={2000}
              />
            )}
          </Field>

          <Field
            label="Jumlah unit"
            error={errors?.unitCount?.[0]}
            hint="Sistem memberi kode unit berurutan (01, 02, ...). Mengurangi jumlah hanya menghapus unit kosong dari urutan terakhir."
            required
          >
            {(fieldProps) => (
              <Input
                {...fieldProps}
                name="unitCount"
                type="number"
                min={0}
                max={200}
                inputMode="numeric"
                defaultValue={room?.unitCount ?? 0}
              />
            )}
          </Field>

          {facilities.length > 0 ? (
            <fieldset>
              <legend className="text-sm font-medium text-foreground">
                Fasilitas kamar ini
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {facilities.map((facility) => (
                  <label
                    key={facility.id}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-foreground transition-colors duration-150 hover:border-border-strong focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-checked:border-primary has-checked:bg-primary-soft"
                  >
                    <input
                      type="checkbox"
                      name="facilities"
                      value={facility.id}
                      defaultChecked={Boolean(
                        room?.facilityIds.includes(facility.id),
                      )}
                      className="size-4 shrink-0 cursor-pointer accent-terra"
                    />
                    {facility.name}
                  </label>
                ))}
              </div>
              {errors?.facilities?.[0] ? (
                <p className="mt-2 text-sm text-danger-foreground">
                  {errors.facilities[0]}
                </p>
              ) : null}
            </fieldset>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>Harga per durasi sewa</CardTitle>
          <CardDescription>
            Satu baris per durasi. Uang muka boleh 0. Baris yang dihapus
            hilang saat disimpan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-5 pb-5">
          {optionRows.map((row, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-md border border-border p-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <label
                  htmlFor={`rental-duration-${index}`}
                  className="text-sm font-medium text-foreground"
                >
                  Durasi (bulan)
                </label>
                <Input
                  id={`rental-duration-${index}`}
                  name={`rentalDuration_${index}`}
                  type="number"
                  min={1}
                  max={60}
                  inputMode="numeric"
                  value={row.duration}
                  onChange={(event) =>
                    updateOption(index, { duration: event.target.value })
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <label
                  htmlFor={`rental-price-${index}`}
                  className="text-sm font-medium text-foreground"
                >
                  Harga (Rp)
                </label>
                <Input
                  id={`rental-price-${index}`}
                  name={`rentalPrice_${index}`}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={row.price}
                  onChange={(event) =>
                    updateOption(index, { price: event.target.value })
                  }
                  placeholder="850000"
                  className="mt-2"
                />
              </div>
              <div>
                <label
                  htmlFor={`rental-dp-${index}`}
                  className="text-sm font-medium text-foreground"
                >
                  Uang muka (Rp)
                </label>
                <Input
                  id={`rental-dp-${index}`}
                  name={`rentalDp_${index}`}
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={row.dp}
                  onChange={(event) =>
                    updateOption(index, { dp: event.target.value })
                  }
                  placeholder="0"
                  className="mt-2"
                />
              </div>
              <div className="flex items-end justify-between gap-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name={`rentalActive_${index}`}
                    checked={row.active}
                    onChange={(event) =>
                      updateOption(index, { active: event.target.checked })
                    }
                    className="size-4 shrink-0 cursor-pointer accent-terra"
                  />
                  Aktif
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leadingIcon={<Trash2 strokeWidth={1.5} aria-hidden="true" />}
                  onClick={() =>
                    setOptionRows((rows) =>
                      rows.length <= 1
                        ? [emptyOption()]
                        : rows.filter((_, i) => i !== index),
                    )
                  }
                >
                  Hapus baris
                </Button>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            leadingIcon={<Plus strokeWidth={1.5} aria-hidden="true" />}
            onClick={() =>
              setOptionRows((rows) => [...rows, emptyOption()])
            }
          >
            Tambah opsi harga
          </Button>

          {errors?.rentalOptions?.map((message) => (
            <p key={message} className="text-sm text-danger-foreground">
              {message}
            </p>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" isLoading={pending} loadingLabel="Menyimpan">
          {mode === "create" ? "Tambah kamar" : "Simpan perubahan"}
        </Button>
        <Button asChild variant="ghost">
          <Link href={`/owner/rooms?propertyId=${propertyId}`}>Batal</Link>
        </Button>
      </div>
    </form>
  );
}
