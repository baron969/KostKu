import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { BedDouble, CircleCheck, Pencil, Plus } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/modules/owner/lib/format";
import {
  getOwnerFacilities,
  getOwnerPropertyRoomCounts,
  getOwnerRooms,
} from "@/modules/owner/queries";
import { RoomForm } from "@/modules/owner/components/room-form";
import {
  DeleteRoomButton,
  RoomUnitStatusControl,
} from "@/modules/owner/components/room-row-actions";

export const instant = false;

const UNIT_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Aktif",
  MAINTENANCE: "Perawatan",
  INACTIVE: "Nonaktif",
};

function RoomsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-5">
      <span className="sr-only">Memuat kamar</span>
      <Skeleton className="h-11 w-72" />
      <div className="rounded-lg border border-border bg-surface p-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-2 h-3 w-64" />
        <Skeleton className="mt-6 h-10 w-full" />
        <Skeleton className="mt-4 h-28 w-full" />
      </div>
    </div>
  );
}

async function RoomsSection({
  ownerId,
  propertyId,
  showNew,
  editId,
  created,
}: {
  ownerId: string;
  propertyId?: string;
  showNew: boolean;
  editId?: string;
  created: boolean;
}) {
  await connection();

  const [properties, facilities] = await Promise.all([
    getOwnerPropertyRoomCounts(ownerId),
    getOwnerFacilities(),
  ]);

  if (properties.length === 0) {
    return (
      <EmptyState
        icon={<BedDouble />}
        title="Belum ada properti"
        description="Tambahkan properti terlebih dahulu, lalu atur tipe kamar, harga, dan unitnya di sini."
        action={
          <Button asChild>
            <Link href="/owner/properties/new">Tambah properti</Link>
          </Button>
        }
      />
    );
  }

  const selected =
    properties.find((property) => property.id === propertyId) ?? properties[0];
  const rooms = await getOwnerRooms(ownerId, selected.id);
  const editRoom = editId ? rooms.find((room) => room.id === editId) : undefined;

  return (
    <div className="space-y-5">
      {created ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          Tipe kamar berhasil ditambahkan.
        </Alert>
      ) : null}

      <nav aria-label="Pilih properti" className="flex flex-wrap gap-2">
        {properties.map((property) => {
          const active = property.id === selected.id;
          return (
            <Link
              key={property.id}
              href={`/owner/rooms?propertyId=${property.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-sm border px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                active
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-border bg-surface hover:bg-accent",
              )}
            >
              {property.name}
              <span
                className={active ? "text-primary-foreground/80" : "text-muted-foreground"}
              >
                {property._count.rooms} kamar
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Kamar di {selected.name}
        </h2>
        {!showNew && !editRoom ? (
          <Button
            asChild
            leadingIcon={<Plus strokeWidth={1.5} aria-hidden="true" />}
          >
            <Link href={`/owner/rooms?propertyId=${selected.id}&new=1`}>
              Tambah tipe kamar
            </Link>
          </Button>
        ) : null}
      </div>

      {showNew && !editRoom ? (
        <RoomForm mode="create" propertyId={selected.id} facilities={facilities} />
      ) : null}

      {editRoom ? (
        <RoomForm
          mode="edit"
          propertyId={selected.id}
          facilities={facilities}
          room={{
            id: editRoom.id,
            name: editRoom.name,
            description: editRoom.description,
            unitCount: editRoom.units.length,
            facilityIds: editRoom.facilities.map((facility) => facility.id),
            rentalOptions: editRoom.rentalOptions,
          }}
        />
      ) : null}

      {rooms.length === 0 && !showNew ? (
        <EmptyState
          icon={<BedDouble />}
          title="Belum ada tipe kamar"
          description="Tambahkan tipe kamar pertama properti ini, lalu atur jumlah unit dan harga per durasi sewanya."
          action={
            <Button asChild>
              <Link href={`/owner/rooms?propertyId=${selected.id}&new=1`}>
                Tambah tipe kamar
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {rooms.map((room) => (
            <Card key={room.id}>
              <CardHeader className="px-5 pt-5 pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle>{room.name}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {room.occupancy.totalUnits === 0
                        ? "Belum ada unit tercatat"
                        : `${room.occupancy.availableUnits} dari ${room.occupancy.totalUnits} unit tersedia · ${room.occupancy.occupiedUnits} terisi`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={`/owner/rooms?propertyId=${selected.id}&edit=${room.id}`}
                        aria-label={`Ubah ${room.name}`}
                      >
                        <Pencil strokeWidth={1.5} aria-hidden="true" />
                        Ubah
                      </Link>
                    </Button>
                    <DeleteRoomButton room={{ id: room.id, name: room.name }} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 px-5 pb-5">
                {room.description ? (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {room.description}
                  </p>
                ) : null}

                {room.facilities.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5" aria-label="Fasilitas kamar">
                    {room.facilities.map((facility) => (
                      <li key={facility.id}>
                        <Badge tone="neutral">{facility.name}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div>
                  <h3 className="text-sm font-medium text-foreground">
                    Harga per durasi
                  </h3>
                  {room.rentalOptions.length > 0 ? (
                    <ul className="mt-2 divide-y divide-border rounded-md border border-border">
                      {room.rentalOptions.map((option) => (
                        <li
                          key={option.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3.5 py-2.5 text-sm"
                        >
                          <span className="text-foreground">
                            {option.durationMonths} bulan
                            {!option.isActive ? (
                              <Badge tone="warning" className="ml-2">
                                Nonaktif
                              </Badge>
                            ) : null}
                          </span>
                          <span className="tabular-nums text-foreground">
                            Rp{formatNumber(option.price)}
                            {option.dpAmount > 0 ? (
                              <span className="text-muted-foreground">
                                {" "}
                                · DP Rp{formatNumber(option.dpAmount)}
                              </span>
                            ) : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Harga belum diatur untuk tipe kamar ini.
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-medium text-foreground">Unit</h3>
                  {room.units.length > 0 ? (
                    <ul className="mt-2 divide-y divide-border rounded-md border border-border">
                      {room.units.map((unit) => (
                        <li
                          key={unit.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              Unit {unit.unitCode}
                            </span>
                            <Badge
                              tone={
                                unit.status === "MAINTENANCE"
                                  ? "warning"
                                  : unit.status === "ACTIVE"
                                    ? "success"
                                    : "neutral"
                              }
                              withDot
                            >
                              {UNIT_STATUS_LABEL[unit.status] ?? unit.status}
                            </Badge>
                            {unit.occupied ? (
                              <span className="text-xs text-muted-foreground">
                                Terisi hari ini
                              </span>
                            ) : null}
                          </div>
                          <RoomUnitStatusControl unit={unit} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Belum ada unit. Tambahkan lewat Ubah → Jumlah unit.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function OwnerRoomsPage({
  searchParams,
}: PageProps<"/owner/rooms">) {
  const user = await requireRole(ROLES.OWNER);
  const params = await searchParams;

  const propertyId =
    typeof params.propertyId === "string" ? params.propertyId : undefined;
  const editId = typeof params.edit === "string" ? params.edit : undefined;

  return (
    <PageStack>
      <PageHeader
        title="Manajemen kamar"
        description="Atur tipe kamar, jumlah unit, harga per durasi, dan ketersediaan setiap properti Anda."
      />
      <Suspense fallback={<RoomsSkeleton />}>
        <RoomsSection
          ownerId={user.id}
          propertyId={propertyId}
          showNew={params.new === "1"}
          editId={editId}
          created={params.created === "1"}
        />
      </Suspense>
    </PageStack>
  );
}
