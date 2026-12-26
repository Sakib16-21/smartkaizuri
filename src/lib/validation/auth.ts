import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("সঠিক ইমেইল ঠিকানা লিখুন।"),
  password: z
    .string()
    .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।")
    .max(128, "পাসওয়ার্ড অনেক বড় হয়েছে।"),
});

export const registerSchema = z
  .object({
    fullNameBn: z
      .string()
      .trim()
      .min(2, "অনুগ্রহ করে আপনার পুরো নাম লিখুন।")
      .max(120, "নাম ১২০ অক্ষরের মধ্যে রাখুন।"),
    email: z
      .string()
      .trim()
      .email("সঠিক ইমেইল ঠিকানা লিখুন।"),
    phone: z
      .string()
      .trim()
      .regex(/^(?:\+88)?01[3-9]\d{8}$/, "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন (যেমন: 017XXXXXXXX)।")
      .optional()
      .or(z.literal("")),
    password: z
      .string()
      .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।")
      .max(128, "পাসওয়ার্ড অনেক বড় হয়েছে।"),
    confirmPassword: z.string(),
  })
  .refine((val) => val.password === val.confirmPassword, {
    path: ["confirmPassword"],
    message: "দুটি পাসওয়ার্ড এক হয়নি।",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("সঠিক ইমেইল ঠিকানা লিখুন।"),
});

export const profileUpdateSchema = z.object({
  full_name_bn: z
    .string()
    .trim()
    .min(2, "অনুগ্রহ করে আপনার নাম লিখুন।")
    .max(120)
    .optional(),
  full_name_en: z.string().trim().max(120).nullable().optional(),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+88)?01[3-9]\d{8}$/, "সঠিক মোবাইল নম্বর লিখুন।")
    .nullable()
    .optional(),
  ward_id: z.string().uuid("সঠিক ওয়ার্ড নির্বাচন করুন।").nullable().optional(),
  preferred_locale: z.enum(["bn", "en"]).optional(),
});

export const deviceTokenSchema = z.object({
  platform: z.enum(["ANDROID", "IOS", "WEB"]),
  push_token: z.string().trim().min(10).max(512),
  device_label: z.string().trim().max(100).optional(),
});
