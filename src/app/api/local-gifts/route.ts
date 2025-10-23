import { NextResponse } from "next/server";

const BASE_URL = "https://apis.data.go.kr/B190001/localGiftsPaymentV3/paymentsV3";

export async function GET() {
  try {
    const allData: any[] = [];
    // const perPage = 1000; // 페이지당 1000개씩
    // const totalPages = 246; // 1000개씩 전체 데이터를 가져오기 위한 페이지 수
    const perPage = 2000;
    const totalPages = 1;
    
    for (let page = 1; page <= totalPages; page++) {
      const url = `${BASE_URL}?`
          +`serviceKey=${process.env.PUBLIC_DATA_SERVICE_KEY}`
          +`&pageNo=${page}`
          +`&perPage=${perPage}`
          +`&cond[crtr_ym::GTE]=202509` // 검색값보다 기준일자가 크거나 같은 데이터를 검색
          // +`&cond[crtr_ym::LTE]=202509` // 검색값보다 기준일자가 작거나 같은 데이터를 검색
          // +`&cond[usage_rgn_cd::EQ]=30200` // 사용처코드
          // +`&cond[par_gend::EQ]=F` //M 남자, F 여자
          // +`&cond[par_ag::EQ]=02` //01 10대, 02 20대, 03 30대, 04 40대, 05 50대, 06 60대 이상
          // +`&cond[emd_cd::EQ]=11680108` // 읍명동코드(법정동코드중 앞8자리)
          +`&returnType=JSON`;

      const upstream = await fetch(url, { method: "GET" });
      if (!upstream.ok) {
        const text = await upstream.text().catch(() => "");
        return NextResponse.json(
          { error: `Upstream ${upstream.status}`, details: text, upstreamUrl: url },
          { status: 502 }
        );
      }
      
      const data = await upstream.json();
      console.log("data:", data);
      if (Array.isArray(data?.data)) {
        allData.push(...data.data);
      }
    }
    
    const groupedData = new Map();
    
    allData.forEach((item: any) => {
      const key = `${item.emd_cd}_${item.crtr_ym}`;
      
      if (groupedData.has(key)) {
        const existing = groupedData.get(key);
        // 숫자 필드들 합산
        existing.stlm_nocs = (Number(existing.stlm_nocs) || 0) + (Number(item.stlm_nocs) || 0);
        existing.stlm_amt = (Number(existing.stlm_amt) || 0) + (Number(item.stlm_amt) || 0);
        existing.card_use_amt = (Number(existing.card_use_amt) || 0) + (Number(item.card_use_amt) || 0);
        existing.mbl_user_cnt = (Number(existing.mbl_user_cnt) || 0) + (Number(item.mbl_user_cnt) || 0);
        existing.mbl_use_amt = (Number(existing.mbl_use_amt) || 0) + (Number(item.mbl_use_amt) || 0);
      } else {
        groupedData.set(key, {
          ...item,
          par_ag: "",
          par_gend: ""
        });
      }
    });
    
    const aggregatedData = Array.from(groupedData.values())
      .filter((item: any) => item.emd_nm && item.emd_nm.trim() !== "");
    
    const sorted = aggregatedData
      .sort((a: any, b: any) => (Number(b.stlm_amt) || 0) - (Number(a.stlm_amt) || 0))
      .slice(0, 50);

    return NextResponse.json({
      data: sorted
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
