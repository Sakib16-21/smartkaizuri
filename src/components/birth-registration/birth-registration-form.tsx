"use client";

import { useState, type ChangeEvent } from "react";
import {
  Printer,
  Eye,
  Pencil,
  RotateCcw,
  Copy,
  ImagePlus,
  FileCheck2,
  X,
  Info,
} from "lucide-react";
import {
  createInitialBirthForm,
  GENDER_OPTIONS,
  RELATIONSHIP_OPTIONS,
  toAsciiDigits,
  type BilingualAddress,
  type BirthRegistrationFormData,
} from "./types";
import { PrintableBirthRegistrationForm } from "./printable-form";

function AddressFields({
  title,
  value,
  onChange,
  copyActionLabel,
  onCopy,
}: {
  title: string;
  value: BilingualAddress;
  onChange: (next: BilingualAddress) => void;
  copyActionLabel?: string;
  onCopy?: () => void;
}) {
  const inputCls =
    "min-h-11 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm text-[#0f2421] focus-visible:border-[#16a36e] focus-visible:outline-none";

  function updateBn(field: keyof BilingualAddress["bn"], val: string) {
    onChange({
      ...value,
      bn: {
        ...value.bn,
        [field]: field === "postCode" ? toAsciiDigits(val, 4) : val,
      },
    });
  }

  function updateEn(field: keyof BilingualAddress["en"], val: string) {
    onChange({
      ...value,
      en: {
        ...value.en,
        [field]:
          field === "postCode" ? toAsciiDigits(val, 4) : val.toUpperCase(),
      },
    });
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#0f2421]">{title}</h3>
        {copyActionLabel && onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#a8dbc3] bg-[#e7f7f0] px-3 py-1.5 text-xs font-semibold text-[#0f6e4c] transition-colors hover:bg-[#dcf5e8]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copyActionLabel}</span>
          </button>
        )}
      </div>

      {/* Bangla */}
      <p className="text-xs font-semibold text-[#516a65]">বাংলায়</p>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          value={value.bn.houseRoad}
          onChange={(e) => updateBn("houseRoad", e.target.value)}
          placeholder="বাসা ও সড়ক (নাম, নম্বর)"
          className={inputCls}
        />
        <input
          type="text"
          value={value.bn.village}
          onChange={(e) => updateBn("village", e.target.value)}
          placeholder="গ্রাম/পাড়া/মহল্লা"
          className={inputCls}
        />
        <input
          type="text"
          value={value.bn.unionWard}
          onChange={(e) => updateBn("unionWard", e.target.value)}
          placeholder="ইউনিয়ন/ওয়ার্ড"
          className={inputCls}
        />
        <input
          type="text"
          value={value.bn.postOffice}
          onChange={(e) => updateBn("postOffice", e.target.value)}
          placeholder="ডাকঘর"
          className={inputCls}
        />
        <input
          type="text"
          inputMode="numeric"
          value={value.bn.postCode}
          onChange={(e) => updateBn("postCode", e.target.value)}
          placeholder="পোস্ট কোড (৪ সংখ্যা)"
          maxLength={4}
          className={inputCls}
        />
        <input
          type="text"
          value={value.bn.upazila}
          onChange={(e) => updateBn("upazila", e.target.value)}
          placeholder="উপজেলা"
          className={inputCls}
        />
        <input
          type="text"
          value={value.bn.district}
          onChange={(e) => updateBn("district", e.target.value)}
          placeholder="জেলা"
          className={inputCls}
        />
      </div>

      {/* English */}
      <p className="pt-1 text-xs font-semibold text-[#516a65]">
        In English (Capital Letters)
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          value={value.en.houseRoad}
          onChange={(e) => updateEn("houseRoad", e.target.value)}
          placeholder="House/Road (Name, No.)"
          className={`${inputCls} uppercase`}
        />
        <input
          type="text"
          value={value.en.village}
          onChange={(e) => updateEn("village", e.target.value)}
          placeholder="Village/Area/Town"
          className={`${inputCls} uppercase`}
        />
        <input
          type="text"
          value={value.en.unionWard}
          onChange={(e) => updateEn("unionWard", e.target.value)}
          placeholder="Union/Ward"
          className={`${inputCls} uppercase`}
        />
        <input
          type="text"
          value={value.en.postOffice}
          onChange={(e) => updateEn("postOffice", e.target.value)}
          placeholder="Post Office"
          className={`${inputCls} uppercase`}
        />
        <input
          type="text"
          inputMode="numeric"
          value={value.en.postCode}
          onChange={(e) => updateEn("postCode", e.target.value)}
          placeholder="Post Code (4 digits)"
          maxLength={4}
          className={inputCls}
        />
        <input
          type="text"
          value={value.en.upazila}
          onChange={(e) => updateEn("upazila", e.target.value)}
          placeholder="Upazila"
          className={`${inputCls} uppercase`}
        />
        <input
          type="text"
          value={value.en.district}
          onChange={(e) => updateEn("district", e.target.value)}
          placeholder="District"
          className={`${inputCls} uppercase`}
        />
      </div>
    </div>
  );
}

export function BirthRegistrationForm() {
  const [form, setForm] = useState<BirthRegistrationFormData>(
    createInitialBirthForm
  );
  const [showPreview, setShowPreview] = useState(false);
  const [printMode, setPrintMode] = useState<"filled" | "blank">("filled");
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const inputCls =
    "min-h-11 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm text-[#0f2421] focus-visible:border-[#16a36e] focus-visible:outline-none";
  const labelCls = "mb-1 block text-xs font-semibold text-[#0f2421]";

  function setField<K extends keyof BirthRegistrationFormData>(
    key: K,
    val: BirthRegistrationFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setWarningMsg("অনুগ্রহ করে একটি সঠিক ছবি (JPG/PNG) নির্বাচন করুন।");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setWarningMsg("ছবির আকার সর্বোচ্চ ৩ মেগাবাইটের মধ্যে হতে হবে।");
      return;
    }
    setWarningMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setField("photoDataUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function cloneAddress(addr: BilingualAddress): BilingualAddress {
    return { bn: { ...addr.bn }, en: { ...addr.en } };
  }

  function triggerPrint(mode: "filled" | "blank") {
    setPrintMode(mode);
    setWarningMsg(null);
    window.setTimeout(() => {
      window.print();
    }, 80);
  }

  function handleReset() {
    setForm(createInitialBirthForm());
    setWarningMsg(null);
  }

  const isOtherApplicant =
    form.applicantRelationship !== "" &&
    form.applicantRelationship !== "FATHER" &&
    form.applicantRelationship !== "MOTHER";

  return (
    <div className="space-y-6">
      {/* Privacy & Honesty Disclaimer */}
      <div className="print:hidden flex items-start gap-2.5 rounded-2xl border border-[#bce3d1] bg-[#eef9f4] p-4 text-sm text-[#0f2421]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0f6e4c]" />
        <p>
          এটি সরকারি <strong>জমনি ফরম - ১</strong> [বিধি ১০ ও ১১ দ্রষ্টব্য] এর ডিজিটাল প্রিন্ট-বান্ধব সংস্করণ। আপনার লেখা কোনো তথ্য বা ছবি আমাদের সার্ভারে সংরক্ষণ বা পাঠানো হয় না—সবকিছু আপনার ব্রাউজারেই থাকে। প্রিন্ট করে স্বাক্ষরসহ ইউনিয়ন পরিষদ কার্যালয়ে জমা দিন।
        </p>
      </div>

      {/* Action Bar */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dceae4] bg-white p-3 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setPrintMode("filled");
              setShowPreview((v) => !v);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#dceae4] bg-white px-4 text-sm font-semibold text-[#0f6e4c] hover:bg-[#e7f7f0]"
          >
            {showPreview ? (
              <>
                <Pencil className="h-4 w-4" />
                <span>ফর্ম সম্পাদনা করুন</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                <span>প্রিন্ট প্রিভিউ দেখুন</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => triggerPrint("filled")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#16a36e] px-4 text-sm font-bold text-white hover:bg-[#10865a]"
          >
            <Printer className="h-4 w-4" />
            <span>পূরণকৃত ফর্ম প্রিন্ট / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => triggerPrint("blank")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0d4d41] px-4 text-sm font-semibold text-white hover:bg-[#00523c]"
          >
            <Printer className="h-4 w-4" />
            <span>খালি ফর্ম প্রিন্ট</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#f2c6cc] bg-[#fdf2f4] px-3.5 text-sm font-semibold text-[#c8102e] hover:opacity-90"
        >
          <RotateCcw className="h-4 w-4" />
          <span>রিসেট</span>
        </button>
      </div>

      {warningMsg && (
        <div
          role="alert"
          className="print:hidden rounded-xl border border-[#f2c6cc] bg-[#fdf2f4] px-4 py-3 text-sm font-medium text-[#8f1024]"
        >
          {warningMsg}
        </div>
      )}

      {/* Interactive Form (hidden when printing or when previewing on screen) */}
      <div className={showPreview ? "hidden" : "print:hidden space-y-6"}>
        {/* Header Details & Photo */}
        <section className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs">
          <h2 className="border-b border-[#dceae4] pb-2 text-lg font-bold text-[#0f2421]">
            কার্যালয় ও আবেদনপত্রের তথ্য
          </h2>
          <div className="grid gap-4 md:grid-cols-[1fr_200px]">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>
                  নিবন্ধন কার্যালয়ের নাম (ইউনিয়ন/পৌরসভা/সিটি কর্পোরেশন/ক্যান্টনমেন্ট বোর্ড/দূতাবাস)
                </label>
                <input
                  type="text"
                  value={form.officeName}
                  onChange={(e) => setField("officeName", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  আবেদন পত্র নম্বর (৬ সংখ্যা, অফিস থেকে প্রাপ্ত হলে)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.applicationNo}
                  onChange={(e) =>
                    setField("applicationNo", toAsciiDigits(e.target.value, 6))
                  }
                  placeholder="যেমন: 123456"
                  maxLength={6}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>আবেদনের তারিখ</label>
                <input
                  type="date"
                  value={form.applicationDate}
                  onChange={(e) => setField("applicationDate", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Passport photo box */}
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c5d4ce] bg-[#f8faf9] p-3 text-center">
              {form.photoDataUrl ? (
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.photoDataUrl}
                    alt="পাসপোর্ট ছবি"
                    className="h-28 w-24 rounded-lg border border-[#dceae4] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setField("photoDataUrl", "")}
                    aria-label="ছবি সরান"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#c8102e] text-white shadow"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center gap-1.5 text-xs text-[#516a65]">
                  <ImagePlus className="h-7 w-7 text-[#0f6e4c]" />
                  <span className="font-semibold text-[#0f2421]">
                    পাসপোর্ট সাইজের ছবি
                  </span>
                  <span>(নিজের নিবন্ধনের ক্ষেত্রে ঐচ্ছিক)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>
        </section>

        {/* Section 1 */}
        <section className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs">
          <h2 className="border-b border-[#dceae4] pb-2 text-lg font-bold text-[#0f2421]">
            ১. নিবন্ধনাধীন ব্যক্তির পরিচিতি
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>নাম বাংলায় (স্পষ্ট অক্ষরে)</label>
              <input
                type="text"
                value={form.personNameBn}
                onChange={(e) => setField("personNameBn", e.target.value)}
                placeholder="যেমন: মোঃ তানভীর আহমেদ"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                Name in English (Capital Letters)
              </label>
              <input
                type="text"
                value={form.personNameEn}
                onChange={(e) =>
                  setField("personNameEn", e.target.value.toUpperCase())
                }
                placeholder="MD TANVIR AHMED"
                className={`${inputCls} font-mono uppercase`}
              />
            </div>
            <div>
              <label className={labelCls}>জন্ম তারিখ (খ্রী:)</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setField("dob", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                পিতা ও মাতার কততম সন্তান¹
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={form.childOrder}
                onChange={(e) =>
                  setField("childOrder", toAsciiDigits(e.target.value, 2))
                }
                placeholder="যেমন: 1"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <p className={labelCls}>লিঙ্গ</p>
            <div className="flex flex-wrap gap-2">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setField("gender", g.value)}
                  className={`min-h-10 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                    form.gender === g.value
                      ? "border-[#16a36e] bg-[#e7f7f0] text-[#0f6e4c]"
                      : "border-[#c5d4ce] bg-white text-[#2c3c36] hover:bg-[#eef4f1]"
                  }`}
                >
                  {g.labelBn}
                </button>
              ))}
            </div>
          </div>

          <AddressFields
            title="জন্মস্থানের ঠিকানা²"
            value={form.birthAddress}
            onChange={(next) => setField("birthAddress", next)}
          />
        </section>

        {/* Section 2 */}
        <section className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs">
          <h2 className="border-b border-[#dceae4] pb-2 text-lg font-bold text-[#0f2421]">
            ২. পিতা ও মাতার বিবরণ
          </h2>

          {/* Father */}
          <div className="space-y-3 rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4">
            <h3 className="text-sm font-bold text-[#0f6e4c]">পিতার বিবরণ</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>পিতার নাম বাংলায় (স্পষ্ট অক্ষরে)</label>
                <input
                  type="text"
                  value={form.fatherNameBn}
                  onChange={(e) => setField("fatherNameBn", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Father&apos;s Name in English (Capital Letters)
                </label>
                <input
                  type="text"
                  value={form.fatherNameEn}
                  onChange={(e) =>
                    setField("fatherNameEn", e.target.value.toUpperCase())
                  }
                  className={`${inputCls} font-mono uppercase`}
                />
              </div>
              <div>
                <label className={labelCls}>জন্ম নিবন্ধন নম্বর (১৭ সংখ্যা)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.fatherBrn}
                  onChange={(e) =>
                    setField("fatherBrn", toAsciiDigits(e.target.value, 17))
                  }
                  maxLength={17}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>
                  জাতীয় পরিচয়পত্র নম্বর (১০/১৩/১৭ সংখ্যা)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.fatherNid}
                  onChange={(e) =>
                    setField("fatherNid", toAsciiDigits(e.target.value, 17))
                  }
                  maxLength={17}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>
                  বিদেশ অবস্থানের ক্ষেত্রে পাসপোর্ট নম্বর
                </label>
                <input
                  type="text"
                  value={form.fatherPassport}
                  onChange={(e) =>
                    setField("fatherPassport", e.target.value.toUpperCase())
                  }
                  className={`${inputCls} font-mono uppercase`}
                />
              </div>
              <div>
                <label className={labelCls}>
                  জাতীয়তা (বাংলাদেশী ব্যতিত ভিন্ন হইলে)
                </label>
                <input
                  type="text"
                  value={form.fatherNationality}
                  onChange={(e) =>
                    setField("fatherNationality", e.target.value)
                  }
                  placeholder="বাংলাদেশী হলে ফাঁকা রাখতে পারেন"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Mother */}
          <div className="space-y-3 rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4">
            <h3 className="text-sm font-bold text-[#0f6e4c]">মাতার বিবরণ</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>মাতার নাম বাংলায় (স্পষ্ট অক্ষরে)</label>
                <input
                  type="text"
                  value={form.motherNameBn}
                  onChange={(e) => setField("motherNameBn", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Mother&apos;s Name in English (Capital Letters)
                </label>
                <input
                  type="text"
                  value={form.motherNameEn}
                  onChange={(e) =>
                    setField("motherNameEn", e.target.value.toUpperCase())
                  }
                  className={`${inputCls} font-mono uppercase`}
                />
              </div>
              <div>
                <label className={labelCls}>জন্ম নিবন্ধন নম্বর (১৭ সংখ্যা)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.motherBrn}
                  onChange={(e) =>
                    setField("motherBrn", toAsciiDigits(e.target.value, 17))
                  }
                  maxLength={17}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>
                  জাতীয় পরিচয়পত্র নম্বর (১০/১৩/১৭ সংখ্যা)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.motherNid}
                  onChange={(e) =>
                    setField("motherNid", toAsciiDigits(e.target.value, 17))
                  }
                  maxLength={17}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>
                  বিদেশ অবস্থানের ক্ষেত্রে পাসপোর্ট নম্বর
                </label>
                <input
                  type="text"
                  value={form.motherPassport}
                  onChange={(e) =>
                    setField("motherPassport", e.target.value.toUpperCase())
                  }
                  className={`${inputCls} font-mono uppercase`}
                />
              </div>
              <div>
                <label className={labelCls}>
                  জাতীয়তা (বাংলাদেশী ব্যতিত ভিন্ন হইলে)
                </label>
                <input
                  type="text"
                  value={form.motherNationality}
                  onChange={(e) =>
                    setField("motherNationality", e.target.value)
                  }
                  placeholder="বাংলাদেশী হলে ফাঁকা রাখতে পারেন"
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs">
          <h2 className="border-b border-[#dceae4] pb-2 text-lg font-bold text-[#0f2421]">
            ৩. স্থায়ী ঠিকানা
          </h2>
          <AddressFields
            title="স্থায়ী ঠিকানা"
            value={form.permanentAddress}
            onChange={(next) => setField("permanentAddress", next)}
            copyActionLabel="জন্মস্থানের ঠিকানার মতো একই"
            onCopy={() =>
              setField("permanentAddress", cloneAddress(form.birthAddress))
            }
          />
        </section>

        {/* Section 4 */}
        <section className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs">
          <h2 className="border-b border-[#dceae4] pb-2 text-lg font-bold text-[#0f2421]">
            ৪. বর্তমান ঠিকানা
          </h2>
          <AddressFields
            title="বর্তমান ঠিকানা"
            value={form.presentAddress}
            onChange={(next) => setField("presentAddress", next)}
            copyActionLabel="স্থায়ী ঠিকানার মতো একই"
            onCopy={() =>
              setField("presentAddress", cloneAddress(form.permanentAddress))
            }
          />
        </section>

        {/* Section 5 */}
        <section className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs">
          <h2 className="border-b border-[#dceae4] pb-2 text-lg font-bold text-[#0f2421]">
            ৫. আবেদনকারীর প্রত্যয়ন
          </h2>
          <p className="text-xs leading-relaxed text-[#516a65]">
            নিবন্ধনাধীন ব্যক্তি ১৮ বৎসরের নিম্নে বয়স্ক হলে তাহার পিতা বা মাতা বা আইনানুগ অভিভাবক* বা বিধি-৯ মতে ক্ষমতাপ্রাপ্ত ব্যক্তি** প্রত্যয়নপূর্বক স্বাক্ষর/টিপসহি প্রদান করিবেন।
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>আবেদনকারীর নাম</label>
              <input
                type="text"
                value={form.applicantName}
                onChange={(e) => setField("applicantName", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>আবেদনকারীর ঠিকানা</label>
              <input
                type="text"
                value={form.applicantAddress}
                onChange={(e) => setField("applicantAddress", e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <p className={labelCls}>আবেদনাধীন ব্যক্তির সহিত সম্পর্ক</p>
            <div className="flex flex-wrap gap-2">
              {RELATIONSHIP_OPTIONS.map((rel) => (
                <button
                  key={rel.value}
                  type="button"
                  onClick={() => setField("applicantRelationship", rel.value)}
                  className={`min-h-9 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    form.applicantRelationship === rel.value
                      ? "border-[#16a36e] bg-[#e7f7f0] text-[#0f6e4c]"
                      : "border-[#c5d4ce] bg-white text-[#2c3c36] hover:bg-[#eef4f1]"
                  }`}
                >
                  {rel.labelBn}
                </button>
              ))}
            </div>
          </div>

          {isOtherApplicant && (
            <div className="grid gap-3 rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4 sm:grid-cols-2">
              <p className="sm:col-span-2 text-xs font-bold text-[#0f2421]">
                পিতা, মাতা ব্যতিরেকে অন্য কেহ হইলে:
              </p>
              <div>
                <label className={labelCls}>জন্ম নিবন্ধন নম্বর (১৭ সংখ্যা)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.applicantBrn}
                  onChange={(e) =>
                    setField("applicantBrn", toAsciiDigits(e.target.value, 17))
                  }
                  maxLength={17}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>জাতীয় পরিচয়পত্র নম্বর</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.applicantNid}
                  onChange={(e) =>
                    setField("applicantNid", toAsciiDigits(e.target.value, 17))
                  }
                  maxLength={17}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          )}

          {/* Attachments reminder */}
          <div className="space-y-2 rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#0f2421]">
              <FileCheck2 className="h-4 w-4 text-[#0f6e4c]" />
              <span>সংযুক্তির চেকলিস্ট (ফর্মের সাথে যা জমা দিতে হবে)</span>
            </p>
            <div className="grid gap-2 text-xs text-[#2c3c36] sm:grid-cols-2">
              {[
                { key: "photo" as const, label: "১। আবেদনকারীর পাসপোর্ট সাইজ ছবি" },
                { key: "birthProof" as const, label: "২। জন্মস্থান ও জন্ম তারিখের প্রমাণক" },
                { key: "permanentProof" as const, label: "৩। স্থায়ী ঠিকানার প্রমাণক" },
                { key: "other" as const, label: "৪। অন্যান্য (অভিভাবক/ক্ষমতাপ্রাপ্তির প্রমাণক)" },
              ].map((att) => (
                <label key={att.key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.attachments[att.key]}
                    onChange={(e) =>
                      setField("attachments", {
                        ...form.attachments,
                        [att.key]: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#16a36e]"
                  />
                  <span>{att.label}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-[#a8dbc3] bg-[#eef9f4] p-3.5 text-xs leading-relaxed text-[#0f2421]">
            <input
              type="checkbox"
              checked={form.declarationAccepted}
              onChange={(e) =>
                setField("declarationAccepted", e.target.checked)
              }
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#16a36e]"
            />
            <span>
              আমি সজ্ঞানে ঘোষণা করিতেছি যে, উপরে বর্ণিত যাবতীয় তথ্য সঠিক এবং আমার/আবেদনকারীর ব্যক্তির অন্য কোথাও জন্ম নিবন্ধিত হয় নাই; হইয়া থাকিলে আমি তাহার জন্য আইনত দায়ী থাকিব।
            </span>
          </label>
        </section>

        {/* Bottom Print Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => triggerPrint("filled")}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#16a36e] px-6 text-base font-bold text-white shadow-xs hover:bg-[#10865a]"
          >
            <Printer className="h-5 w-5" />
            <span>পূরণকৃত ফর্ম প্রিন্ট / PDF সেভ করুন</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPrintMode("filled");
              setShowPreview(true);
            }}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#dceae4] bg-white px-5 text-base font-semibold text-[#0f6e4c] hover:bg-[#e7f7f0]"
          >
            <Eye className="h-5 w-5" />
            <span>২ পৃষ্ঠার প্রিভিউ দেখুন</span>
          </button>
        </div>
      </div>

      {/* On-screen preview OR print target */}
      <div
        className={
          showPreview ? "block overflow-x-auto pb-6" : "hidden print:block"
        }
      >
        <PrintableBirthRegistrationForm data={form} mode={printMode} />
      </div>
    </div>
  );
}
