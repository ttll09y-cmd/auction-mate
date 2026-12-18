// 가상 샘플 경매 물건 생성기 (실제 물건 아님). 실행: node scripts/generate-sample-data.mjs
import { writeFileSync } from "node:fs";

let seed = 20261218;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const between = (a, b) => a + rnd() * (b - a);
const roundTo = (n, unit) => Math.round(n / unit) * unit;

const REGIONS = [
  { sido: "서울", sigungu: ["강남구", "송파구", "노원구", "마포구", "양천구", "관악구"], court: "서울중앙지방법원", priceMul: 3.6, regulated: true, station: ["샘플선 A역", "샘플선 B역"] },
  { sido: "경기", sigungu: ["성남시 분당구", "수원시 영통구", "고양시 일산동구", "용인시 수지구", "부천시"], court: "수원지방법원", priceMul: 1.6, regulated: false, station: ["샘플선 C역"] },
  { sido: "인천", sigungu: ["연수구", "남동구", "부평구"], court: "인천지방법원", priceMul: 0.9, regulated: false, station: ["샘플선 D역"] },
  { sido: "부산", sigungu: ["해운대구", "수영구", "동래구"], court: "부산지방법원", priceMul: 0.9, regulated: false, station: ["샘플선 E역"] },
  { sido: "대구", sigungu: ["수성구", "달서구"], court: "대구지방법원", priceMul: 0.8, regulated: false, station: ["샘플선 F역"] },
  { sido: "대전", sigungu: ["유성구", "서구"], court: "대전지방법원", priceMul: 0.7, regulated: false, station: ["샘플선 G역"] },
  { sido: "광주", sigungu: ["남구", "북구"], court: "광주지방법원", priceMul: 0.6, regulated: false, station: ["샘플선 H역"] },
  { sido: "강원", sigungu: ["춘천시", "원주시"], court: "춘천지방법원", priceMul: 0.45, regulated: false, station: [] },
  { sido: "제주", sigungu: ["제주시", "서귀포시"], court: "제주지방법원", priceMul: 0.7, regulated: false, station: [] },
];

const TYPES = [
  { type: "아파트", w: 10, area: [39, 135], base: 350_000_000 },
  { type: "오피스텔", w: 4, area: [20, 60], base: 180_000_000 },
  { type: "빌라", w: 5, area: [30, 80], base: 200_000_000 },
  { type: "단독주택", w: 2, area: [80, 200], base: 450_000_000 },
  { type: "상가", w: 2, area: [25, 150], base: 300_000_000 },
  { type: "토지", w: 2, area: [200, 1500], base: 150_000_000 },
];
const typeBag = TYPES.flatMap((t) => Array(t.w).fill(t));

const items = [];
for (let i = 1; i <= 48; i++) {
  const r = pick(REGIONS);
  const t = pick(typeBag);
  const area = Math.round(between(t.area[0], t.area[1]) * 10) / 10;
  const sizeMul = t.type === "토지" ? area / 600 : area / ((t.area[0] + t.area[1]) / 2);
  const appraisal = roundTo(t.base * r.priceMul * sizeMul * between(0.6, 1.9), 1_000_000);
  const failedCount = pick([0, 0, 1, 1, 1, 2, 2, 3, 4]);
  const minBid = roundTo(appraisal * Math.pow(0.8, failedCount), 100_000);
  const sale = roundTo(appraisal * between(0.92, 1.12), 1_000_000);
  const hasJeonse = !["상가", "토지"].includes(t.type);
  const builtYear = t.type === "토지" ? undefined : Math.floor(between(1985, 2022));

  const rights = {};
  const roll = rnd();
  if (roll < 0.18) {
    const deposit = roundTo(sale * between(0.2, 0.6), 1_000_000);
    const claimed = rnd() < 0.6;
    rights.seniorTenant = {
      deposit,
      hasOpposingPower: rnd() < 0.7,
      claimedDividend: claimed,
      expectedDividend: claimed ? roundTo(deposit * pick([0.5, 1, 1]), 1_000_000) : 0,
    };
  }
  if (rnd() < 0.07) rights.lien = true;
  if ((t.type === "토지" || t.type === "단독주택") && rnd() < 0.3) rights.statutorySuperficies = true;
  if (rnd() < 0.07) rights.shareAuction = true;
  if (rnd() < 0.04) rights.seniorProvisionalDisposition = true;
  if ((t.type === "아파트" || t.type === "빌라") && rnd() < 0.06) rights.landRightUnregistered = true;
  if (t.type === "빌라" && rnd() < 0.3) rights.illegalBuilding = true;
  if (t.type !== "토지" && rnd() < 0.3) rights.unpaidMgmtFee = roundTo(between(500_000, 15_000_000), 10_000);
  if (rnd() < 0.15) rights.occupantUnknown = true;

  const day = 5 + Math.floor(rnd() * 80);
  const bid = new Date(Date.UTC(2027, 0, 1) + day * 86_400_000).toISOString().slice(0, 10);
  const sigungu = pick(r.sigungu);
  const hasStation = r.station.length > 0 && t.type !== "토지";

  items.push({
    id: `s${String(i).padStart(3, "0")}`,
    caseNumber: `샘플-2026-${String(i).padStart(4, "0")}`,
    court: r.court,
    address: `${r.sido} ${sigungu} (샘플 ${t.type} ${i}호)`,
    sido: r.sido,
    sigungu,
    type: t.type,
    areaM2: area,
    builtYear,
    floor: ["아파트", "오피스텔", "빌라"].includes(t.type) ? 1 + Math.floor(rnd() * 20) : undefined,
    appraisalPrice: appraisal,
    minBidPrice: minBid,
    bidDate: bid,
    failedCount,
    isResale: rnd() < 0.06,
    // 2025-10-15 대책: 서울 전역 + 경기 12곳(분당구·영통구·수지구 등) 규제지역
    isRegulatedArea: r.sido === "서울" || ["성남시 분당구", "수원시 영통구", "용인시 수지구"].includes(sigungu),
    market: {
      salePrice: sale,
      jeonsePrice: hasJeonse ? roundTo(sale * between(0.45, 0.8), 1_000_000) : undefined,
      source: "sample",
    },
    rights,
    location: {
      elementaryDistanceM: t.type === "토지" ? undefined : Math.round(between(150, 1600) / 10) * 10,
      academyCount: t.type === "토지" ? undefined : Math.floor(between(0, r.sido === "서울" ? 60 : 30)),
      stationDistanceM: hasStation ? Math.round(between(150, 2000) / 10) * 10 : undefined,
      stationName: hasStation ? pick(r.station) : undefined,
      inRedevelopmentZone: builtYear !== undefined && builtYear < 1995 && rnd() < 0.4,
      floorAreaRatio: t.type === "아파트" ? Math.floor(between(150, 300)) : undefined,
    },
    isSample: true,
  });
}

writeFileSync(new URL("../data/sample-items.json", import.meta.url), JSON.stringify(items, null, 2) + "\n");
console.log(`샘플 ${items.length}건 생성`);
