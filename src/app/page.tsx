"use client";

import { useMemo, useState } from "react";
import * as Papa from "papaparse";

type TableRow = Record<string, string | number | boolean | null | undefined>;

 function GHGSection({
  title,
  endpoint,
}: {
  title: string;
  endpoint: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<TableRow[] | null>(null);
  const [expanded, setExpanded] = useState(false);

  const displayColumns = [
    "ENGSRC_NM",    // 에너지원
    "DATA_DVSN_CD", // 자료구분
    "TOB_NM",       // 업종
    "USEMS_QNTY",   // 배출량
    "UNIT_NM",      // 단위
    "TRGT_YEAR",    // 연도
  ] as const;

  const headerLabels: Record<(typeof displayColumns)[number], string> = {
    ENGSRC_NM: "에너지원",
    DATA_DVSN_CD: "자료구분",
    TOB_NM: "업종",
    USEMS_QNTY: "배출량",
    UNIT_NM: "단위",
    TRGT_YEAR: "연도",
  };

  const formatCell = (key: (typeof displayColumns)[number], value: unknown): string => {
    if (key === "USEMS_QNTY") {
      const num = Number(value);
      if (Number.isFinite(num)) {
        return new Intl.NumberFormat("ko-KR").format(num);
      }
      return String(value ?? "");
    }
    return String(value ?? "");
  };

  const handleFetch = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (rows) {
      setExpanded(true);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ghg", { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const candidate = Array.isArray(data?.opentable?.field)
        ? (data.opentable.field as TableRow[])
        : Array.isArray(data?.rows)
        ? (data.rows as TableRow[])
        : Array.isArray(data?.data)
        ? (data.data as TableRow[])
        : [];
      const newRows = candidate;
      setRows(newRows);
      setExpanded(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      setRows(null);
      setExpanded(false);
    } finally {
      setLoading(false);
    }
  };

  const headers = displayColumns as unknown as string[];

  return (
    <section className="w-full max-w-7xl border border-[#ccc] rounded-lg p-5 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button
          onClick={handleFetch}
          className="rounded-md bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "조회중..." : expanded ? "▴ 접기" : "조회하기"}
        </button>
      </div>
      <div className="mt-4">
        {error && (
          <p className="text-red-600 dark:text-red-400 text-sm">오류: {error}</p>
        )}
        {expanded && rows && rows.length === 0 && (
          <p className="text-sm text-black/70 dark:text-white/70">데이터가 없습니다.</p>
        )}
        {expanded && rows && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  {displayColumns.map((key) => (
                    <th key={key} className="border-b text-center px-2 py-1.5 text-gray-700 font-medium">
                      {headerLabels[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx} className="odd:bg-gray-50">
                    {displayColumns.map((key) => (
                      <td key={key} className="px-2 py-1.5 align-middle text-center">
                        {formatCell(key, row[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function LocalGiftsSection({
  title,
  endpoint,
  body,
  headers,
}: {
  title: string;
  endpoint: string;
  body?: unknown;
  headers?: Record<string, string>;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<TableRow[] | null>(null);
  const [expanded, setExpanded] = useState(false);

  const displayColumns = [
    "crtr_ym", // 사용연월
    "emd_nm",  // 읍면동명
    "stlm_amt", // 결제금액
    "stlm_nocs", // 결제건수
  ] as const;

  const headerLabels: Record<(typeof displayColumns)[number], string> = {
    crtr_ym: "사용연월",
    emd_nm: "읍면동명",
    stlm_amt: "결제금액",
    stlm_nocs: "결제건수",
  };

  const formatCell = (key: (typeof displayColumns)[number], value: unknown): string => {
    if (key === "crtr_ym") {
      const v = String(value ?? "");
      if (v.length === 6) {
        const year = v.slice(0, 4);
        const month = v.slice(4, 6);
        return `${year}년 ${month}월`;
      }
      return v;
    }
    if (key === "stlm_amt") {
      const num = Number(value ?? 0);
      if (Number.isFinite(num)) {
        return `${new Intl.NumberFormat("ko-KR").format(num)}원`;
      }
      return String(value ?? "");
    }
    return String(value ?? "");
  };

  const handleFetch = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (rows) {
      setExpanded(true);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(endpoint, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      console.log(data);
      const candidate = Array.isArray(data?.rows)
        ? (data.rows as TableRow[])
        : Array.isArray(data?.data)
        ? (data.data as TableRow[])
        : [];
      setRows(candidate);
      setExpanded(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      setRows(null);
      setExpanded(false);
    } finally {
      setLoading(false);
    }
  };

  const headersKeys = displayColumns as unknown as string[];

  return (
    <section className="w-full max-w-7xl border border-[#ccc] rounded-lg p-5 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button
          onClick={handleFetch}
          className="rounded-md bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "조회중..." : expanded ? "▴ 접기" : "조회하기"}
        </button>
      </div>
      <div className="mt-4">
        {error && (
          <p className="text-red-600 dark:text-red-400 text-sm">오류: {error}</p>
        )}
        {expanded && rows && rows.length === 0 && (
          <p className="text-sm text-black/70 dark:text-white/70">데이터가 없습니다.</p>
        )}
        {expanded && rows && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  {displayColumns.map((key) => (
                    <th key={key} className="border-b text-center px-2 py-1.5 text-gray-700 font-medium">
                      {headerLabels[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx} className="odd:bg-gray-50">
                    {displayColumns.map((key) => (
                      <td key={key} className="px-2 py-2 align-middle text-center">
                        {formatCell(key, row[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function StaticCsvSection({ title, csvPath }: { title: string; csvPath: string }) {
  const [rows, setRows] = useState<TableRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const headers = useMemo(() => (rows && rows.length > 0 ? Object.keys(rows[0]!) : []), [rows]);

  const getColClass = (h: string) => {
    if (h.includes("주소")) return "w-40"; // make address column narrower
    if (h.includes("시도")) return "w-32"; // make province column wider
    return "";
  };

  const handleFetch = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (rows) {
      setExpanded(true);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const url = encodeURI(csvPath);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = await res.arrayBuffer();
      let text: string;
      try {
        text = new TextDecoder("euc-kr").decode(buffer);
      } catch {
        text = new TextDecoder().decode(buffer);
      }
      const parsed = Papa.parse<TableRow>(text, { header: true, skipEmptyLines: true });
      if (parsed.errors && parsed.errors.length > 0) {
        throw new Error(parsed.errors[0]?.message ?? "CSV parse error");
      }
      setRows(parsed.data as TableRow[]);
      setExpanded(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      setRows(null);
      setExpanded(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-7xl border border-[#ccc] rounded-lg p-5 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button
          onClick={handleFetch}
          className="rounded-md bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "조회중..." : expanded ? "▴ 접기" : "조회하기"}
        </button>
      </div>
      <div className="mt-4">
        {error && <p className="text-red-600 dark:text-red-400 text-sm">오류: {error}</p>}
        {expanded && rows && rows.length === 0 && (
          <p className="text-sm text-black/70 dark:text-white/70">데이터가 없습니다.</p>
        )}
        {expanded && rows && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  {headers.map((h) => (
                    <th key={h} className={`border-b text-center px-2 py-1.5 text-gray-700 font-medium ${getColClass(h)}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx} className="odd:bg-gray-50">
                    {headers.map((h) => (
                      <td key={h} className="px-2 py-1.5 align-center text-center">{String(row[h] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function UnifiedSearchSection() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <section className="w-full max-w-7xl border border-[#ccc] rounded-lg p-5 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">공통 입력으로 동시 조회</h2>
      </div>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-700">도시</label>
            <input
              type="text"
              placeholder="대전"
              className="border border-[#ccc] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-700">지역구</label>
            <input
              type="text"
              placeholder="서구"
              className="border border-[#ccc] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-700">동네</label>
            <input
              type="text"
              placeholder="둔산동"
              className="border border-[#ccc] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-700">업종</label>
            <input
              type="text"
              placeholder="한식"
              className="border border-[#ccc] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            className="rounded-md bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700"
            onClick={() => {}}
          >
            동시 조회
          </button>
        </div>
      </form>
    </section>
  );
}

export default function Home() {
  return (
    <div className="font-sans min-h-screen p-8 pb-20 sm:p-20">
      <main className="flex flex-col gap-8 items-stretch max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold">셋업(3up) - 공공데이터 MVP</h1>
        <StaticCsvSection title="대전광역시 착한가격업소" csvPath="/대전광역시_착한가격업소 현황_20220831.csv" />
        <LocalGiftsSection
          title="지역사랑상품권 결제금액 상위 지역"
          endpoint="/api/local-gifts"
        />
        <GHGSection
          title="온실가스배출량 상위 상업부문"
          endpoint="/api/sample/ghg-emissions"
        />
        <UnifiedSearchSection />
      </main>
    </div>
  );
}
