/**
 * Clearly marked placeholder dataset used ONLY when Supabase env vars are not
 * configured yet. Zero invented official fees, budgets, names, or phone numbers.
 */
import type { AvailabilityStatus, ProjectStatus } from "@/types/api";

export interface PublicNotice {
  id: string;
  title_bn: string;
  title_en: string | null;
  summary_bn: string | null;
  body_bn: string;
  category: string;
  status: string;
  is_important: boolean;
  published_at: string | null;
  expires_at: string | null;
  is_placeholder: boolean;
  attachments?: {
    id: string;
    file_name: string;
    storage_path: string;
    mime_type: string;
    file_size_bytes: number;
  }[];
}

export interface PublicService {
  id: string;
  category_id: string;
  category_name_bn?: string;
  slug: string;
  name_bn: string;
  name_en: string | null;
  short_desc_bn: string | null;
  description_bn: string;
  eligibility_bn: string | null;
  required_docs_bn: string[];
  official_fee_bdt: number | null;
  fee_note_bn: string | null;
  fee_is_verified: boolean;
  processing_time_bn: string | null;
  processing_is_verified: boolean;
  application_procedure_bn: string | null;
  responsible_office_bn: string | null;
  contact_info_bn: string | null;
  supports_online_application: boolean;
  is_placeholder: boolean;
}

export interface PublicAvailabilityItem {
  id: string;
  representative_id: string;
  status: AvailabilityStatus;
  status_note_bn: string | null;
  expected_return_at: string | null;
  updated_at: string;
  representative: {
    id: string;
    role_type: string;
    name_bn: string;
    designation_bn: string;
    ward_id: string | null;
    public_phone: string | null;
    photo_path: string | null;
    is_placeholder: boolean;
  };
}

export interface PublicWard {
  id: string;
  ward_number: number;
  name_bn: string;
  name_en: string;
  boundary_note_bn: string | null;
}

export interface PublicProject {
  id: string;
  title_bn: string;
  category: string;
  ward_id: string | null;
  ward_number?: number | null;
  description_bn: string;
  budget_bdt: number | null;
  budget_is_verified: boolean;
  budget_approved_for_public: boolean;
  funding_source_bn: string | null;
  status: ProjectStatus;
  progress_percent: number;
  start_date: string | null;
  expected_completion_date: string | null;
  actual_completion_date: string | null;
  is_placeholder: boolean;
}

export interface PublicEmergencyContact {
  id: string;
  category: string;
  title_bn: string;
  title_en: string | null;
  phone: string;
  alternate_phone: string | null;
  note_bn: string | null;
  is_verified: boolean;
}

export const FALLBACK_WARDS: PublicWard[] = Array.from({ length: 9 }, (_, i) => ({
  id: `00000000-0000-4000-8000-00000000000${i + 1}`,
  ward_number: i + 1,
  name_bn: `ওয়ার্ড নং ${["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"][i]}`,
  name_en: `Ward ${i + 1}`,
  boundary_note_bn: "নমুনা তথ্য: যাচাইকৃত সীমানা ও গ্রামের তালিকা কার্যালয় থেকে হালনাগাদ করা হবে।",
}));

export const FALLBACK_AVAILABILITY: PublicAvailabilityItem[] = [
  {
    id: "avail-chairman",
    representative_id: "rep-chairman",
    status: "OFFICE_CLOSED",
    status_note_bn: "নমুনা তথ্য: সুপাবেজ সংযোগ শেষে লাইভ আপডেট দেখানো হবে।",
    expected_return_at: null,
    updated_at: "2026-12-24T06:00:00.000Z",
    representative: {
      id: "rep-chairman",
      role_type: "CHAIRMAN",
      name_bn: "চেয়ারম্যান (তথ্য যাচাইয়ের অপেক্ষায়)",
      designation_bn: "চেয়ারম্যান, কৈজুরী ইউনিয়ন পরিষদ",
      ward_id: null,
      public_phone: null,
      photo_path: null,
      is_placeholder: true,
    },
  },
  {
    id: "avail-secretary",
    representative_id: "rep-secretary",
    status: "OFFICE_CLOSED",
    status_note_bn: "নমুনা তথ্য: সুপাবেজ সংযোগ শেষে লাইভ আপডেট দেখানো হবে।",
    expected_return_at: null,
    updated_at: "2026-12-24T06:00:00.000Z",
    representative: {
      id: "rep-secretary",
      role_type: "SECRETARY",
      name_bn: "সচিব (তথ্য যাচাইয়ের অপেক্ষায়)",
      designation_bn: "সচিব, কৈজুরী ইউনিয়ন পরিষদ",
      ward_id: null,
      public_phone: null,
      photo_path: null,
      is_placeholder: true,
    },
  },
];

export const FALLBACK_NOTICES: PublicNotice[] = [
  {
    id: "sample-notice-1",
    title_bn: "স্মার্ট কৈজুরী ডিজিটাল পোর্টালে স্বাগতম (নমুনা নোটিশ)",
    title_en: "Welcome to Smart Kaijuri (Sample Notice)",
    summary_bn:
      "এটি একটি নমুনা নোটিশ। ইউনিয়ন পরিষদ কার্যালয় থেকে যাচাইকৃত সরকারি নোটিশ এখানে প্রকাশ করা হবে।",
    body_bn:
      "কৈজুরী ইউনিয়ন পরিষদের নাগরিকদের জন্য অনলাইন তথ্য সেবা চালু করার প্রস্তুতি চলছে। এই পোর্টালে নোটিশ, প্রয়োজনীয় কাগজপত্রের তালিকা, চেয়ারম্যান ও সদস্যদের সর্বশেষ জানানো উপস্থিতি এবং অভিযোগ নিষ্পত্তির অবস্থা দেখা যাবে।\n\nগুরুত্বপূর্ণ: সরকারি সনদ সরাসরি এই ওয়েবসাইট থেকে ইস্যু করা হয় না। প্রয়োজনীয় কাগজপত্র নিয়ে নির্ধারিত সময়ে ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
    category: "URGENT",
    status: "PUBLISHED",
    is_important: true,
    published_at: "2026-12-24T04:00:00.000Z",
    expires_at: null,
    is_placeholder: true,
    attachments: [],
  },
  {
    id: "sample-notice-2",
    title_bn: "নাগরিক সেবার ফি ও সময়সূচি যাচাই চলছে (নমুনা নোটিশ)",
    title_en: "Service Fee Verification Notice",
    summary_bn:
      "সরকারি নিয়ম অনুযায়ী সকল সেবার নির্ধারিত ফি ও সময়সূচি কার্যালয় থেকে যাচাইয়ের পর প্রকাশ করা হবে।",
    body_bn:
      "কোনো যাচাইবিহীন ফি বা সময়সীমা এই পোর্টালে দেখানো হবে না। অফিসিয়াল অনুমোদনের পর প্রতিটি সেবার বিস্তারিত পাতায় সঠিক ফি ও প্রয়োজনীয় কাগজপত্র যুক্ত করা হবে।",
    category: "SERVICE",
    status: "PUBLISHED",
    is_important: false,
    published_at: "2026-12-23T04:00:00.000Z",
    expires_at: null,
    is_placeholder: true,
    attachments: [],
  },
];

export const FALLBACK_SERVICES: PublicService[] = [
  {
    id: "svc-1",
    category_id: "cat-reg",
    category_name_bn: "নিবন্ধন সংক্রান্ত সেবা",
    slug: "birth-registration",
    name_bn: "জন্ম নিবন্ধন সংক্রান্ত সেবা",
    name_en: "Birth Registration Services",
    short_desc_bn: "নতুন জন্ম নিবন্ধন ও তথ্য সংশোধনের প্রয়োজনীয় নির্দেশিকা",
    description_bn:
      "জন্ম ও মৃত্যু নিবন্ধন আইন অনুযায়ী ইউনিয়ন পরিষদে প্রয়োজনীয় কাগজপত্র জমা দিয়ে আবেদন প্রক্রিয়ায় সহায়তা নেওয়া যায়। এই পোর্টালে সরাসরি সরকারি সনদ ইস্যু করা হয় না।",
    eligibility_bn: "কৈজুরী ইউনিয়নের স্থায়ী বাসিন্দা অথবা এই ইউনিয়নে জন্মগ্রহণকারী ব্যক্তি।",
    required_docs_bn: [
      "শিশুর টিকা কার্ড বা হাসপাতালের ছাড়পত্র (প্রযোজ্য ক্ষেত্রে)",
      "পিতা ও মাতার জাতীয় পরিচয়পত্র / জন্ম নিবন্ধন সনদ",
      "বয়স প্রমাণের প্রয়োজনীয় কাগজ (বড়দের ক্ষেত্রে)",
    ],
    official_fee_bdt: null,
    fee_note_bn: "সরকারি নির্ধারিত ফি — ইউনিয়ন পরিষদ অফিস থেকে যাচাই করে যুক্ত করা হবে।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn:
      "প্রয়োজনীয় কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে সচিবের কক্ষে যোগাযোগ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-2",
    category_id: "cat-reg",
    category_name_bn: "নিবন্ধন সংক্রান্ত সেবা",
    slug: "death-registration",
    name_bn: "মৃত্যু নিবন্ধন সংক্রান্ত সেবা",
    name_en: "Death Registration Services",
    short_desc_bn: "মৃত্যু নিবন্ধনের নিয়ম ও প্রয়োজনীয় কাগজপত্র",
    description_bn:
      "মৃত্যু নিবন্ধনের জন্য প্রয়োজনীয় তথ্য ও কাগজপত্রের নির্দেশিকা। চূড়ান্ত নিবন্ধন সরকারি নিয়ম অনুযায়ী কার্যালয়ে সম্পন্ন হয়।",
    eligibility_bn: "কৈজুরী ইউনিয়নের বাসিন্দার মৃত্যু সংক্রান্ত তথ্য প্রদানকারী পরিবারের সদস্য।",
    required_docs_bn: [
      "মৃত ব্যক্তির জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন (থাকলে)",
      "হাসপাতাল/ডাক্তারের প্রত্যয়নপত্র (প্রযোজ্য ক্ষেত্রে)",
      "আবেদনকারীর পরিচয়পত্র",
    ],
    official_fee_bdt: null,
    fee_note_bn: "সরকারি নির্ধারিত ফি — যাচাইয়ের অপেক্ষায়।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "প্রয়োজনীয় কাগজপত্রসহ ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-3",
    category_id: "cat-cert",
    category_name_bn: "সনদ ও প্রত্যয়নপত্র",
    slug: "citizenship-certificate",
    name_bn: "নাগরিকত্ব সনদ",
    name_en: "Citizenship Certificate",
    short_desc_bn: "স্থায়ী নাগরিকত্ব প্রমাণের সনদের নির্দেশিকা",
    description_bn: "ইউনিয়নের স্থায়ী বাসিন্দাদের জন্য নাগরিকত্ব সনদ সংগ্রহের নিয়ম ও প্রয়োজনীয় কাগজপত্র।",
    eligibility_bn: "কৈজুরী ইউনিয়নের স্থায়ী বাসিন্দা।",
    required_docs_bn: [
      "জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন সনদের কপি",
      "সংশ্লিষ্ট ওয়ার্ড সদস্যের সুপারিশ (প্রয়োজনে)",
      "পাসপোর্ট সাইজের ছবি (প্রয়োজনে)",
    ],
    official_fee_bdt: null,
    fee_note_bn: "নির্ধারিত ফি — কার্যালয়ের অনুমোদন সাপেক্ষে হালনাগাদ হবে।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "সংশ্লিষ্ট কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে আবেদন করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-4",
    category_id: "cat-cert",
    category_name_bn: "সনদ ও প্রত্যয়নপত্র",
    slug: "heirship-certificate",
    name_bn: "ওয়ারিশ সনদ",
    name_en: "Heirship Certificate",
    short_desc_bn: "উত্তরাধিকারী / ওয়ারিশ সনদ পাওয়ার নির্দেশিকা",
    description_bn: "মৃত ব্যক্তির বৈধ উত্তরাধিকারী নির্ধারণের জন্য ওয়ারিশ সনদের আবেদন প্রক্রিয়া ও প্রয়োজনীয় নথিপত্র।",
    eligibility_bn: "মৃত ব্যক্তির বৈধ উত্তরাধিকারীগণ।",
    required_docs_bn: [
      "মৃত ব্যক্তির মৃত্যু নিবন্ধন সনদ",
      "মৃত ব্যক্তি ও সকল ওয়ারিশের পরিচয়পত্র / জন্ম নিবন্ধন",
      "সংশ্লিষ্ট ওয়ার্ড সদস্যের যাচাইকৃত প্রত্যয়ন",
    ],
    official_fee_bdt: null,
    fee_note_bn: "নির্ধারিত ফি — কার্যালয়ের অনুমোদন সাপেক্ষে হালনাগাদ হবে।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "সকল ওয়ারিশের সঠিক তথ্যসহ কার্যালয়ে জমা দিয়ে যাচাই শেষে গ্রহণ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-5",
    category_id: "cat-cert",
    category_name_bn: "সনদ ও প্রত্যয়নপত্র",
    slug: "character-certificate",
    name_bn: "চারিত্রিক সনদ",
    name_en: "Character Certificate",
    short_desc_bn: "চারিত্রিক সনদের প্রয়োজনীয় কাগজপত্র ও নিয়ম",
    description_bn: "শিক্ষা বা কর্মসংস্থানসহ বিভিন্ন প্রয়োজনে চারিত্রিক সনদ সংগ্রহের তথ্য।",
    eligibility_bn: "কৈজুরী ইউনিয়নের বাসিন্দা।",
    required_docs_bn: [
      "জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন সনদের কপি",
      "সংশ্লিষ্ট ওয়ার্ড সদস্যের প্রত্যয়ন (প্রযোজ্য ক্ষেত্রে)",
    ],
    official_fee_bdt: null,
    fee_note_bn: "নির্ধারিত ফি — যাচাইয়ের অপেক্ষায়।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "প্রয়োজনীয় কাগজপত্রসহ ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-6",
    category_id: "cat-trade",
    category_name_bn: "ব্যবসা ও লাইসেন্স",
    slug: "trade-license",
    name_bn: "ট্রেড লাইসেন্স",
    name_en: "Trade License",
    short_desc_bn: "নতুন ট্রেড লাইসেন্স ও নবায়ন সংক্রান্ত তথ্য",
    description_bn: "কৈজুরী ইউনিয়নের মধ্যে বৈধ ব্যবসা পরিচালনার জন্য ট্রেড লাইসেন্স আবেদন ও নবায়নের নির্দেশিকা।",
    eligibility_bn: "ইউনিয়নের আওতাভুক্ত ব্যবসাপ্রতিষ্ঠানের স্বত্বাধিকারী।",
    required_docs_bn: [
      "আবেদনকারীর জাতীয় পরিচয়পত্র",
      "দোকান বা ব্যবসার ভাড়ার চুক্তিপত্র / মালিকানার কাগজ",
      "হোল্ডিং ট্যাক্স পরিশোধের রশিদ (প্রযোজ্য ক্ষেত্রে)",
    ],
    official_fee_bdt: null,
    fee_note_bn: "ব্যবসার ধরন অনুযায়ী নির্ধারিত সরকারি ফি — যাচাইয়ের অপেক্ষায়।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "ব্যবসার তথ্য ও প্রয়োজনীয় নথিপত্র নিয়ে সচিবের দপ্তরে যোগাযোগ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-7",
    category_id: "cat-cert",
    category_name_bn: "সনদ ও প্রত্যয়নপত্র",
    slug: "attestation-certificate",
    name_bn: "প্রত্যয়নপত্র",
    name_en: "General Attestation",
    short_desc_bn: "সাধারণ প্রত্যয়নপত্র সংগ্রহের নির্দেশিকা",
    description_bn: "বিভিন্ন প্রশাসনিক কাজে প্রয়োজনীয় সাধারণ প্রত্যয়নপত্র সংগ্রহের তথ্য।",
    eligibility_bn: "কৈজুরী ইউনিয়নের বাসিন্দা।",
    required_docs_bn: [
      "আবেদনকারীর পরিচয়পত্র বা জন্ম নিবন্ধন",
      "সংশ্লিষ্ট বিষয়ের সহায়ক কাগজপত্র",
    ],
    official_fee_bdt: null,
    fee_note_bn: "নির্ধারিত ফি — যাচাইয়ের অপেক্ষায়।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "প্রয়োজনীয় কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
  {
    id: "svc-8",
    category_id: "cat-other",
    category_name_bn: "অন্যান্য সেবা",
    slug: "other-up-services",
    name_bn: "অন্যান্য অনুমোদিত ইউনিয়ন পরিষদ সেবা",
    name_en: "Other Approved UP Services",
    short_desc_bn: "পারিবারিক সনদ, অবিবাহিত সনদ ও অন্যান্য নাগরিক সেবা",
    description_bn: "ইউনিয়ন পরিষদ কর্তৃক প্রদত্ত অন্যান্য অনুমোদিত সেবা ও পরামর্শের তথ্য।",
    eligibility_bn: "কৈজুরী ইউনিয়নের সকল নাগরিক।",
    required_docs_bn: ["সেবার ধরন অনুযায়ী প্রয়োজনীয় পরিচয়পত্র ও সহায়ক কাগজপত্র"],
    official_fee_bdt: null,
    fee_note_bn: "যাচাইয়ের অপেক্ষায়।",
    fee_is_verified: false,
    processing_time_bn: "যাচাইয়ের অপেক্ষায়",
    processing_is_verified: false,
    application_procedure_bn: "বিস্তারিত জানতে সরাসরি ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
    responsible_office_bn: "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়",
    contact_info_bn: "কার্যালয়ের যাচাইকৃত ফোন নম্বর শীঘ্রই যুক্ত হবে।",
    supports_online_application: false,
    is_placeholder: true,
  },
];

export const FALLBACK_PROJECTS: PublicProject[] = [
  {
    id: "sample-proj-1",
    title_bn: "গ্রামীণ সড়ক সংস্কার কার্যক্রম (নমুনা প্রকল্প)",
    category: "ROAD",
    ward_id: null,
    ward_number: null,
    description_bn:
      "এটি একটি নমুনা প্রকল্পের তথ্য। অনুমোদিত প্রকৃত উন্নয়ন প্রকল্প এবং যাচাইকৃত বাজেট কার্যালয় থেকে প্রকাশ করা হবে।",
    budget_bdt: null,
    budget_is_verified: false,
    budget_approved_for_public: false,
    funding_source_bn: "যাচাইয়ের অপেক্ষায়",
    status: "PLANNED",
    progress_percent: 0,
    start_date: null,
    expected_completion_date: null,
    actual_completion_date: null,
    is_placeholder: true,
  },
];

export const FALLBACK_EMERGENCY_CONTACTS: PublicEmergencyContact[] = [
  {
    id: "em-999",
    category: "POLICE",
    title_bn: "জাতীয় জরুরি সেবা (পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স)",
    title_en: "National Emergency Service",
    phone: "999",
    alternate_phone: null,
    note_bn: "২৪ ঘণ্টা টোল-ফ্রি জাতীয় জরুরি সহায়তা",
    is_verified: true,
  },
  {
    id: "em-333",
    category: "DISASTER",
    title_bn: "সরকারি তথ্য ও সেবা (বাংলাদেশ)",
    title_en: "Government Info & Service",
    phone: "333",
    alternate_phone: null,
    note_bn: "সরকারি সেবা ও তথ্য জানতে কল করুন",
    is_verified: true,
  },
  {
    id: "em-109",
    category: "OTHER",
    title_bn: "নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন",
    title_en: "Women & Children Helpline",
    phone: "109",
    alternate_phone: null,
    note_bn: "২৪ ঘণ্টা টোল-ফ্রি সহায়তা",
    is_verified: true,
  },
];
