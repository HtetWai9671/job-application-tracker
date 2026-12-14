import "server-only";

import type { Prisma } from "@prisma/client";

import { PAGE_SIZE } from "@/lib/constants";
import { db } from "@/lib/db";
import { clampPage, pageCount, type ListQuery } from "@/lib/list-query";

function applicationOrder(sort: ListQuery["sort"]): Prisma.ApplicationOrderByWithRelationInput[] {
  if (sort === "oldest") {
    return [{ dateApplied: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }];
  }
  if (sort === "updated") return [{ updatedAt: "desc" }];
  return [{ dateApplied: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }];
}

function applicationWhere(userId: string, query: ListQuery): Prisma.ApplicationWhereInput {
  return {
    userId,
    ...(query.status !== "ALL" ? { status: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { company: { contains: query.q, mode: "insensitive" } },
            { role: { contains: query.q, mode: "insensitive" } },
            { location: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export async function listApplications(userId: string, query: ListQuery) {
  const where = applicationWhere(userId, query);
  const total = await db.application.count({ where });
  const pages = pageCount(total, PAGE_SIZE);
  const page = clampPage(query.page, pages);
  const applications = await db.application.findMany({
    where,
    orderBy: applicationOrder(query.sort),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { _count: { select: { interviews: true } } },
  });

  return { applications, total, page, pages };
}

export async function getApplicationForUser(userId: string, id: string) {
  return db.application.findFirst({
    where: { id, userId },
    include: {
      interviews: { orderBy: { scheduledAt: "desc" } },
    },
  });
}

export async function getDashboardData(userId: string) {
  const [applications, upcoming] = await Promise.all([
    db.application.findMany({
      where: { userId },
      select: {
        status: true,
        dateApplied: true,
        createdAt: true,
        _count: { select: { interviews: true } },
      },
    }),
    db.interview.findMany({
      where: {
        scheduledAt: { gte: new Date() },
        application: { userId },
      },
      orderBy: { scheduledAt: "asc" },
      take: 5,
      include: {
        application: { select: { id: true, company: true, role: true } },
      },
    }),
  ]);

  return { applications, upcoming };
}
