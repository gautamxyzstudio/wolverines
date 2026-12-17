"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { API_ENDPOINTS } from "@/constants/endpoints";
import {
  formatEventDateUpper,
  formatEventTimeRange,
  formatEventWeekdayUpper,
  getEventUtcYmd,
  getTodayLocalYmd,
} from "./calendarEventsData";

interface ScheduleItem {
  id: string;
  ymd: string;
  monthKey: string; // e.g. "2026-12"
  monthLabel: string; // e.g. "Dec 2026"
  date: string;
  weekday: string;
  location: string;
  time: string;
}

function getMonthMeta(dateVal: string | Date): { monthKey: string; monthLabel: string } {
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return { monthKey: "unknown", monthLabel: "Other" };
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const monthLabel = d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return { monthKey: `${year}-${month}`, monthLabel };
}

export default function IndoorPracticeSchedule() {
  const [events, setEvents] = useState<ScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedFilter, setSelectedFilter] = useState<string>("UPCOMING");

  useEffect(() => {
    async function loadEvents() {
      setIsLoading(true);
      try {
        const res = await fetch(API_ENDPOINTS.EVENT);
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.data) && json.data.length > 0) {
            const mapped: ScheduleItem[] = json.data
              .map((item: any) => {
                const ymd = getEventUtcYmd(item.date);
                if (!ymd) return null;
                const { monthKey, monthLabel } = getMonthMeta(item.date);
                return {
                  id: item.id,
                  ymd,
                  monthKey,
                  monthLabel,
                  date: formatEventDateUpper(item.date),
                  weekday: formatEventWeekdayUpper(item.date),
                  location: item.location || "Address - 32470 Haida Dr, Abbotsford, BC V2T 5A6",
                  time: formatEventTimeRange(item.startTime, item.endTime),
                };
              })
              .filter(Boolean)
              .sort((a: ScheduleItem, b: ScheduleItem) => a.ymd.localeCompare(b.ymd));

            setEvents(mapped);

            const todayYmd = getTodayLocalYmd();
            const hasUpcoming = mapped.some((ev) => ev.ymd >= todayYmd);
            if (!hasUpcoming && mapped.length > 0) {
              setSelectedFilter("PAST");
            }
          } else {
            setEvents([]);
          }
        } else {
          setEvents([]);
        }
      } catch (err) {
        console.error("Error fetching /api/event:", err);
        setEvents([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadEvents();
  }, []);

  const todayYmd = useMemo(() => getTodayLocalYmd(), []);

  const upcomingEvents = useMemo(
    () => events.filter((ev) => ev.ymd >= todayYmd),
    [events, todayYmd]
  );

  const pastEvents = useMemo(
    () => events.filter((ev) => ev.ymd < todayYmd).sort((a, b) => b.ymd.localeCompare(a.ymd)),
    [events, todayYmd]
  );

  const upcomingMonths = useMemo(() => {
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const ev of upcomingEvents) {
      const existing = map.get(ev.monthKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(ev.monthKey, { key: ev.monthKey, label: ev.monthLabel, count: 1 });
      }
    }
    
    return Array.from(map.values());
  }, [upcomingEvents]);

  const displayedEvents = useMemo(() => {
    if (selectedFilter === "UPCOMING") return upcomingEvents;
    if (selectedFilter === "PAST") return pastEvents;
    return upcomingEvents.filter((ev) => ev.monthKey === selectedFilter);
  }, [selectedFilter, upcomingEvents, pastEvents]);

  const handleOpenCalendar = () => {
    window.dispatchEvent(new CustomEvent("wolverines:open-event-calendar"));
  };

  return (
    <section
      id="indoor-practice-schedule-section"
      className="w-full bg-white py-12 sm:py-16 lg:py-20 select-none relative"
    >
      <div className="site-container">
        {/* Centered Section Heading */}
        <div className="text-center mb-8 sm:mb-10">
          <h2
            className="text-[#DE2027] text-3xl sm:text-4xl lg:text-[46px] tracking-wide font-normal uppercase leading-none"
            style={{
              fontFamily: 'var(--font-bebas-neue), "Bebas Neue", sans-serif',
            }}
          >
            Winter PRACTICE SCHEDULE
          </h2>
        </div>

        {/* Filter Tabs (Upcoming / Months / Past) */}
        {!isLoading && events.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8 sm:mb-10">
            {upcomingEvents.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedFilter("UPCOMING")}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer border ${
                  selectedFilter === "UPCOMING"
                    ? "bg-[#DE2027] text-white border-[#DE2027] shadow-sm"
                    : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-[#DE2027]/50 hover:text-[#DE2027]"
                }`}
              >
                All Upcoming ({upcomingEvents.length})
              </button>
            )}

            {upcomingMonths.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedFilter(m.key)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer border ${
                  selectedFilter === m.key
                    ? "bg-[#DE2027] text-white border-[#DE2027] shadow-sm"
                    : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-[#DE2027]/50 hover:text-[#DE2027]"
                }`}
              >
                {m.label} ({m.count})
              </button>
            ))}

            {pastEvents.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedFilter("PAST")}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer border ${
                  selectedFilter === "PAST"
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-sm"
                    : "bg-white text-neutral-500 border-neutral-200 hover:text-neutral-800 hover:border-neutral-300"
                }`}
              >
                Past Sessions ({pastEvents.length})
              </button>
            )}
          </div>
        )}

        {/* 1. SKELETON LOADING STATE */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="border border-neutral-200 rounded-2xl p-6 sm:p-7 bg-neutral-50/60 flex flex-col justify-center"
              >
                <div className="h-4 w-24 bg-neutral-200 rounded-full mb-3" />
                <div className="h-5 w-44 bg-neutral-200 rounded-md mb-4" />
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-4 h-4 rounded-full bg-neutral-200 shrink-0" />
                  <div className="h-3.5 w-52 bg-neutral-200/80 rounded" />
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-neutral-200 shrink-0" />
                  <div className="h-3.5 w-36 bg-neutral-200/80 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. EMPTY STATE (No events found) */}
        {!isLoading && displayedEvents.length === 0 && (
          <div className="py-8 sm:py-14 flex flex-col items-center justify-center text-center max-w-lg mx-auto">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 mb-6 drop-shadow-sm rounded-2xl overflow-hidden border border-neutral-100 bg-white">
              <Image
                src="/images/no-events.jpg"
                alt="No events scheduled"
                fill
                className="object-cover"
                priority
              />
            </div>

            <h3
              className="text-2xl sm:text-3xl font-normal uppercase text-neutral-900 tracking-wide mb-2.5"
              style={{
                fontFamily: 'var(--font-bebas-neue), "Bebas Neue", sans-serif',
              }}
            >
              No Practice Sessions Scheduled
            </h3>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-6 font-normal max-w-md">
              There are currently no upcoming practice sessions or events listed in the schedule. Please check back soon or contact our coaching staff for updates.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[#DE2027] text-[#DE2027] hover:bg-[#DE2027] hover:text-white font-semibold text-xs sm:text-sm tracking-wide uppercase transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              <span>Refresh Schedule</span>
            </button>
          </div>
        )}

        {/* 3. POPULATED EVENTS GRID */}
        {!isLoading && displayedEvents.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {displayedEvents.map((item) => {
              const isPast = selectedFilter === "PAST";
              return (
                <div
                  key={item.id}
                  className={`border rounded-2xl p-6 sm:p-7 bg-white hover:shadow-md transition-shadow duration-200 flex flex-col justify-center ${
                    isPast ? "border-neutral-200 opacity-85" : "border-[#DE2027]"
                  }`}
                >
                  {/* Weekday Badge */}
                  {item.weekday && (
                    <div className="mb-2.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase ${
                          isPast
                            ? "bg-neutral-100 text-neutral-600"
                            : "bg-[#FFF1F2] text-[#DE2027]"
                        }`}
                      >
                        {item.weekday}
                      </span>
                    </div>
                  )}

                  {/* Date Header */}
                  <h3
                    className="text-[16px] sm:text-[17px] font-bold text-neutral-900 uppercase tracking-wide mb-3.5"
                    style={{
                      fontFamily: 'var(--font-open-sans), "Open Sans", sans-serif',
                    }}
                  >
                    {item.date}
                  </h3>

                  {/* Location Row */}
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-700 mb-2.5">
                    <svg
                      className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 mt-0.5 ${
                        isPast ? "text-neutral-500" : "text-[#DE2027]"
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 21c-4.418-5.5-7-9.5-7-13a7 7 0 1 1 14 0c0 3.5-2.582 7.5-7 13z"
                      />
                      <circle cx="12" cy="8" r="2.5" />
                    </svg>
                    <span className="leading-snug">{item.location}</span>
                  </div>

                  {/* Time Row */}
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm text-neutral-700">
                    <svg
                      className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${
                        isPast ? "text-neutral-500" : "text-[#DE2027]"
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6l4 2"
                      />
                    </svg>
                    <span className="leading-none font-medium">{item.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
