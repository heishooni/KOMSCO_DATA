import { NextResponse } from "next/server";

const BASE_URL = "https://apis.data.go.kr/B553530/GHG_LIST_03/GHG_LIST_03_01_VIEW";

export async function GET() {
  try {
    const allData: any[] = [];
    const totalPages = 5; // 전체 432개 데이터
    
    for (let page = 1; page <= totalPages; page++) {
      const url = `${BASE_URL}?`
          +`serviceKey=${process.env.PUBLIC_DATA_SERVICE_KEY}`
          +`&pageNo=${page}`
          +`&numOfRows=100`
          +`&q1=2018` // 연도
          +`&q2=CO2` // 자료구분(코드): A014 참조, CO2
          +`&apiType=JSON`;

      const upstream = await fetch(url, { method: "GET" });
      if (!upstream.ok) {
        const text = await upstream.text().catch(() => "");
        return NextResponse.json(
          { error: `Upstream ${upstream.status}`, details: text, upstreamUrl: url },
          { status: 502 }
        );
      }
      
      const data = await upstream.json();
      if (Array.isArray(data?.opentable?.field)) {
        allData.push(...data.opentable.field);
      }
    }

    const filtered = allData.filter((item: any) => {
        const engsrcNm = String(item.ENGSRC_NM || "").toLowerCase();
        const tobNm = String(item.TOB_NM || "").toLowerCase();
      
        return engsrcNm !== "합계" && 
             !tobNm.includes("합계") && 
             !tobNm.includes("소계");
    });
    
    const unique = filtered.filter((item: any, index: number, arr: any[]) => {
      const key = `${item.ENGSRC_NM}_${item.TOB_NM}`;
      return arr.findIndex((other: any) => 
        `${other.ENGSRC_NM}_${other.TOB_NM}` === key
      ) === index;
    });
    
    const sorted = unique
      .sort((a: any, b: any) => (Number(b.USEMS_QNTY) || 0) - (Number(a.USEMS_QNTY) || 0))
      .slice(0, 50);

    return NextResponse.json({
      opentable: {
        field: sorted
      }
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

