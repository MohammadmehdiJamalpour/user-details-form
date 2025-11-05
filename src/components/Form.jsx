// Form.jsx
import { Fragment, useEffect, useState } from "react";
import { Switch, Transition } from "@headlessui/react";
import { Toaster, toast } from "react-hot-toast";
import DatePickerInput from "./DatePickerInput";

export default function Form() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [isRange, setIsRange] = useState(false);

  // single date
  const [jalaliIso, setJalaliIso] = useState("");
  const [gregorianDate, setGregorianDate] = useState(null);

  // range
  const [jalaliFrom, setJalaliFrom] = useState("");
  const [jalaliTo, setJalaliTo] = useState("");
  const [gregorianFrom, setGregorianFrom] = useState(null);
  const [gregorianTo, setGregorianTo] = useState(null);

  const [message, setMessage] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [isBlurAnimating, setIsBlurAnimating] = useState(false);

  const [highlightName, setHighlightName] = useState(false);
  const [highlightEmail, setHighlightEmail] = useState(false);
  const [highlightDate, setHighlightDate] = useState(false);

  const isDateValid =
    (!isRange && jalaliIso.trim().length > 0) ||
    (isRange && jalaliFrom.trim().length > 0 && jalaliTo.trim().length > 0);

  const isFormValid =
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    isDateValid;

  useEffect(() => {
    setIsBlurAnimating(true);
    const timer = setTimeout(() => setIsBlurAnimating(false), 250);
    return () => clearTimeout(timer);
  }, [submitted]);

  const triggerInvalidAnimation = () => {
    const nameEmpty = fullName.trim().length === 0;
    const emailEmpty = email.trim().length === 0;
    const singleDateEmpty = !isRange && jalaliIso.trim().length === 0;
    const rangeDateEmpty =
      isRange &&
      (jalaliFrom.trim().length === 0 || jalaliTo.trim().length === 0);
    const dateEmpty = singleDateEmpty || rangeDateEmpty;

    const missing = [];
    if (nameEmpty) {
      setHighlightName(true);
      missing.push("نام");
    }
    if (emailEmpty) {
      setHighlightEmail(true);
      missing.push("ایمیل");
    }
    if (dateEmpty) {
      setHighlightDate(true);
      missing.push("تاریخ");
    }

    if (missing.length > 0) {
      toast.error(`لطفاً فیلدهای ${missing.join("، ")} را تکمیل کنید.`);
    }

    setTimeout(() => {
      setHighlightName(false);
      setHighlightEmail(false);
      setHighlightDate(false);
    }, 400);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isFormValid) {
      triggerInvalidAnimation();
      return;
    }

    const payload = {
      fullName,
      email,
      isRange,
      jalaliDate: !isRange ? jalaliIso : undefined,
      gregorianDate: !isRange ? gregorianDate : undefined,
      jalaliFrom: isRange ? jalaliFrom : undefined,
      jalaliTo: isRange ? jalaliTo : undefined,
      gregorianFrom: isRange ? gregorianFrom : undefined,
      gregorianTo: isRange ? gregorianTo : undefined,
      message,
    };

    console.log("Form payload:", payload);

    toast.success("درخواست شما با موفقیت ثبت شد.");
    setSubmitted(true);
  };

  return (
    <div
      dir="rtl"
      className="min-h-[85vh] w-full flex items-center justify-center bg-gray-900 px-8 py-10 text-gray-100"
    >
      {/* Toasts */}
      <Toaster position="top-center" />

      <div className="w-full max-w-xl">
        <div
          className={`bg-gray-800/90 shadow-lg rounded-2xl p-6 sm:p-8 border border-gray-700 transition-all duration-300 ${
            isBlurAnimating ? "blur-sm scale-[0.99]" : "blur-0 scale-100"
          }`}
        >
          {/* Header */}
          <div className="mb-6 sm:mb-8 text-right">
            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-emerald-300 bg-gray-900 border border-emerald-700 px-3 py-1 rounded-full transition-colors duration-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
               فرم ثبت اطلاعات
            </p>

            <Transition
              show={!submitted}
              as={Fragment}
              enter="transition ease-out duration-300"
              enterFrom="opacity-0 translate-y-2"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 -translate-y-2"
            >
              <h1 className="mt-4 text-2xl sm:text-3xl font-semibold text-emerald-100">
                اطلاعات خود را وارد کنید
              </h1>
            </Transition>
          </div>

          {/* Success message */}
          <Transition
            show={submitted}
            as={Fragment}
            enter="transition ease-out duration-300"
            enterFrom="opacity-0 -translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 -translate-y-2"
          >
            <div className="mb-2 rounded-xl border border-emerald-600 bg-emerald-900/30 px-4 py-3 text-sm text-emerald-100 flex flex-col gap-3">
              <p>درخواست شما با موفقیت ثبت شد.</p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="inline-flex items-center justify-center self-start rounded-xl bg-emerald-500 hover:bg-emerald-700  px-3 py-1.5 text-xs font-semibold text-emerald-200 border border-emerald-500 hover:bg-emerald-600/20 transition-colors duration-200"
              >
                تغییر فرم ارسال شده
              </button>
            </div>
          </Transition>

          {/* Form */}
          <Transition
            show={!submitted}
            as={Fragment}
            enter="transition ease-out duration-300"
            enterFrom="opacity-0 translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-2"
          >
            <form onSubmit={handleSubmit} className="space-y-5 text-right">
              {/* Name + Email */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-100">
                    نام و نام خانوادگی
                  </label>
                  <input
                    type="text"
                    className={`w-full rounded-xl border bg-gray-900 px-3.5 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 shadow-sm focus:outline-none transition-all duration-600 transform ${
                      highlightName
                        ? "border-red-500 ring-2 ring-red-500 scale-105"
                        : "border-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    }`}
                    placeholder="مثلاً علی رضایی"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (e.target.value.trim().length > 0) {
                        setHighlightName(false);
                      }
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-100">
                    ایمیل
                  </label>
                  <input
                    type="email"
                    className={`w-full rounded-xl border bg-gray-900 px-3.5 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 shadow-sm focus:outline-none transition-all duration-400 transform ${
                      highlightEmail
                        ? "border-red-500 ring-2 ring-red-500 scale-110"
                        : "border-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    }`}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (e.target.value.trim().length > 0) {
                        setHighlightEmail(false);
                      }
                    }}
                  />
                </div>
              </div>

       
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <label className="block text-sm font-medium text-gray-100">
                    تاریخ
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-200">
                      انتخاب بصورت بازه
                    </span>
                    <Switch
                      checked={isRange}
                      onChange={(val) => {
                        setIsRange(val);
                        if (val) {
                          setJalaliIso("");
                          setGregorianDate(null);
                        } else {
                          setJalaliFrom("");
                          setJalaliTo("");
                          setGregorianFrom(null);
                          setGregorianTo(null);
                        }
                      }}
                      className={`${
                        isRange ? "bg-emerald-600" : "bg-gray-600"
                      } relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300`}
                    >
                      <span
                        className={`${
                          isRange ? "-translate-x-1" : "-translate-x-5"
                        } inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300`}
                      />
                    </Switch>
                  </div>
                </div>

             
                {!isRange ? (
                  <div
                    className={`transform transition-all duration-400 ${
                      highlightDate
                        ? "ring-2 ring-red-500 scale-105 rounded-2xl"
                        : ""
                    }`}
                  >
                    <DatePickerInput
                      mode="single"
                      onChange={(info) => {
                        const iso = info?.iso ?? "";
                        setJalaliIso(iso);
                        setGregorianDate(info?.gregorianDate ?? null);
                        if (iso) setHighlightDate(false);
                      }}
                      placeholder="مثلاً ۲۰ مهر ۱۴۰۴"
                    />
                  </div>
                ) : (
                  <div
                    className={`transform transition-all duration-400 ${
                      highlightDate
                        ? "ring-2 ring-red-500 scale-105 rounded-2xl"
                        : ""
                    }`}
                  >
                    <DatePickerInput
                      mode="range"
                      onRangeChange={({ from, to }) => {
                        const fromIso = from ? from.iso : "";
                        const toIso = to ? to.iso : "";
                        setJalaliFrom(fromIso);
                        setGregorianFrom(from ? from.gregorianDate : null);
                        setJalaliTo(toIso);
                        setGregorianTo(to ? to.gregorianDate : null);
                        if (fromIso && toIso) setHighlightDate(false);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-100">
                  توضیحات
                </label>
                <textarea
                  rows={4}
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3.5 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-300 resize-y"
                  placeholder="توضیحات خود را اینجا بنویسید..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {/* Submit */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4 pt-2">
                <button
                  type="submit"
                  className={`inline-flex items-center justify-center rounded-2xl px-6 py-2.5 text-sm font-semibold text-white shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-400 ${
                    isFormValid
                      ? "bg-emerald-500 hover:bg-emerald-700 focus:ring-emerald-500 cursor-pointer"
                      : "bg-emerald-500/60 cursor-not-allowed focus:ring-red-500/60"
                  }`}
                >
                  ارسال فرم
                </button>
              </div>
            </form>
          </Transition>
        </div>
      </div>
    </div>
  );
}
