export type GenderOption = "MALE" | "FEMALE" | "THIRD" | "";

export type RelationshipOption =
  | "FATHER"
  | "MOTHER"
  | "SELF"
  | "PATERNAL_GRANDFATHER"
  | "PATERNAL_GRANDMOTHER"
  | "MATERNAL_GRANDFATHER"
  | "MATERNAL_GRANDMOTHER"
  | "GUARDIAN"
  | "OTHER"
  | "";

export interface AddressBn {
  houseRoad: string;
  village: string;
  unionWard: string;
  postOffice: string;
  postCode: string;
  upazila: string;
  district: string;
}

export interface AddressEn {
  houseRoad: string;
  village: string;
  unionWard: string;
  postOffice: string;
  postCode: string;
  upazila: string;
  district: string;
}

export interface BilingualAddress {
  bn: AddressBn;
  en: AddressEn;
}

export interface BirthRegistrationFormData {
  // Header
  applicationNo: string; // up to 6 digits
  officeName: string;
  photoDataUrl: string;

  // 1. Person being registered
  personNameBn: string;
  personNameEn: string;
  dob: string; // YYYY-MM-DD
  childOrder: string;
  gender: GenderOption;
  birthAddress: BilingualAddress;

  // 2. Father & Mother
  fatherNameBn: string;
  fatherNameEn: string;
  fatherBrn: string; // 17 digits
  fatherNid: string; // up to 17 digits
  fatherPassport: string;
  fatherNationality: string;

  motherNameBn: string;
  motherNameEn: string;
  motherBrn: string; // 17 digits
  motherNid: string; // up to 17 digits
  motherPassport: string;
  motherNationality: string;

  // 3. Permanent Address
  permanentAddress: BilingualAddress;

  // 4. Present Address
  presentAddress: BilingualAddress;

  // 5. Applicant Certification
  applicantName: string;
  applicantAddress: string;
  applicantRelationship: RelationshipOption;
  applicantBrn: string; // if other than father/mother
  applicantNid: string; // if other than father/mother
  applicationDate: string; // YYYY-MM-DD
  declarationAccepted: boolean;

  // Attachments checklist (for citizen convenience)
  attachments: {
    photo: boolean;
    birthProof: boolean;
    permanentProof: boolean;
    other: boolean;
  };
}

export const RELATIONSHIP_OPTIONS: {
  value: Exclude<RelationshipOption, "">;
  labelBn: string;
}[] = [
  { value: "FATHER", labelBn: "পিতা" },
  { value: "MOTHER", labelBn: "মাতা" },
  { value: "SELF", labelBn: "নিজ" },
  { value: "PATERNAL_GRANDFATHER", labelBn: "পিতামহ" },
  { value: "PATERNAL_GRANDMOTHER", labelBn: "পিতামহী" },
  { value: "MATERNAL_GRANDFATHER", labelBn: "মাতামহ" },
  { value: "MATERNAL_GRANDMOTHER", labelBn: "মাতামহী" },
  { value: "GUARDIAN", labelBn: "অভিভাবক*" },
  { value: "OTHER", labelBn: "অন্যান্য**" },
];

export const GENDER_OPTIONS: {
  value: Exclude<GenderOption, "">;
  labelBn: string;
}[] = [
  { value: "MALE", labelBn: "পুরুষ" },
  { value: "FEMALE", labelBn: "নারী" },
  { value: "THIRD", labelBn: "তৃতীয় লিঙ্গ" },
];

export function createEmptyAddress(): BilingualAddress {
  return {
    bn: {
      houseRoad: "",
      village: "",
      unionWard: "",
      postOffice: "",
      postCode: "",
      upazila: "",
      district: "",
    },
    en: {
      houseRoad: "",
      village: "",
      unionWard: "",
      postOffice: "",
      postCode: "",
      upazila: "",
      district: "",
    },
  };
}

export function createInitialBirthForm(): BirthRegistrationFormData {
  const today = new Date().toISOString().slice(0, 10);
  return {
    applicationNo: "",
    officeName: "১০নং কৈজুরী ইউনিয়ন পরিষদ, শাহজাদপুর, সিরাজগঞ্জ",
    photoDataUrl: "",

    personNameBn: "",
    personNameEn: "",
    dob: "",
    childOrder: "",
    gender: "",
    birthAddress: createEmptyAddress(),

    fatherNameBn: "",
    fatherNameEn: "",
    fatherBrn: "",
    fatherNid: "",
    fatherPassport: "",
    fatherNationality: "",

    motherNameBn: "",
    motherNameEn: "",
    motherBrn: "",
    motherNid: "",
    motherPassport: "",
    motherNationality: "",

    permanentAddress: createEmptyAddress(),
    presentAddress: createEmptyAddress(),

    applicantName: "",
    applicantAddress: "",
    applicantRelationship: "",
    applicantBrn: "",
    applicantNid: "",
    applicationDate: today,
    declarationAccepted: false,

    attachments: {
      photo: false,
      birthProof: false,
      permanentProof: false,
      other: false,
    },
  };
}

const BN_TO_EN: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function toAsciiDigits(value: string, maxLen?: number): string {
  const cleaned = value
    .replace(/[০-৯]/g, (ch) => BN_TO_EN[ch] ?? ch)
    .replace(/\D/g, "");
  return typeof maxLen === "number" ? cleaned.slice(0, maxLen) : cleaned;
}

export function splitIsoDate(iso: string): { dd: string; mm: string; yyyy: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return { dd: "", mm: "", yyyy: "" };
  return { dd: match[3], mm: match[2], yyyy: match[1] };
}
