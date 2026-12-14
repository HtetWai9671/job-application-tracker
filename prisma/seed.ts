import bcrypt from "bcryptjs";
import { PrismaClient, type ApplicationStatus, type InterviewType } from "@prisma/client";

const prisma = new PrismaClient();

const DEMO_EMAIL = "alex@demo.meridian.app";
const DEMO_PASSWORD = "DemoPass123!";
const DEMO_NAME = "Alex Rivera";

function daysAgo(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(12, 0, 0, 0);
  return date;
}

function daysFromNow(days: number, hours: number, minutes = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

type SeedInterview = {
  days: number;
  hours: number;
  minutes?: number;
  type: InterviewType;
  notes?: string;
  outcome?: string;
};

type SeedApplication = {
  company: string;
  role: string;
  jobUrl?: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  status: ApplicationStatus;
  appliedDaysAgo?: number;
  notes?: string;
  interviews?: SeedInterview[];
};

const applications: SeedApplication[] = [
  {
    company: "Stripe",
    role: "Full-Stack Engineer",
    jobUrl: "https://stripe.com/jobs",
    location: "Dublin",
    salaryMin: 70000,
    salaryMax: 85000,
    status: "INTERVIEWING",
    appliedDaysAgo: 18,
    notes: "Referral from a university lab partner. They asked for a short note on a payments edge case.",
    interviews: [
      {
        days: -6,
        hours: 11,
        type: "PHONE",
        notes: "Recruiter screen. Team is payments infrastructure.",
        outcome: "Moved to a technical interview.",
      },
      {
        days: 3,
        hours: 15,
        type: "TECHNICAL",
        notes: "Live coding plus a system-design chat. Prepare API idempotency.",
      },
    ],
  },
  {
    company: "Intercom",
    role: "Software Engineer",
    jobUrl: "https://www.intercom.com/careers",
    location: "Dublin",
    salaryMin: 65000,
    salaryMax: 78000,
    status: "APPLIED",
    appliedDaysAgo: 4,
    notes: "Applied through the graduate portal. Waiting on a recruiter reply.",
  },
  {
    company: "Figma",
    role: "Product Engineer",
    jobUrl: "https://www.figma.com/careers/",
    location: "Remote — EU",
    salaryMin: 80000,
    salaryMax: 95000,
    status: "OFFER",
    appliedDaysAgo: 46,
    notes: "Offer expires next Friday. Compare equity notes in the spreadsheet before deciding.",
    interviews: [
      {
        days: -30,
        hours: 16,
        type: "HR",
        outcome: "Values interview went well.",
      },
      {
        days: -21,
        hours: 17,
        type: "TECHNICAL",
        notes: "Pairing session on a canvas interaction.",
        outcome: "Strong hire from the panel.",
      },
    ],
  },
  {
    company: "Vercel",
    role: "Frontend Engineer",
    jobUrl: "https://vercel.com/careers",
    location: "Remote",
    salaryMin: 75000,
    salaryMax: 90000,
    status: "REJECTED",
    appliedDaysAgo: 33,
    notes: "Rejection email mentioned they wanted more production Next.js experience. Worth reapplying next year.",
    interviews: [
      {
        days: -24,
        hours: 18,
        type: "TECHNICAL",
        notes: "Debugged a caching bug in a take-home review.",
        outcome: "Rejected after the panel.",
      },
    ],
  },
  {
    company: "Linear",
    role: "Software Engineer",
    jobUrl: "https://linear.app/careers",
    location: "Remote — EU",
    status: "WISHLIST",
    notes: "No public graduate role yet. Watch the careers page and tailor a project write-up.",
  },
  {
    company: "Shopify",
    role: "Backend Engineer",
    jobUrl: "https://www.shopify.com/careers",
    location: "Remote",
    salaryMin: 72000,
    salaryMax: 88000,
    status: "INTERVIEWING",
    appliedDaysAgo: 12,
    notes: "Emphasise the inventory service from the final-year project.",
    interviews: [
      {
        days: 1,
        hours: 10,
        minutes: 30,
        type: "PHONE",
        notes: "Recruiter call. Have the project demo link ready.",
      },
    ],
  },
  {
    company: "GitHub",
    role: "Software Engineer",
    jobUrl: "https://github.com/about/careers",
    location: "Remote",
    salaryMin: 78000,
    salaryMax: 96000,
    status: "APPLIED",
    appliedDaysAgo: 9,
    notes: "Submitted the application after a careers webinar.",
  },
  {
    company: "Cloudflare",
    role: "Systems Engineer",
    jobUrl: "https://www.cloudflare.com/careers/",
    location: "London",
    salaryMin: 68000,
    salaryMax: 82000,
    status: "REJECTED",
    appliedDaysAgo: 52,
    notes: "Rejected without an interview. The role asked for more networking depth than I have.",
  },
  {
    company: "Notion",
    role: "Full-Stack Engineer",
    jobUrl: "https://www.notion.com/careers",
    location: "Dublin",
    salaryMin: 70000,
    salaryMax: 84000,
    status: "APPLIED",
    appliedDaysAgo: 2,
    notes: "Cover letter focused on the collaborative editor prototype.",
  },
  {
    company: "Datadog",
    role: "Software Engineer",
    jobUrl: "https://careers.datadoghq.com/",
    location: "Dublin",
    status: "WISHLIST",
    notes: "Interesting observability team. Read their engineering blog before applying.",
  },
  {
    company: "Revolut",
    role: "Backend Engineer",
    jobUrl: "https://www.revolut.com/careers/",
    location: "London",
    salaryMin: 74000,
    salaryMax: 90000,
    status: "INTERVIEWING",
    appliedDaysAgo: 27,
    notes: "Fast process. They want a short story about a production incident.",
    interviews: [
      {
        days: -14,
        hours: 9,
        type: "HR",
        outcome: "Passed to onsite.",
      },
      {
        days: 6,
        hours: 13,
        type: "ONSITE",
        notes: "Half day in the London office. Two coding rounds and a hiring manager chat.",
      },
    ],
  },
  {
    company: "Monzo",
    role: "Graduate Software Engineer",
    jobUrl: "https://monzo.com/careers/",
    location: "London",
    salaryMin: 48000,
    salaryMax: 55000,
    status: "OFFER",
    appliedDaysAgo: 61,
    notes: "Graduate scheme offer. Start date would be September. Ask about rotation teams.",
    interviews: [
      {
        days: -40,
        hours: 14,
        type: "PHONE",
        outcome: "Moved forward.",
      },
      {
        days: -28,
        hours: 11,
        type: "TECHNICAL",
        notes: "Take-home review on a ledger service.",
        outcome: "Offer extended.",
      },
    ],
  },
  {
    company: "Canva",
    role: "Frontend Engineer",
    jobUrl: "https://www.canva.com/careers/",
    location: "Remote",
    salaryMin: 69000,
    salaryMax: 83000,
    status: "REJECTED",
    appliedDaysAgo: 22,
    notes: "Friendly rejection. They suggested applying again after shipping a public UI project.",
    interviews: [
      {
        days: -16,
        hours: 12,
        type: "HR",
        outcome: "Did not move to the technical round.",
      },
    ],
  },
  {
    company: "Atlassian",
    role: "Full-Stack Engineer",
    jobUrl: "https://www.atlassian.com/company/careers",
    location: "Remote",
    salaryMin: 71000,
    salaryMax: 86000,
    status: "APPLIED",
    appliedDaysAgo: 15,
    notes: "Used the referral form from a careers fair. No reply yet.",
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { name: DEMO_NAME, passwordHash },
    create: { name: DEMO_NAME, email: DEMO_EMAIL, passwordHash },
  });

  await prisma.application.deleteMany({ where: { userId: user.id } });

  for (const application of applications) {
    await prisma.application.create({
      data: {
        userId: user.id,
        company: application.company,
        role: application.role,
        jobUrl: application.jobUrl,
        location: application.location,
        salaryMin: application.salaryMin,
        salaryMax: application.salaryMax,
        status: application.status,
        dateApplied:
          application.appliedDaysAgo === undefined ? null : daysAgo(application.appliedDaysAgo),
        notes: application.notes,
        interviews: {
          create: (application.interviews ?? []).map((interview) => ({
            scheduledAt: daysFromNow(interview.days, interview.hours, interview.minutes),
            type: interview.type,
            notes: interview.notes,
            outcome: interview.outcome,
          })),
        },
      },
    });
  }

  console.log(`Seeded ${applications.length} applications for ${DEMO_EMAIL}`);
  console.log(`Demo password: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
