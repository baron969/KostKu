import type { ReportStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

/** Admin queue (§9.2), newest first, optionally filtered by status. */
export async function getAdminReports(status?: ReportStatus) {
  const reports = await prisma.report.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      createdAt: true,
      reporter: { select: { id: true, name: true, email: true } },
      assignee: { select: { id: true, name: true } },
      property: {
        select: { id: true, name: true, slug: true, status: true },
      },
      _count: { select: { attachments: true, messages: true } },
    },
  });

  return reports;
}

export async function getAdminReportDetail(reportId: string) {
  return prisma.report.findUnique({
    where: { id: reportId },
    select: {
      id: true,
      title: true,
      category: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      reporter: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
        },
      },
      assignee: { select: { id: true, name: true, email: true } },
      property: {
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          address: true,
          district: { select: { name: true } },
          owner: { select: { id: true, name: true, email: true } },
        },
      },
      attachments: {
        orderBy: { createdAt: "asc" },
        select: { id: true, fileUrl: true, createdAt: true },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          message: true,
          createdAt: true,
          sender: { select: { id: true, name: true, role: true } },
        },
      },
    },
  });
}

/** The signed-in tenant's own reports with status and latest admin note. */
export async function getTenantReports(userId: string) {
  const reports = await prisma.report.findMany({
    where: { reporterId: userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      category: true,
      description: true,
      status: true,
      createdAt: true,
      property: { select: { id: true, name: true, slug: true } },
      messages: {
        where: { sender: { role: "ADMIN" } },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { message: true, createdAt: true },
      },
      _count: { select: { attachments: true } },
    },
  });

  return reports.map((report) => ({
    ...report,
    latestAdminNote: report.messages[0] ?? null,
  }));
}
