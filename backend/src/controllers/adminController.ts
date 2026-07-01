import { Request, Response } from 'express';
import slugify from 'slugify';
import prisma from '../utils/prisma';
import { successResponse, errorResponse } from '../utils/response';

// ─── Exams ────────────────────────────────────────────────────────────────────

export const adminCreateExam = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title, department, categoryId, vacancies, salary, qualification,
      ageMin, ageMax, gender, states, applicationStart, applicationEnd,
      examDate, officialWebsite, pdfUrl, status, description,
    } = req.body;

    const slug = slugify(title, { lower: true, strict: true }) + '-' + Date.now();

    const exam = await prisma.exam.create({
      data: {
        title, slug, department, categoryId,
        vacancies: parseInt(vacancies),
        salary, qualification,
        ageMin: parseInt(ageMin),
        ageMax: parseInt(ageMax),
        gender: gender || 'ALL',
        states: states || [],
        applicationStart: new Date(applicationStart),
        applicationEnd: new Date(applicationEnd),
        examDate: examDate ? new Date(examDate) : null,
        officialWebsite, pdfUrl, status: status || 'ACTIVE', description,
      },
      include: { category: true },
    });

    successResponse(res, exam, 'Exam created successfully', 201);
  } catch (error) {
    console.error('Admin create exam error:', error);
    errorResponse(res, 'Failed to create exam', 500);
  }
};

export const adminUpdateExam = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.applicationStart) updateData.applicationStart = new Date(updateData.applicationStart);
    if (updateData.applicationEnd) updateData.applicationEnd = new Date(updateData.applicationEnd);
    if (updateData.examDate) updateData.examDate = new Date(updateData.examDate);
    if (updateData.vacancies) updateData.vacancies = parseInt(updateData.vacancies);
    if (updateData.ageMin) updateData.ageMin = parseInt(updateData.ageMin);
    if (updateData.ageMax) updateData.ageMax = parseInt(updateData.ageMax);

    const exam = await prisma.exam.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    successResponse(res, exam, 'Exam updated successfully');
  } catch (error) {
    console.error('Admin update exam error:', error);
    errorResponse(res, 'Failed to update exam', 500);
  }
};

export const adminDeleteExam = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.exam.delete({ where: { id } });
    successResponse(res, null, 'Exam deleted successfully');
  } catch {
    errorResponse(res, 'Failed to delete exam', 500);
  }
};

// ─── Results ──────────────────────────────────────────────────────────────────

export const adminCreateResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const { examId, title, pdfUrl } = req.body;
    const result = await prisma.result.create({ data: { examId, title, pdfUrl } });
    successResponse(res, result, 'Result added', 201);
  } catch {
    errorResponse(res, 'Failed to add result', 500);
  }
};

export const adminDeleteResult = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.result.delete({ where: { id: req.params.id } });
    successResponse(res, null, 'Result deleted');
  } catch {
    errorResponse(res, 'Failed to delete result', 500);
  }
};

// ─── Admit Cards ──────────────────────────────────────────────────────────────

export const adminCreateAdmitCard = async (req: Request, res: Response): Promise<void> => {
  try {
    const { examId, title, pdfUrl } = req.body;
    const card = await prisma.admitCard.create({ data: { examId, title, pdfUrl } });
    successResponse(res, card, 'Admit card added', 201);
  } catch {
    errorResponse(res, 'Failed to add admit card', 500);
  }
};

export const adminDeleteAdmitCard = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.admitCard.delete({ where: { id: req.params.id } });
    successResponse(res, null, 'Admit card deleted');
  } catch {
    errorResponse(res, 'Failed to delete admit card', 500);
  }
};

// ─── Categories ───────────────────────────────────────────────────────────────

export const adminCreateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, icon } = req.body;
    const slug = slugify(name, { lower: true, strict: true });
    const category = await prisma.category.create({ data: { name, slug, icon } });
    successResponse(res, category, 'Category created', 201);
  } catch {
    errorResponse(res, 'Failed to create category', 500);
  }
};

export const adminDeleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    successResponse(res, null, 'Category deleted');
  } catch {
    errorResponse(res, 'Failed to delete category', 500);
  }
};

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export const adminGetStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [users, exams, results, admitCards] = await Promise.all([
      prisma.user.count(),
      prisma.exam.count(),
      prisma.result.count(),
      prisma.admitCard.count(),
    ]);
    successResponse(res, { users, exams, results, admitCards });
  } catch {
    errorResponse(res, 'Failed to fetch stats', 500);
  }
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const adminGetUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    successResponse(res, users);
  } catch {
    errorResponse(res, 'Failed to fetch users', 500);
  }
};

export const adminDeleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    successResponse(res, null, 'User deleted');
  } catch {
    errorResponse(res, 'Failed to delete user', 500);
  }
};
