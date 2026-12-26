import type {
  ApplicationStatus,
  AvailabilityStatus,
  ComplaintStatus,
  NoticeStatus,
  ProjectStatus,
} from "@/types/api";

export interface BadgeMeta {
  labelBn: string;
  labelEn: string;
  className: string;
}

export const AVAILABILITY_META: Record<AvailabilityStatus, BadgeMeta> = {
  PRESENT: {
    labelBn: "উপস্থিত",
    labelEn: "Present",
    className: "bg-[#e3f5ec] text-[#00523c] border-[#a8dbc3]",
  },
  ABSENT: {
    labelBn: "অনুপস্থিত",
    labelEn: "Absent",
    className: "bg-[#fdf2f4] text-[#8f1024] border-[#f2c6cc]",
  },
  OUT_OF_OFFICE: {
    labelBn: "অফিসের বাইরে",
    labelEn: "Out of Office",
    className: "bg-[#fff6e5] text-[#8a5200] border-[#f5d599]",
  },
  ON_LEAVE: {
    labelBn: "ছুটিতে",
    labelEn: "On Leave",
    className: "bg-[#edf3ff] text-[#1e4a8c] border-[#bfd3f5]",
  },
  OFFICE_CLOSED: {
    labelBn: "আজ অফিস কার্যক্রম বন্ধ",
    labelEn: "Office Closed Today",
    className: "bg-[#fdf2f4] text-[#8f1024] border-[#f2c6cc]",
  },
};

export const COMPLAINT_STATUS_META: Record<ComplaintStatus, BadgeMeta> = {
  SUBMITTED: {
    labelBn: "জমা হয়েছে",
    labelEn: "Submitted",
    className: "bg-[#edf3ff] text-[#1e4a8c] border-[#bfd3f5]",
  },
  UNDER_REVIEW: {
    labelBn: "পর্যালোচনায়",
    labelEn: "Under Review",
    className: "bg-[#fff6e5] text-[#8a5200] border-[#f5d599]",
  },
  ASSIGNED: {
    labelBn: "দায়িত্ব দেওয়া হয়েছে",
    labelEn: "Assigned",
    className: "bg-[#e9f5f8] text-[#135469] border-[#b2dce8]",
  },
  IN_PROGRESS: {
    labelBn: "কাজ চলমান",
    labelEn: "In Progress",
    className: "bg-[#fff6e5] text-[#8a5200] border-[#f5d599]",
  },
  RESOLVED: {
    labelBn: "সমাধান হয়েছে",
    labelEn: "Resolved",
    className: "bg-[#e3f5ec] text-[#00523c] border-[#a8dbc3]",
  },
  REJECTED: {
    labelBn: "বাতিল",
    labelEn: "Rejected",
    className: "bg-[#fdf2f4] text-[#8f1024] border-[#f2c6cc]",
  },
};

export const APPLICATION_STATUS_META: Record<ApplicationStatus, BadgeMeta> = {
  SUBMITTED: {
    labelBn: "জমা হয়েছে",
    labelEn: "Submitted",
    className: "bg-[#edf3ff] text-[#1e4a8c] border-[#bfd3f5]",
  },
  UNDER_REVIEW: {
    labelBn: "অপেক্ষমাণ / যাচাই চলছে",
    labelEn: "Under Review",
    className: "bg-[#fff6e5] text-[#8a5200] border-[#f5d599]",
  },
  DOCUMENTS_NEEDED: {
    labelBn: "অতিরিক্ত কাগজপত্র প্রয়োজন",
    labelEn: "Documents Needed",
    className: "bg-[#fff1e6] text-[#9a3b00] border-[#f5c7a3]",
  },
  APPROVED: {
    labelBn: "অনুমোদিত",
    labelEn: "Approved",
    className: "bg-[#e3f5ec] text-[#00523c] border-[#a8dbc3]",
  },
  READY_FOR_COLLECTION: {
    labelBn: "সংগ্রহের জন্য প্রস্তুত",
    labelEn: "Ready for Collection",
    className: "bg-[#e3f5ec] text-[#00523c] border-[#a8dbc3]",
  },
  REJECTED: {
    labelBn: "বাতিল",
    labelEn: "Rejected",
    className: "bg-[#fdf2f4] text-[#8f1024] border-[#f2c6cc]",
  },
  CANCELLED: {
    labelBn: "প্রত্যাহার করা হয়েছে",
    labelEn: "Cancelled",
    className: "bg-[#f2f4f3] text-[#4c5b56] border-[#d3dcd8]",
  },
};

export const PROJECT_STATUS_META: Record<ProjectStatus, BadgeMeta> = {
  PLANNED: {
    labelBn: "পরিকল্পিত",
    labelEn: "Planned",
    className: "bg-[#edf3ff] text-[#1e4a8c] border-[#bfd3f5]",
  },
  ONGOING: {
    labelBn: "চলমান",
    labelEn: "Ongoing",
    className: "bg-[#fff6e5] text-[#8a5200] border-[#f5d599]",
  },
  COMPLETED: {
    labelBn: "সম্পন্ন",
    labelEn: "Completed",
    className: "bg-[#e3f5ec] text-[#00523c] border-[#a8dbc3]",
  },
  SUSPENDED: {
    labelBn: "স্থগিত",
    labelEn: "Suspended",
    className: "bg-[#fdf2f4] text-[#8f1024] border-[#f2c6cc]",
  },
};

export const NOTICE_STATUS_META: Record<NoticeStatus, BadgeMeta> = {
  DRAFT: {
    labelBn: "খসড়া",
    labelEn: "Draft",
    className: "bg-[#f2f4f3] text-[#4c5b56] border-[#d3dcd8]",
  },
  PENDING_APPROVAL: {
    labelBn: "অনুমোদনের অপেক্ষায়",
    labelEn: "Pending Approval",
    className: "bg-[#fff6e5] text-[#8a5200] border-[#f5d599]",
  },
  PUBLISHED: {
    labelBn: "প্রকাশিত",
    labelEn: "Published",
    className: "bg-[#e3f5ec] text-[#00523c] border-[#a8dbc3]",
  },
  ARCHIVED: {
    labelBn: "সংরক্ষিত",
    labelEn: "Archived",
    className: "bg-[#f2f4f3] text-[#4c5b56] border-[#d3dcd8]",
  },
};

export const NOTICE_CATEGORY_LABELS: Record<string, string> = {
  GENERAL: "সাধারণ",
  URGENT: "জরুরি",
  SERVICE: "নাগরিক সেবা",
  DEVELOPMENT: "উন্নয়ন কাজ",
  MEETING: "সভা",
  TENDER: "দরপত্র",
  PUBLIC_HEALTH: "জনস্বাস্থ্য",
  OTHER: "অন্যান্য",
};

export const COMPLAINT_CATEGORY_LABELS: Record<string, string> = {
  ROAD: "রাস্তাঘাট সমস্যা",
  DRAINAGE: "পয়ঃনিষ্কাশন / ড্রেনেজ",
  WATER: "পানি সরবরাহ",
  PUBLIC_FACILITY: "জনসুবিধা / স্থাপনা",
  SERVICE_DELAY: "সেবা পেতে বিলম্ব",
  OTHER: "অন্যান্য সমস্যা",
};

export const PROJECT_CATEGORY_LABELS: Record<string, string> = {
  ROAD: "রাস্তা নির্মাণ/সংস্কার",
  CULVERT_BRIDGE: "কালভার্ট / সেতু",
  DRAINAGE: "ড্রেনেজ ব্যবস্থা",
  WATER_SANITATION: "পানি ও স্যানিটেশন",
  EDUCATION: "শিক্ষা প্রতিষ্ঠান উন্নয়ন",
  HEALTH: "স্বাস্থ্যসেবা",
  AGRICULTURE: "কৃষি সহায়তা",
  ELECTRICITY: "বিদ্যুৎ / সড়কবাতি",
  OTHER: "অন্যান্য",
};

export const INSTITUTION_TYPE_LABELS: Record<string, string> = {
  SCHOOL: "বিদ্যালয়",
  MADRASA: "মাদ্রাসা",
  MOSQUE: "মসজিদ",
  MARKET: "হাট-বাজার",
  CLINIC: "ক্লিনিক / স্বাস্থ্যকেন্দ্র",
  GOVT_OFFICE: "সরকারি অফিস",
  OTHER: "অন্যান্য",
};
