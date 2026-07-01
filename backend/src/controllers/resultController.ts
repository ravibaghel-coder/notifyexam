import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { paginatedResponse, errorResponse } from '../utils/response';

export const getResults = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '10', search = '' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where = search
      ? { title: { contains: search, mode: 'insensitive' as const } }
      : {};

    const [results, total] = await Promise.all([
      prisma.result.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { publishedAt: 'desc' },
        include: { exam: { select: { title: true, slug: true, department: true } } },
      }),
      prisma.result.count({ where }),
    ]);

    paginatedResponse(res, results, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch {
    errorResponse(res, 'Failed to fetch results', 500);
  }
};

export const getAdmitCards = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '10', search = '' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where = search
      ? { title: { contains: search, mode: 'insensitive' as const } }
      : {};

    const [cards, total] = await Promise.all([
      prisma.admitCard.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { publishedAt: 'desc' },
        include: { exam: { select: { title: true, slug: true, department: true } } },
      }),
      prisma.admitCard.count({ where }),
    ]);

    paginatedResponse(res, cards, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch {
    errorResponse(res, 'Failed to fetch admit cards', 500);
  }
};
