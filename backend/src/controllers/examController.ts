import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { successResponse, paginatedResponse, errorResponse } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export const getExams = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '10',
      search = '',
      category = '',
      status = '',
      sort = 'createdAt',
      order = 'desc',
    } = req.query as Record<string, string>;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    if (status) {
      where.status = status.toUpperCase();
    }

    const [exams, total] = await Promise.all([
      prisma.exam.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sort]: order },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.exam.count({ where }),
    ]);

    paginatedResponse(res, exams, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error('Get exams error:', error);
    errorResponse(res, 'Failed to fetch exams', 500);
  }
};

export const getExamBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;

    const exam = await prisma.exam.findUnique({
      where: { slug },
      include: {
        category: true,
        results: { orderBy: { publishedAt: 'desc' }, take: 5 },
        admitCards: { orderBy: { publishedAt: 'desc' }, take: 5 },
      },
    });

    if (!exam) {
      errorResponse(res, 'Exam not found', 404);
      return;
    }

    successResponse(res, exam);
  } catch (error) {
    console.error('Get exam by slug error:', error);
    errorResponse(res, 'Failed to fetch exam', 500);
  }
};

export const getCategories = async (_req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { exams: true } } },
      orderBy: { name: 'asc' },
    });
    successResponse(res, categories);
  } catch {
    errorResponse(res, 'Failed to fetch categories', 500);
  }
};

export const saveExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { examId } = req.body;
    const userId = req.user!.id;

    const saved = await prisma.savedExam.upsert({
      where: { userId_examId: { userId, examId } },
      create: { userId, examId },
      update: {},
    });

    successResponse(res, saved, 'Exam saved successfully', 201);
  } catch {
    errorResponse(res, 'Failed to save exam', 500);
  }
};

export const unsaveExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { examId } = req.params;
    const userId = req.user!.id;

    await prisma.savedExam.delete({
      where: { userId_examId: { userId, examId } },
    });

    successResponse(res, null, 'Exam removed from saved');
  } catch {
    errorResponse(res, 'Failed to unsave exam', 500);
  }
};

export const getSavedExams = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const saved = await prisma.savedExam.findMany({
      where: { userId },
      include: { exam: { include: { category: true } } },
      orderBy: { savedAt: 'desc' },
    });

    successResponse(res, saved.map((s) => s.exam));
  } catch {
    errorResponse(res, 'Failed to fetch saved exams', 500);
  }
};
