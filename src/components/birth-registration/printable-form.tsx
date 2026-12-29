"use client";

import {
  GENDER_OPTIONS,
  RELATIONSHIP_OPTIONS,
  splitIsoDate,
  toAsciiDigits,
  type BilingualAddress,
  type BirthRegistrationFormData,
} from "./types";

function DigitBoxes({
  value,
  count,
  cellClass = "h-5 w-4 text-[10px]",
}: {
  value: string;
  count: number;
  cellClass?: string;
}) {
  const chars = value.split("");
  return (
    <span className="inline-flex border-l border-t border-black align-middle">
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className={`inline-flex items-center justify-center border-b border-r border-black font-mono font-semibold leading-none text-black ${cellClass}`}
        >
          {chars[idx] ?? ""}
        </span>
      ))}
    </span>
  );
}

function LetterBoxes({
  value,
  count = 28,
}: {
  value: string;
  count?: number;
}) {
  const upper = value.toUpperCase();
  const chars = Array.from(upper);
  return (
    <span className="inline-flex w-full border-l border-t border-black">
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className="inline-flex h-5 flex-1 items-center justify-center border-b border-r border-black font-mono text-[10px] font-semibold leading-none text-black"
        >
          {chars[idx] ?? ""}
        </span>
      ))}
    </span>
  );
}

function DateBoxes({ isoDate }: { isoDate: string }) {
  const { dd, mm, yyyy } = splitIsoDate(isoDate);
  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <DigitBoxes
        value={dd.padEnd(2, " ")}
        count={2}
        cellClass="h-5 w-5 text-[10px]"
      />
      <DigitBoxes
        value={mm.padEnd(2, " ")}
        count={2}
        cellClass="h-5 w-5 text-[10px]"
      />
      <DigitBoxes
        value={yyyy.padEnd(4, " ")}
        count={4}
        cellClass="h-5 w-5 text-[10px]"
      />
    </span>
  );
}

function CheckBox({ checked, label }: { checked: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span className="inline-flex h-3.5 w-3.5 items-center justify-center border border-black text-[10px] font-bold leading-none text-black">
        {checked ? "✓" : ""}
      </span>
      <span>{label}</span>
    </span>
  );
}

function AddressBlock({
  sectionLabel,
  address,
  isBlank,
}: {
  sectionLabel: string;
  address: BilingualAddress;
  isBlank: boolean;
}) {
  const bn = address.bn;
  const en = address.en;
  return (
    <div className="space-y-1">
      {/* Bangla Row */}
      <div className="grid grid-cols-[128px_1fr] items-stretch gap-1">
        <div className="flex items-center border-r-2 border-black pr-1.5 text-[9.5px] font-semibold leading-tight">
          {sectionLabel} (বাংলায়)
        </div>
        <div className="border border-black text-[8.5px]">
          <div className="grid grid-cols-3 border-b border-black">
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7.5px] text-neutral-700">
                বাসা ও সড়ক:
              </span>
              <span className="truncate font-semibold">
                {isBlank ? "" : bn.houseRoad}
              </span>
            </div>
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7.5px] text-neutral-700">
                গ্রাম/পাড়া:
              </span>
              <span className="truncate font-semibold">
                {isBlank ? "" : bn.village}
              </span>
            </div>
            <div className="flex items-center px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7.5px] text-neutral-700">
                ইউনিয়ন/ওয়ার্ড:
              </span>
              <span className="truncate font-semibold">
                {isBlank ? "" : bn.unionWard}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-[1.2fr_auto_1fr_1fr]">
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7.5px] text-neutral-700">
                ডাকঘর:
              </span>
              <span className="truncate font-semibold">
                {isBlank ? "" : bn.postOffice}
              </span>
            </div>
            <div className="flex items-center gap-1 border-r border-black px-1 py-0.5">
              <span className="text-[7px] leading-tight text-neutral-700">
                পোস্ট কোড
              </span>
              <DigitBoxes
                value={isBlank ? "" : toAsciiDigits(bn.postCode, 4)}
                count={4}
                cellClass="h-4 w-3.5 text-[9px]"
              />
            </div>
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7.5px] text-neutral-700">
                উপজেলা:
              </span>
              <span className="truncate font-semibold">
                {isBlank ? "" : bn.upazila}
              </span>
            </div>
            <div className="flex items-center px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7.5px] text-neutral-700">
                জেলা:
              </span>
              <span className="truncate font-semibold">
                {isBlank ? "" : bn.district}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* English Row */}
      <div className="grid grid-cols-[128px_1fr] items-stretch gap-1">
        <div className="flex items-center border-r-2 border-black pr-1.5 text-[9px] font-semibold leading-tight">
          {sectionLabel} (ইংরেজী)
        </div>
        <div className="border border-black text-[8.5px]">
          <div className="grid grid-cols-3 border-b border-black">
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7px] text-neutral-700">
                House/Road:
              </span>
              <span className="truncate font-semibold uppercase">
                {isBlank ? "" : en.houseRoad}
              </span>
            </div>
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7px] text-neutral-700">
                Village/Town:
              </span>
              <span className="truncate font-semibold uppercase">
                {isBlank ? "" : en.village}
              </span>
            </div>
            <div className="flex items-center px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7px] text-neutral-700">
                Union/Ward:
              </span>
              <span className="truncate font-semibold uppercase">
                {isBlank ? "" : en.unionWard}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-[1.2fr_auto_1fr_1fr]">
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7px] text-neutral-700">
                Post Office:
              </span>
              <span className="truncate font-semibold uppercase">
                {isBlank ? "" : en.postOffice}
              </span>
            </div>
            <div className="flex items-center gap-1 border-r border-black px-1 py-0.5">
              <span className="text-[7px] leading-tight text-neutral-700">
                Post Code
              </span>
              <DigitBoxes
                value={isBlank ? "" : toAsciiDigits(en.postCode || bn.postCode, 4)}
                count={4}
                cellClass="h-4 w-3.5 text-[9px]"
              />
            </div>
            <div className="flex items-center border-r border-black px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7px] text-neutral-700">
                Upazila:
              </span>
              <span className="truncate font-semibold uppercase">
                {isBlank ? "" : en.upazila}
              </span>
            </div>
            <div className="flex items-center px-1 py-0.5">
              <span className="mr-1 shrink-0 text-[7px] text-neutral-700">
                District:
              </span>
              <span className="truncate font-semibold uppercase">
                {isBlank ? "" : en.district}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrintableBirthRegistrationForm({
  data,
  mode = "filled",
}: {
  data: BirthRegistrationFormData;
  mode?: "filled" | "blank";
}) {
  const isBlank = mode === "blank";
  const val = (v: string) => (isBlank ? "" : v);

  return (
    <div
      id="birth-registration-print-area"
      className="mx-auto w-full max-w-[210mm] space-y-6 text-black"
    >
      {/* ===================== PAGE 1 ===================== */}
      <div className="brn-sheet bg-white p-5 text-[10px] leading-snug text-black shadow-md print:p-2 print:shadow-none">
        {/* Top header */}
        <div className="grid grid-cols-[96px_1fr_195px] items-start gap-2">
          {/* Passport photo box */}
          <div className="flex h-[108px] w-[92px] items-center justify-center overflow-hidden border border-black text-center text-[8px] leading-tight">
            {!isBlank && data.photoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.photoDataUrl}
                alt="আবেদনকারীর ছবি"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="px-1.5">
                আবেদনকারীর নিজের জন্য নিবন্ধনের ক্ষেত্রে পাসপোর্ট সাইজের সত্যায়িত ছবি
              </span>
            )}
          </div>

          {/* Center Title */}
          <div className="pt-8 text-center">
            <h1 className="text-[19px] font-bold leading-tight text-black">
              জন্ম নিবন্ধন আবেদনপত্র
            </h1>
            <p className="mt-0.5 text-[10.5px] font-semibold italic">
              [ বিধি ১০ ও ১১ দ্রষ্টব্য ]
            </p>
          </div>

          {/* Top-right Form Meta */}
          <div className="space-y-1 text-right">
            <p className="text-[10.5px] font-bold">(জমনি ফরম - ১)</p>
            <p className="text-[7.5px] leading-tight">
              বিনামূল্যে বিতরণের জন্য অনলাইনের মাধ্যমে/ফটোকপি/হাতে লিখা/ কম্পিউটার প্রিন্ট কপি গ্রহণযোগ্য
            </p>
            <div className="flex items-center justify-end gap-1 pt-0.5">
              <span className="text-[9px] font-semibold">আবেদন পত্র নম্বর</span>
              <DigitBoxes
                value={val(toAsciiDigits(data.applicationNo, 6))}
                count={6}
                cellClass="h-5 w-4 text-[10px]"
              />
            </div>
          </div>
        </div>

        {/* Office Name */}
        <div className="mt-2.5 flex items-baseline gap-1.5 text-[9.5px]">
          <span className="shrink-0 font-semibold">
            নিবন্ধন কার্যালয়ের নাম (ইউনিয়ন/পৌরসভা/সিটি কর্পোরেশন/ক্যান্টনমেন্ট বোর্ড/দূতাবাস) :
          </span>
          <span className="min-h-4 flex-1 border-b border-dotted border-black px-1 font-bold">
            {val(data.officeName)}
          </span>
        </div>

        {/* Section 1 */}
        <section className="mt-2.5 space-y-1.5">
          <h2 className="text-[10.5px] font-bold">
            ১. নিবন্ধনাধীন ব্যক্তির পরিচিতি:
          </h2>

          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9.5px]">
              নাম বাংলায় (স্পষ্ট অক্ষরে)
            </span>
            <div className="flex min-h-6 items-center border border-black px-2 text-[10.5px] font-bold">
              {val(data.personNameBn)}
            </div>
          </div>

          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[8.5px] font-semibold">
              Name in English (Capital Letters)
            </span>
            <LetterBoxes value={val(data.personNameEn)} count={28} />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-2 text-[9px]">
            <span className="flex items-center gap-1">
              <span>জন্ম তারিখ (খ্রী:)</span>
              <DateBoxes isoDate={isBlank ? "" : data.dob} />
            </span>

            <span className="flex items-center gap-1">
              <span>পিতা ও মাতার কততম সন্তান¹</span>
              <span className="inline-flex h-5 w-7 items-center justify-center border border-black font-bold">
                {val(data.childOrder)}
              </span>
            </span>

            <span className="flex items-center gap-2">
              <span className="font-semibold">লিঙ্গ</span>
              {GENDER_OPTIONS.map((g) => (
                <CheckBox
                  key={g.value}
                  checked={!isBlank && data.gender === g.value}
                  label={g.labelBn}
                />
              ))}
            </span>
          </div>

          <AddressBlock
            sectionLabel="জন্মস্থানের ঠিকানা²"
            address={data.birthAddress}
            isBlank={isBlank}
          />
        </section>

        {/* Section 2 */}
        <section className="mt-2.5 space-y-1">
          <h2 className="text-[10.5px] font-bold">২. পিতা ও মাতার বিবরণ :</h2>

          {/* Father */}
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9.5px]">
              পিতার নাম বাংলায় (স্পষ্ট অক্ষরে)
            </span>
            <div className="flex min-h-5 items-center border border-black px-2 text-[10px] font-bold">
              {val(data.fatherNameBn)}
            </div>
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[8.5px] font-semibold">
              Father&apos;s Name in English (Capital Letters)
            </span>
            <LetterBoxes value={val(data.fatherNameEn)} count={28} />
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9px]">জন্ম নিবন্ধন নম্বর</span>
            <DigitBoxes
              value={val(toAsciiDigits(data.fatherBrn, 17))}
              count={17}
              cellClass="h-4.5 w-[19px] text-[9.5px]"
            />
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9px]">জাতীয় পরিচয়পত্র নম্বর</span>
            <DigitBoxes
              value={val(toAsciiDigits(data.fatherNid, 17))}
              count={17}
              cellClass="h-4.5 w-[19px] text-[9.5px]"
            />
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[8px]">
              বিদেশ অবস্থানের ক্ষেত্রে পাসপোর্ট নম্বর
            </span>
            <div className="grid grid-cols-[1fr_auto_140px] items-center gap-1.5">
              <div className="flex min-h-5 items-center border border-black px-1.5 font-mono text-[9.5px] font-semibold">
                {val(data.fatherPassport)}
              </div>
              <span className="text-[7.5px]">
                জাতীয়তা (বাংলাদেশী ব্যতিত ভিন্ন হইলে)
              </span>
              <div className="flex min-h-5 items-center border border-black px-1.5 text-[9px] font-semibold">
                {val(data.fatherNationality)}
              </div>
            </div>
          </div>

          {/* Mother */}
          <div className="pt-1 grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9.5px]">
              মাতার নাম বাংলায় (স্পষ্ট অক্ষরে)
            </span>
            <div className="flex min-h-5 items-center border border-black px-2 text-[10px] font-bold">
              {val(data.motherNameBn)}
            </div>
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[8.5px] font-semibold">
              Mother&apos;s Name in English (Capital Letters)
            </span>
            <LetterBoxes value={val(data.motherNameEn)} count={28} />
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9px]">জন্ম নিবন্ধন নম্বর</span>
            <DigitBoxes
              value={val(toAsciiDigits(data.motherBrn, 17))}
              count={17}
              cellClass="h-4.5 w-[19px] text-[9.5px]"
            />
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[9px]">জাতীয় পরিচয়পত্র নম্বর</span>
            <DigitBoxes
              value={val(toAsciiDigits(data.motherNid, 17))}
              count={17}
              cellClass="h-4.5 w-[19px] text-[9.5px]"
            />
          </div>
          <div className="grid grid-cols-[128px_1fr] items-center gap-1">
            <span className="text-right text-[8px]">
              বিদেশ অবস্থানের ক্ষেত্রে পাসপোর্ট নম্বর
            </span>
            <div className="grid grid-cols-[1fr_auto_140px] items-center gap-1.5">
              <div className="flex min-h-5 items-center border border-black px-1.5 font-mono text-[9.5px] font-semibold">
                {val(data.motherPassport)}
              </div>
              <span className="text-[7.5px]">
                জাতীয়তা (বাংলাদেশী ব্যতিত ভিন্ন হইলে)
              </span>
              <div className="flex min-h-5 items-center border border-black px-1.5 text-[9px] font-semibold">
                {val(data.motherNationality)}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="mt-2.5">
          <AddressBlock
            sectionLabel="৩. স্থায়ী ঠিকানা"
            address={data.permanentAddress}
            isBlank={isBlank}
          />
        </section>

        {/* Section 4 */}
        <section className="mt-2">
          <AddressBlock
            sectionLabel="৪. বর্তমান ঠিকানা"
            address={data.presentAddress}
            isBlank={isBlank}
          />
        </section>

        {/* Section 5 start (matches Page 1 bottom) */}
        <section className="mt-2.5 space-y-1">
          <p className="text-[8.5px]">
            <span className="font-bold">৫. আবেদনকারীর প্রত্যয়ন</span> (নিবন্ধনাধীন ব্যক্তি ১৮ বৎসরের নিম্নে বয়স্ক হলে তাহার পিতা বা মাতা বা আইনানুগ অভিভাবক* বা বিধি-৯ মতে ক্ষমতাপ্রাপ্ত ব্যক্তি** নিম্নে প্রত্যয়নপূর্বক স্বাক্ষর/টিপসহি প্রদান করিবেন):
          </p>
          <div className="grid grid-cols-[44px_1fr] items-center gap-1">
            <span className="text-[9px]">নাম</span>
            <div className="flex min-h-5 items-center border border-black px-2 text-[9.5px] font-bold">
              {val(data.applicantName)}
            </div>
          </div>
          <div className="grid grid-cols-[44px_1fr] items-center gap-1">
            <span className="text-[9px]">ঠিকানা</span>
            <div className="flex min-h-5 items-center border border-black px-2 text-[9.5px] font-semibold">
              {val(data.applicantAddress)}
            </div>
          </div>
        </section>

        {/* Page 1 dashed fold/cut line */}
        <div className="mt-3 border-t border-dashed border-black pt-0.5 text-center text-[7px] text-neutral-600">
          পৃষ্ঠা ১ / ২
        </div>
      </div>

      {/* ===================== PAGE 2 ===================== */}
      <div className="brn-sheet brn-page-break bg-white p-5 text-[10px] leading-snug text-black shadow-md print:p-2 print:shadow-none">
        {/* Continuation of Section 5 */}
        <section className="space-y-2 border-b border-black pb-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9px]">
            <span className="font-semibold">আবেদনাধীন ব্যক্তির সহিত সম্পর্ক:</span>
            {RELATIONSHIP_OPTIONS.map((rel) => (
              <CheckBox
                key={rel.value}
                checked={!isBlank && data.applicantRelationship === rel.value}
                label={rel.labelBn}
              />
            ))}
            <span className="text-[8px]">(✓টিক চিহ্ন দিন)</span>
          </div>

          <div className="space-y-0.5 text-[8px]">
            <p>*আইনের ২(ক) ধারা অনুযায়ী নিযুক্ত অভিভাবকের উপযুক্ত প্রমাণক সংযুক্ত করিতে হইবে।</p>
            <p>
              **বিধিমালার ৯ বিধিতে ক্ষমতাপ্রাপ্ত ব্যক্তি (ক্ষমতাপ্রাপ্তির স্বপক্ষে উপযুক্ত আদেশনামা/প্রত্যয়ন সংযুক্ত করিতে হইবে)।
            </p>
          </div>

          <p className="text-[9px] font-semibold">
            আমি সজ্ঞানে ঘোষণা করিতেছি যে, উপরে বর্ণিত যাবতীয় তথ্য সঠিক এবং আমার/আবেদনকারীর ব্যক্তির অন্য কোথাও জন্ম নিবন্ধিত হয় নাই; হইয়া থাকিলে আমি তাহার জন্য আইনত দায়ী থাকিব।
          </p>

          <p className="text-[8.5px] font-bold">
            পিতা, মাতা ব্যতিরেকে অন্য কেহ হইলে
          </p>
          <div className="grid grid-cols-[120px_1fr] items-center gap-1">
            <span className="text-right text-[8.5px]">জন্ম নিবন্ধন নম্বর</span>
            <DigitBoxes
              value={val(toAsciiDigits(data.applicantBrn, 17))}
              count={17}
              cellClass="h-4.5 w-[19px] text-[9.5px]"
            />
          </div>
          <div className="grid grid-cols-[120px_1fr] items-center gap-1">
            <span className="text-right text-[8.5px]">জাতীয় পরিচয়পত্র নম্বর</span>
            <DigitBoxes
              value={val(toAsciiDigits(data.applicantNid, 17))}
              count={17}
              cellClass="h-4.5 w-[19px] text-[9.5px]"
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
            <div className="flex items-center gap-1.5 text-[9px]">
              <span>আবেদনের তারিখ</span>
              <DateBoxes isoDate={isBlank ? "" : data.applicationDate} />
            </div>
            <div className="flex items-end gap-4">
              <div className="w-36 border-t border-black pt-0.5 text-center text-[8.5px]">
                স্বাক্ষর/ টিপসহি
              </div>
              <div className="flex h-12 w-24 items-end justify-center border border-dotted border-black pb-1 text-[8px] text-neutral-600">
                সিল (যদি থাকে)
              </div>
            </div>
          </div>
        </section>

        {/* Section 6 */}
        <section className="mt-2.5">
          <h2 className="mb-1 text-[10px] font-bold">
            ৬. তথ্য প্রদানকারীর প্রত্যয়ন:
          </h2>
          <table className="w-full border-collapse border border-black text-[8.5px]">
            <thead>
              <tr>
                <th className="w-1/2 border border-black p-1 text-center font-semibold">
                  জন্মস্থান ও জন্ম তারিখ সম্পর্কে তথ্যপ্রদানকারীর প্রত্যয়ন
                  <br />
                  (১)
                </th>
                <th className="w-1/2 border border-black p-1 text-center font-semibold">
                  স্থায়ী ঠিকানার তথ্যপ্রদানকারীর (স্বাক্ষর, তারিখ ও নামসহ সিল) (অবশ্য পূরণীয়)
                  <br />
                  (২)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-1.5 align-top">
                  <p className="mb-3 text-center text-[8px]">
                    প্রত্যয়ন করা যাইতেছে যে আবেদনাধীন ব্যক্তির জন্মস্থান ও জন্ম তারিখ সম্পর্কিত তথ্যাদি সঠিক।
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span className="w-10">স্বাক্ষর</span>
                      <span className="h-5 flex-1 border border-black" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-10">নাম</span>
                      <span className="h-5 flex-1 border border-black" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-10">তারিখ</span>
                      <DateBoxes isoDate="" />
                    </div>
                  </div>
                </td>
                <td className="border border-black p-1.5 align-top">
                  <p className="mb-3 text-center text-[8px]">
                    প্রত্যয়ন করা যাইতেছে যে আবেদনাধীন ব্যক্তির ঠিকানা সম্পর্কিত তথ্যাদি সঠিক।
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span className="w-10">স্বাক্ষর</span>
                      <span className="h-5 flex-1 border border-black" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-10">নাম</span>
                      <span className="h-5 flex-1 border border-black" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-10">তারিখ</span>
                      <DateBoxes isoDate="" />
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Section 7 */}
        <section className="mt-2.5">
          <h2 className="mb-1 text-[10px] font-bold">৭. যাচাইকারীর প্রত্যয়ন:</h2>
          <table className="w-full border-collapse border border-black text-[8px]">
            <thead>
              <tr>
                <th className="w-1/3 border border-black p-1 text-center font-semibold">
                  জন্মস্থান ও জন্ম তারিখ সম্পর্কে যাচাইকারীর প্রত্যয়ন (স্বাক্ষর, তারিখ ও নামসহ সিল) (অবশ্য পূরণীয়)
                  <br />
                  (১)
                </th>
                <th className="w-1/3 border border-black p-1 text-center font-semibold">
                  স্থায়ী ঠিকানার যাচাই কারীর (স্বাক্ষর, তারিখ ও নামসহ সিল) (অবশ্য পূরণীয়)
                  <br />
                  (২)
                </th>
                <th className="w-1/3 border border-black p-1 text-center font-semibold">
                  প্রযোজ্য ক্ষেত্রে স্থানীয় পরিদর্শকের সুপারিশ (স্বাক্ষর, তারিখ ও নামসহ সিল)
                  <br />
                  (৩)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                {[
                  "প্রত্যয়ন করা যাইতেছে যে আবেদনাধীন ব্যক্তির জন্মস্থান ও জন্ম তারিখ সম্পর্কিত তথ্য সঠিক।",
                  "প্রত্যয়ন করা যাইতেছে যে আবেদনাধীন ব্যক্তির স্থায়ী ঠিকানা সম্পর্কিত তথ্যাদি সঠিক।",
                  "প্রত্যয়ন করা যাইতেছে যে উপস্থাপিত তথ্যাদি গ্রহণযোগ্য/ গ্রহণযোগ্য নয় বিধায় নিবন্ধনের সুপারিশ করা হ'ল/ হ'ল না।",
                ].map((txt, idx) => (
                  <td key={idx} className="border border-black p-1.5 align-top">
                    <p className="mb-2.5 min-h-[28px] text-center text-[7.5px]">
                      {txt}
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <span className="w-8">স্বাক্ষর</span>
                        <span className="h-5 flex-1 border border-black" />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-8">নাম</span>
                        <span className="h-5 flex-1 border border-black" />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-8">তারিখ</span>
                        <DigitBoxes value="" count={2} cellClass="h-4 w-3.5 text-[8px]" />
                        <DigitBoxes value="" count={2} cellClass="h-4 w-3.5 text-[8px]" />
                        <DigitBoxes value="" count={4} cellClass="h-4 w-3.5 text-[8px]" />
                      </div>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        {/* Section 8 */}
        <section className="mt-2.5">
          <h2 className="mb-1 text-[10px] font-bold">
            ৮. নিবন্ধকের কার্যালয় কর্তৃক পূরণীয়:
          </h2>
          <div className="grid grid-cols-[1.1fr_1fr_1.5fr] border border-black text-[8px]">
            <div className="border-r border-black p-1.5 text-center">
              <p className="font-semibold">নিবন্ধকের সিদ্ধান্ত</p>
              <p>অনুমোদিত/অননুমোদিত</p>
              <p>স্বাক্ষর, তারিখ ও নামসহ সিল</p>
              <div className="mt-1.5 h-16 border border-black" />
            </div>
            <div className="flex flex-col justify-between border-r border-black p-1.5 text-center">
              <div>
                <p className="font-semibold">নিবন্ধন বহিতে লিপিবদ্ধকারীর</p>
                <p>স্বাক্ষর, তারিখ ও নামসহ সিল</p>
                <div className="mt-1 h-9 border border-black" />
              </div>
              <div className="mt-1 flex items-center gap-1">
                <span className="shrink-0 font-semibold">ফিস আদায় রশিদ নং</span>
                <span className="h-5 flex-1 border border-black" />
              </div>
            </div>
            <div className="space-y-1.5 p-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1">
                  <span>নিবন্ধন বহি নং</span>
                  <DigitBoxes value="" count={3} cellClass="h-4 w-4 text-[8px]" />
                </span>
                <span className="inline-flex items-center gap-1">
                  <span>নিবন্ধনের তারিখ</span>
                  <DateBoxes isoDate="" />
                </span>
              </div>
              <div>
                <p className="mb-0.5 font-semibold">জন্ম নিবন্ধন নম্বর</p>
                <DigitBoxes value="" count={17} cellClass="h-4.5 w-[15px] text-[8px]" />
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">জন্ম সনদ প্রদানের সম্ভাব্য তারিখ</span>
                <DateBoxes isoDate="" />
              </div>
            </div>
          </div>
        </section>

        {/* Footnotes & Attachments */}
        <section className="mt-2 space-y-0.5 text-[7.5px] leading-snug">
          <p>
            ১. পিতা ও মাতার জীবিত, মৃত ও জন্মকালে মৃতসহ সকল সন্তানকে গণনার আওতায় আনিয়া কততম সন্তান উহা লিখিতে হইবে।
          </p>
          <p>
            ২. ইউনিয়নের ক্ষেত্রে ঠিকানা: (১) গ্রাম, (২) ইউনিয়ন, (৩) উপজেলা, (৪) জেলা। অন্যান্য ক্ষেত্রে ঠিকানা: (১) হোল্ডিং/ বাসা নং (২) সড়কের নাম বা নং (৩) মৌজা/ মহল্লা (৪) ওয়ার্ড নং (৫) পৌরসভা/ সিটি কর্পোরেশন/ ক্যান্টনমেন্ট বোর্ড। জন্মস্থান হাসপাতাল বা কোন প্রতিষ্ঠান হইলে সেই ঠিকানা।
          </p>
          <p>
            ৩. সনদ গ্রহণের সময় আবেদনকারী তাহার অংশের অপর পৃষ্ঠায় স্বাক্ষর করিয়া সংশ্লিষ্ট কর্তৃপক্ষের নিকট জমা দিবেন এবং জন্ম সনদ সংগ্রহ করিবেন।
          </p>
          <div className="pt-1">
            <p className="font-bold">সংযুক্তি:</p>
            <div className="grid grid-cols-2 gap-x-4">
              <p>১। আবেদনকারীর পাসপোর্ট সাইজ ছবি (আবেদনকারী নিজের জন্য নিবন্ধনের জন্য আবেদন করিলে)।</p>
              <p>২। জন্মস্থান ও জন্ম তারিখের প্রমাণক:</p>
              <p>৩। স্থায়ী ঠিকানার প্রমাণক:</p>
              <p>৪। অন্যান্য:</p>
            </div>
          </div>
        </section>

        {/* Tear-off Slip: আবেদনকারীর অংশ */}
        <section className="mt-3 border-t-2 border-dashed border-black pt-2 text-[9px]">
          <p className="mb-1.5 text-center font-semibold">
            <span className="font-bold">আবেদনকারীর অংশ :</span> (তথ্য সংগ্রহকারী/ জন্ম নিবন্ধন আবেদন পত্র গ্রহণকারী নিচের অংশটি পূরণ করিয়া আবেদনকারীকে ফেরত দিবেন)
          </p>
          <div className="space-y-1.5">
            <div className="grid grid-cols-[120px_1fr] items-center gap-1">
              <span>নিবন্ধন কার্যালয়ের নাম</span>
              <div className="flex min-h-5 items-center border border-black px-2 font-bold">
                {val(data.officeName)}
              </div>
            </div>
            <div className="grid grid-cols-[120px_1fr_auto] items-center gap-2">
              <span>আবেদনকারীর নাম</span>
              <div className="flex min-h-5 items-center border border-black px-2 font-bold">
                {val(data.applicantName)}
              </div>
              <span className="inline-flex items-center gap-1">
                <span>আবেদন পত্র নম্বর</span>
                <DigitBoxes
                  value={val(toAsciiDigits(data.applicationNo, 6))}
                  count={6}
                  cellClass="h-4.5 w-4 text-[9px]"
                />
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1">
                <span>আবেদন পত্র গ্রহণের তারিখ</span>
                <DateBoxes isoDate={isBlank ? "" : data.applicationDate} />
              </span>
              <span className="inline-flex items-center gap-1">
                <span>জন্ম সনদ প্রদানের সম্ভাব্য তারিখ</span>
                <DateBoxes isoDate="" />
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-1">
              <span>আবেদনপত্র গ্রহণকারীর নাম</span>
              <div className="min-h-5 border border-black px-2" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="flex h-12 items-end justify-center border border-black pb-1 text-[8px]">
                পদবী (সীল সহ)
              </div>
              <div className="flex h-12 items-end justify-center border border-black pb-1 text-[8px]">
                তারিখ সহ স্বাক্ষর
              </div>
            </div>
          </div>
        </section>

        <div className="mt-2 text-center text-[7px] text-neutral-600">
          পৃষ্ঠা ২ / ২
        </div>
      </div>
    </div>
  );
}
