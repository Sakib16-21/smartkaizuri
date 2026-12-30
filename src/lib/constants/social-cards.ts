export type SocialCardCode =
  | "FAMILY_CARD_2026"
  | "TCB"
  | "OLD_AGE"
  | "WIDOW"
  | "DISABILITY"
  | "MATERNITY"
  | "VGD_VWB"
  | "VGF"
  | "FARMER";

export interface SocialCardDefinition {
  code: SocialCardCode;
  name: string;
  shortName: string;
  benefit: string;
  eligibility: string;
}

export const SOCIAL_CARD_CODES: readonly SocialCardCode[] = [
  "FAMILY_CARD_2026",
  "TCB",
  "OLD_AGE",
  "WIDOW",
  "DISABILITY",
  "MATERNITY",
  "VGD_VWB",
  "VGF",
  "FARMER",
] as const;

export const SOCIAL_SAFETY_CARDS: SocialCardDefinition[] = [
  {
    code: "FAMILY_CARD_2026",
    name: "ফ্যামিলি কার্ড (২০২৬)",
    shortName: "ফ্যামিলি কার্ড",
    benefit: "মাসে ২,০০০–২,৫০০ টাকা ডিজিটাল সহায়তা ও ভর্তুকি পণ্য",
    eligibility:
      "নিম্নআয়ের, ভূমিহীন বা প্রান্তিক পরিবার (পরিবারের নারী প্রধানের নামে)",
  },
  {
    code: "TCB",
    name: "টিসিবি (TCB) ফ্যামিলি কার্ড",
    shortName: "টিসিবি কার্ড",
    benefit: "ভর্তুকি মূল্যে চাল, ডাল, তেল, চিনি ইত্যাদি পণ্য",
    eligibility: "তালিকাভুক্ত নিম্নআয়ের পরিবার",
  },
  {
    code: "OLD_AGE",
    name: "বয়স্ক ভাতা কার্ড",
    shortName: "বয়স্ক ভাতা",
    benefit: "নিয়মিত সরকারি নগদ ভাতা",
    eligibility: "নির্ধারিত বয়সসীমার অসচ্ছল প্রবীণ নাগরিক",
  },
  {
    code: "WIDOW",
    name: "বিধবা ও স্বামী নিগৃহীতা ভাতা কার্ড",
    shortName: "বিধবা ভাতা",
    benefit: "নিয়মিত সরকারি নগদ ভাতা",
    eligibility: "অসচ্ছল বিধবা বা স্বামী নিগৃহীতা নারী",
  },
  {
    code: "DISABILITY",
    name: "প্রতিবন্ধী ভাতা কার্ড",
    shortName: "প্রতিবন্ধী ভাতা",
    benefit: "নিয়মিত সরকারি নগদ ভাতা",
    eligibility: "নিবন্ধিত প্রতিবন্ধী ব্যক্তি",
  },
  {
    code: "MATERNITY",
    name: "মাতৃত্বকালীন ভাতা কার্ড",
    shortName: "মাতৃত্বকালীন ভাতা",
    benefit: "গর্ভকালীন ও প্রসবোত্তর আর্থিক সহায়তা",
    eligibility: "দরিদ্র ও অসচ্ছল গর্ভবতী মা",
  },
  {
    code: "VGD_VWB",
    name: "ভিজিডি (VGD) / ভিডব্লিউবি কার্ড",
    shortName: "ভিজিডি / ভিডব্লিউবি",
    benefit: "নিয়মিত খাদ্য সহায়তা (চাল) ও প্রশিক্ষণ",
    eligibility: "দুস্থ ও অসচ্ছল গ্রামীণ নারী",
  },
  {
    code: "VGF",
    name: "ভিজিএফ (VGF) কার্ড বা স্লিপ",
    shortName: "ভিজিএফ",
    benefit: "দুর্যোগ বা উৎসবকালীন বিনামূল্যে চাল/ত্রাণ",
    eligibility: "অতিদরিদ্র ও ক্ষতিগ্রস্ত পরিবার",
  },
  {
    code: "FARMER",
    name: "কৃষক কার্ড",
    shortName: "কৃষক কার্ড",
    benefit: "সার, বীজ, ভর্তুকি, কৃষিঋণ ও অন্যান্য কৃষি সুবিধা",
    eligibility: "ফসল, মৎস্য বা প্রাণিসম্পদ উৎপাদনে যুক্ত কৃষক ও বর্গাচাষি",
  },
];

export const SOCIAL_CARD_MAP: Record<SocialCardCode, SocialCardDefinition> =
  Object.fromEntries(SOCIAL_SAFETY_CARDS.map((c) => [c.code, c])) as Record<
    SocialCardCode,
    SocialCardDefinition
  >;

export function isValidSocialCardCode(val: string): val is SocialCardCode {
  return (SOCIAL_CARD_CODES as readonly string[]).includes(val);
}
