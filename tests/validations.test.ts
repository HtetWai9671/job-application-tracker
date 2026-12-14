import { describe, expect, it } from "vitest";

import {
  applicationSchema,
  interviewSchema,
  normalizeApplicationForm,
  signInSchema,
  signUpSchema,
} from "@/lib/validations";

const validApplication = {
  company: "Stripe",
  role: "Full-Stack Engineer",
  jobUrl: "https://stripe.com/jobs",
  location: "Dublin",
  salaryMin: 70000,
  salaryMax: 85000,
  status: "APPLIED" as const,
  dateApplied: "2026-12-01",
  notes: "Referral.",
};

describe("signUpSchema", () => {
  it("accepts a graduate account and lowercases the email", () => {
    const parsed = signUpSchema.parse({
      name: "  Alex Rivera  ",
      email: "Alex@Demo.Meridian.app",
      password: "DemoPass123!",
    });

    expect(parsed).toMatchObject({
      name: "Alex Rivera",
      email: "alex@demo.meridian.app",
    });
  });

  it("rejects a short name, a bad email, and a password without a number", () => {
    const parsed = signUpSchema.safeParse({
      name: "A",
      email: "not-an-email",
      password: "longpassword",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      expect(errors.name?.[0]).toMatch(/at least 2/);
      expect(errors.email?.[0]).toMatch(/valid email/);
      expect(errors.password?.[0]).toMatch(/letter and one number/);
    }
  });
});

describe("signInSchema", () => {
  it("requires a password", () => {
    const parsed = signInSchema.safeParse({ email: "alex@demo.meridian.app", password: "" });
    expect(parsed.success).toBe(false);
  });
});

describe("applicationSchema", () => {
  it("accepts optional salary and link when they are left blank", () => {
    const parsed = applicationSchema.parse({
      ...validApplication,
      jobUrl: "",
      location: "",
      salaryMin: null,
      salaryMax: null,
      dateApplied: "",
      notes: "",
      status: "WISHLIST",
    });

    expect(parsed.jobUrl).toBe("");
    expect(parsed.salaryMin).toBeNull();
  });

  it("rejects a salary range that runs backwards", () => {
    const parsed = applicationSchema.safeParse({
      ...validApplication,
      salaryMin: 90000,
      salaryMax: 70000,
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.salaryMax?.[0]).toMatch(/cannot be higher/);
    }
  });

  it("rejects javascript URLs and impossible dates", () => {
    const parsed = applicationSchema.safeParse({
      ...validApplication,
      jobUrl: "javascript:alert(1)",
      dateApplied: "2026-02-31",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      expect(errors.jobUrl?.[0]).toMatch(/http/);
      expect(errors.dateApplied?.[0]).toMatch(/calendar date/);
    }
  });
});

describe("normalizeApplicationForm", () => {
  it("turns an empty form into field errors", () => {
    const result = normalizeApplicationForm(new FormData());
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.company?.[0]).toMatch(/required/);
      expect(result.fieldErrors.role?.[0]).toMatch(/required/);
      expect(result.fieldErrors.status?.[0]).toMatch(/status/);
    }
  });

  it("accepts commas in salary and trims text", () => {
    const formData = new FormData();
    formData.set("company", "  Notion  ");
    formData.set("role", "Full-Stack Engineer");
    formData.set("jobUrl", "");
    formData.set("location", "Dublin");
    formData.set("salaryMin", "70,000");
    formData.set("salaryMax", "84000");
    formData.set("status", "APPLIED");
    formData.set("dateApplied", "2026-12-12");
    formData.set("notes", "");

    const result = normalizeApplicationForm(formData);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.company).toBe("Notion");
      expect(result.data.salaryMin).toBe(70000);
      expect(result.data.salaryMax).toBe(84000);
    }
  });

  it("reports a salary and a missing company together", () => {
    const formData = new FormData();
    formData.set("salaryMin", "80k");
    formData.set("status", "APPLIED");

    const result = normalizeApplicationForm(formData);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.salaryMin?.[0]).toMatch(/whole number/);
      expect(result.fieldErrors.company?.[0]).toMatch(/required/);
    }
  });
});

describe("interviewSchema", () => {
  it("requires a timezone on the timestamp and a known type", () => {
    expect(
      interviewSchema.safeParse({
        scheduledAt: "2026-12-20T15:30",
        type: "PHONE",
        notes: "",
        outcome: "",
      }).success,
    ).toBe(false);

    const parsed = interviewSchema.parse({
      scheduledAt: "2026-12-20T15:30:00.000Z",
      type: "ONSITE",
      notes: "Bring a notebook.",
      outcome: "",
    });

    expect(parsed.type).toBe("ONSITE");
  });
});
