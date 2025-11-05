// DatePickerInput.jsx
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { toJalaali, toGregorian, jalaaliMonthLength } from "jalaali-js";
import { Transition, Listbox } from "@headlessui/react";
import {
  ChevronRightIcon,
  ChevronLeftIcon,
  XMarkIcon,
  ChevronDownIcon,
} from "@heroicons/react/20/solid";

const weekDays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const monthNames = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const toPersianDigits = (value) => {
  if (value === null || value === undefined) return "";
  const map = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(value).replace(/\d/g, (d) => map[d]);
};

const makeDateObj = (jy, jm, jd) => {
  const g = toGregorian(jy, jm, jd);
  const gregorianDate = new Date(g.gy, g.gm - 1, g.gd);
  const iso = `${jy}-${String(jm).padStart(2, "0")}-${String(jd).padStart(
    2,
    "0"
  )}`;
  const display = `${toPersianDigits(jd)} ${
    monthNames[jm - 1]
  } ${toPersianDigits(jy)}`;
  return { jy, jm, jd, iso, display, gregorianDate };
};

const isSameJalali = (a, b) =>
  a && b && a.jy === b.jy && a.jm === b.jm && a.jd === b.jd;

const isBetweenGregorian = (gDate, from, to) => {
  if (!from || !to) return false;
  return gDate > from.gregorianDate && gDate < to.gregorianDate;
};

// build cells  
const buildMonthCells = (jy, jm) => {
  const monthLength = jalaaliMonthLength(jy, jm);
  const g = toGregorian(jy, jm, 1);
  const jsDay = new Date(g.gy, g.gm - 1, g.gd).getDay(); 
  const offset = (jsDay + 1) % 7; 
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= monthLength; d++) cells.push(d);
  return cells;
};

export default function DatePickerInput({
  mode = "single", // "single" | "range"
  onChange, 
  onRangeChange, 
  placeholder = "مثلاً ۲۰ مهر ۱۴۰۴",
}) {
  const containerRef = useRef(null);

 
  const today = useMemo(() => {
    const now = new Date();
    return toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }, []);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(today.jy);
  const [viewMonth, setViewMonth] = useState(today.jm);
  const [slideDir, setSlideDir] = useState("next"); // "next" | "prev"
  const [monthKey, setMonthKey] = useState(() => `${today.jy}-${today.jm}`);

  useEffect(() => {
    setMonthKey(`${viewYear}-${viewMonth}`);
  }, [viewYear, viewMonth]);

  // year options: 50 before today.jy, 50 after
  const yearOptions = useMemo(() => {
    const base = today.jy;
    const arr = [];
    for (let y = base - 50; y <= base + 50; y++) {
      arr.push(y);
    }
    return arr;
  }, [today.jy]);


  const [selectedSingle, setSelectedSingle] = useState(null);


  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [activeField, setActiveField] = useState("from"); 
  const [hoverRangeEnd, setHoverRangeEnd] = useState(null);

  const resetRange = () => {
    setFromDate(null);
    setToDate(null);
    setHoverRangeEnd(null);
    setActiveField("from");
    onRangeChange && onRangeChange({ from: null, to: null });
  };

  // reset when mode changes
  useEffect(() => {
    if (mode === "single") {
      resetRange();
    } else if (mode === "range") {
      setSelectedSingle(null);
    }
  }, [mode]);

  // click outside → close
  useEffect(() => {
    const handler = (e) => {
      if (!open) return;
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setHoverRangeEnd(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // base month cells
  const days = useMemo(
    () => buildMonthCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  // next month 
  const nextMonth = useMemo(() => {
    let jy = viewYear;
    let jm = viewMonth + 1;
    if (jm === 13) {
      jm = 1;
      jy += 1;
    }
    return {
      jy,
      jm,
      days: buildMonthCells(jy, jm),
    };
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    setSlideDir("prev");
    setViewMonth((m) => {
      if (m === 1) {
        setViewYear((y) => y - 1);
        return 12;
      }
      return m - 1;
    });
  };

  const goNextMonth = () => {
    setSlideDir("next");
    setViewMonth((m) => {
      if (m === 12) {
        setViewYear((y) => y + 1);
        return 1;
      }
      return m + 1;
    });
  };

  const handleSelectDay = (day, jy, jm) => {
    if (!day) return;
    const dateObj = makeDateObj(jy, jm, day);

    if (mode === "single") {
      setSelectedSingle(dateObj);
      onChange && onChange(dateObj);
      setOpen(false);
      return;
    }

    // RANGE MODE
    if (!fromDate || (fromDate && toDate) || activeField === "from") {
      setFromDate(dateObj);
      setToDate(null);
      setHoverRangeEnd(null);
      setActiveField("to");
      onRangeChange && onRangeChange({ from: dateObj, to: null });
      return;
    }

    if (activeField === "to") {
      if (dateObj.gregorianDate <= fromDate.gregorianDate) return;
      setToDate(dateObj);
      setHoverRangeEnd(null);
      onRangeChange && onRangeChange({ from: fromDate, to: dateObj });
      setOpen(false);
    }
  };

  const inputDisplaySingle = selectedSingle ? selectedSingle.display : "";
  const inputDisplayFrom = fromDate ? fromDate.display : "";
  const inputDisplayTo = toDate ? toDate.display : "";

  // render one month 
  const renderMonth = (jy, jm, daysArr) => (
    <div>
      {/* month header  */}
      <div className="hidden sm:block text-sm font-semibold text-center mb-2">
        {monthNames[jm - 1]} {toPersianDigits(jy)}
      </div>

      {/* weekdays */}
      <div className="grid grid-cols-7 text-center text-xs text-gray-400 mb-2">
        {weekDays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* days */}
      <div className="grid grid-cols-7 gap-1 text-xs">
        {daysArr.map((d, idx) => {
          if (!d) return <div key={idx} className="h-9" />;

          const dayObj = makeDateObj(jy, jm, d);
          const g = dayObj.gregorianDate;

          const isFrom = isSameJalali(dayObj, fromDate);
          const isTo = isSameJalali(dayObj, toDate);
          const inFinalRange =
            fromDate && toDate && isBetweenGregorian(g, fromDate, toDate);

          const inHoverPreview =
            mode === "range" &&
            fromDate &&
            !toDate &&
            hoverRangeEnd &&
            g > fromDate.gregorianDate &&
            g < hoverRangeEnd.gregorianDate;

          const isToday =
            dayObj.jy === today.jy &&
            dayObj.jm === today.jm &&
            dayObj.jd === today.jd;

          let cls =
            "bg-gray-800 text-gray-100 border-gray-700 hover:bg-gray-700";

          if (isFrom || isTo) {
            cls = "bg-emerald-600 text-white border-emerald-500";
          } else if (inFinalRange) {
            cls = "bg-emerald-500/60 text-white border-emerald-500/70";
          } else if (inHoverPreview) {
            cls =
              "bg-emerald-200/30 text-emerald-100 border-emerald-200/60";
          } else if (isToday) {
            cls =
              "bg-gray-800 text-emerald-300 border-emerald-500 hover:bg-gray-700";
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectDay(d, jy, jm)}
              onMouseEnter={() => {
                if (
                  mode === "range" &&
                  fromDate &&
                  !toDate &&
                  activeField === "to"
                ) {
                  if (g > fromDate.gregorianDate) {
                    setHoverRangeEnd(dayObj);
                  } else {
                    setHoverRangeEnd(null);
                  }
                }
              }}
              onMouseLeave={() => {
                if (mode === "range" && !toDate) {
                  setHoverRangeEnd(null);
                }
              }}
              className={`h-9 flex items-center justify-center rounded-xl border transition-colors duration-300 ${cls}`}
            >
              {toPersianDigits(d)}
            </button>
          );
        })}
      </div>
    </div>
  );

  const currentMonthName = monthNames[viewMonth - 1];

  return (
    <div ref={containerRef} className="relative w-full">
      {mode === "single" ? (
        <input
          type="text"
          readOnly
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3.5 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-300"
          placeholder={placeholder}
          value={inputDisplaySingle}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            readOnly
            onFocus={() => {
              setActiveField("from");
              setOpen(true);
            }}
            onClick={() => {
              setActiveField("from");
              setOpen(true);
            }}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 transition-colors duration-300 ${
              activeField === "from"
                ? "border-emerald-500 bg-gray-900 text-gray-100 focus:ring-emerald-500"
                : "border-gray-700 bg-gray-900 text-gray-100 placeholder:text-gray-500 focus:ring-emerald-500 focus:border-emerald-500"
            }`}
            placeholder="از تاریخ (مثلاً ۲۰ مهر ۱۴۰۴)"
            value={inputDisplayFrom}
          />
          <input
            type="text"
            readOnly
            onFocus={() => {
              setActiveField("to");
              setOpen(true);
            }}
            onClick={() => {
              setActiveField("to");
              setOpen(true);
            }}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 transition-colors	duration-300 ${
              activeField === "to"
                ? "border-emerald-500 bg-gray-900 text-gray-100 focus:ring-emerald-500"
                : "border-gray-700 bg-gray-900 text-gray-100 placeholder:text-gray-500 focus:ring-emerald-500 focus:border-emerald-500"
            }`}
            placeholder="تا تاریخ (مثلاً ۲۵ مهر ۱۴۰۴)"
            value={inputDisplayTo}
          />
        </div>
      )}

      {/* DROPDOWN CALENDAR */}
      <Transition
        show={open}
        as={Fragment}
        enter="transition ease-out duration-300"
        enterFrom="opacity-0 translate-y-2"
        enterTo="opacity-100 translate-y-0"
        leave="transition ease-in duration-200"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 translate-y-2"
      >
     
        <div className="absolute z-50 mt-2 w-full right-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[125%]">
          <div className="rounded-2xl bg-gray-900 border border-gray-700 p-4 text-gray-100 shadow-xl overflow-hidden">
            {/* Header: chevrons + month + YEAR DROPDOWN */}
            <div className="flex items-center justify-between mb-3">
              {/* PREVIOUS month  */}
              <button
                type="button"
                onClick={goPrevMonth}
                className="h-8 w-8 flex items-center justify-center rounded-full bg-gray-800 border border-gray-600 text-gray-100 hover:bg-gray-700 transition-colors duration-300"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>

              
                  
              <div className="flex flex-row items-center gap-2 sm:flex-col sm:gap-1">
              
                <div className="sm:hidden text-sm font-semibold">
                  {currentMonthName}
                </div>

                {/* YEAR SELECT  */}
                <Listbox value={viewYear} onChange={(year) => setViewYear(year)}>
                  <div className="relative">
                    <Listbox.Button className="inline-flex items-center gap-1 rounded-full bg-gray-800 px-3 py-1 text-sm font-semibold text-gray-100 border border-gray-700 hover:bg-gray-700 transition-colors duration-300">
                      <span>{toPersianDigits(viewYear)}</span>
                      <ChevronDownIcon className="w-4 h-4" />
                    </Listbox.Button>

                    <Transition
                      as={Fragment}
                      enter="transition ease-out	duration-150"
                      enterFrom="opacity-0 translate-y-1"
                      enterTo="opacity-100 translate-y-0"
                      leave="transition ease-in	duration-100"
                      leaveFrom="opacity-100 translate-y-0"
                      leaveTo="opacity-0 translate-y-1"
                    >
                      <Listbox.Options className="absolute z-50 mt-1 max-h-60 w-24 overflow-auto rounded-xl bg-gray-900 border border-gray-700 py-1 text-sm shadow-lg focus:outline-none scrollbar-thin scrollbar-thumb-emerald-500 scrollbar-track-gray-800">
                        {yearOptions.map((year) => (
                          <Listbox.Option
                            key={year}
                            value={year}
                            className={({ active, selected }) =>
                              `cursor-pointer select-none px-3 py-1.5 ${
                                selected
                                  ? "bg-emerald-600 text-white"
                                  : active
                                  ? "bg-gray-800 text-gray-100"
                                  : "text-gray-100"
                              }`
                            }
                          >
                            {toPersianDigits(year)}
                          </Listbox.Option>
                        ))}
                      </Listbox.Options>
                    </Transition>
                  </div>
                </Listbox>
              </div>

              {/* RIGHT SIDE */}
              <div className="flex items-center gap-1">
                {mode === "range" && (fromDate || toDate) && (
                  <button
                    type="button"
                    onClick={resetRange}
                    className="h-8 w-8 flex items-center justify-center rounded-full bg-gray-800 border border-gray-600 text-gray-300 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors duration-300"
                    aria-label="پاک کردن بازه"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                )}

                {/* NEXT month  */}
                <button
                  type="button"
                  onClick={goNextMonth}
                  className="h-8 w-8 flex items-center justify-center rounded-full bg-gray-800 border border-gray-600 text-gray-100 hover:bg-gray-700 transition-colors duration-300"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sliding month body */}
            <div className="relative">
              <Transition
                key={monthKey}
                as={Fragment}
                appear
                enter="transform transition duration-300"
                enterFrom={
                  slideDir === "next"
                    ? "-translate-x-full opacity-0" 
                    : "translate-x-full opacity-0" 
                }
                enterTo="translate-x-0 opacity-100"
                leave="transform transition duration-300 absolute inset-0"
                leaveFrom="translate-x-0 opacity-100"
                leaveTo={
                  slideDir === "next"
                    ? "translate-x-full opacity-0" 
                    : "-translate-x-full opacity-0" 
                }
              >
              
                <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-4 sm:-translate-y-3">
                  {renderMonth(viewYear, viewMonth, days)}

                
                  <div className="hidden sm:block">
                    {renderMonth(nextMonth.jy, nextMonth.jm, nextMonth.days)}
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  );
}
