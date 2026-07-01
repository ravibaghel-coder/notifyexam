import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { successResponse, errorResponse } from '../utils/response';

interface EligibilityInput {
  age: number;
  qualification: string;
  category: string; // GEN, OBC, SC, ST, EWS
  gender: string;   // MALE, FEMALE, OTHER
  state: string;
}

const QUALIFICATION_LEVELS: Record<string, number> = {
  '10th': 1,
  '12th': 2,
  'diploma': 3,
  'graduation': 4,
  'post_graduation': 5,
  'phd': 6,
};

// Age relaxation by category (years)
const AGE_RELAXATION: Record<string, number> = {
  GEN: 0,
  EWS: 0,
  OBC: 3,
  SC: 5,
  ST: 5,
};

export const checkEligibility = async (req: Request, res: Response): Promise<void> => {
  try {
    const { age, qualification, category, gender, state }: EligibilityInput = req.body;

    if (!age || !qualification || !category || !gender) {
      errorResponse(res, 'Please provide all required fields', 400);
      return;
    }

    const relaxation = AGE_RELAXATION[category.toUpperCase()] || 0;
    const effectiveAge = age - relaxation; // subtract relaxation to check against base limits
    const qualLevel = QUALIFICATION_LEVELS[qualification.toLowerCase()] || 0;

    // Build where clause
    const where: Record<string, unknown> = {
      status: { in: ['ACTIVE', 'UPCOMING'] },
      ageMin: { lte: age },
      ageMax: { gte: effectiveAge },
    };

    // Gender filter
    if (gender && gender !== 'OTHER') {
      where.OR = [
        { gender: 'ALL' },
        { gender: gender.toUpperCase() },
      ];
    }

    // State filter
    if (state) {
      where.OR = [
        ...(where.OR as unknown[] || []),
        { states: { isEmpty: true } },
        { states: { has: state } },
      ];
    }

    const allExams = await prisma.exam.findMany({
      where,
      include: { category: true },
      orderBy: { applicationEnd: 'asc' },
    });

    // Filter by qualification
    const eligibleExams = allExams.filter((exam) => {
      const requiredLevel = QUALIFICATION_LEVELS[exam.qualification.toLowerCase()] || 4;
      return qualLevel >= requiredLevel;
    });

    successResponse(res, {
      count: eligibleExams.length,
      exams: eligibleExams.map((exam) => ({
        id: exam.id,
        title: exam.title,
        slug: exam.slug,
        department: exam.department,
        salary: exam.salary,
        vacancies: exam.vacancies,
        applicationEnd: exam.applicationEnd,
        category: exam.category.name,
      })),
    });
  } catch (error) {
    console.error('Eligibility check error:', error);
    errorResponse(res, 'Eligibility check failed', 500);
  }
};
