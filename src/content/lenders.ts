/**
 * 경락잔금대출을 상담할 수 있는 금융권 안내 (특정 금융사 추천·광고 아님).
 * 금리·한도는 수시로 바뀌므로 숫자 대신 특징과 공식 링크만 둔다. 기준일 2026-12-18.
 */
export interface LenderGroup {
  id: string;
  title: string;
  summary: string;
  pros: string[];
  cons: string[];
  goodFor: string;
  links: { label: string; href: string }[];
}

export const LENDER_GROUPS: LenderGroup[] = [
  {
    id: "bank",
    title: "시중은행 (1금융권)",
    summary: "금리가 가장 낮은 편이지만 심사가 까다로워요. 아파트처럼 담보 가치가 분명한 물건에 유리해요.",
    pros: ["금리가 낮은 편", "주택은 LTV 규제 안에서 안정적으로 실행"],
    cons: ["DSR 40% 기준으로 한도가 작게 나올 수 있음", "빌라·상가·토지는 취급하지 않는 지점이 많음", "법원 일정에 맞춘 빠른 실행이 어려울 때가 있음"],
    goodFor: "아파트, 소득 증빙이 확실한 직장인",
    links: [
      { label: "KB국민은행", href: "https://www.kbstar.com" },
      { label: "신한은행", href: "https://www.shinhan.com" },
      { label: "우리은행", href: "https://www.wooribank.com" },
      { label: "하나은행", href: "https://www.kebhana.com" },
      { label: "NH농협은행", href: "https://banking.nonghyup.com" },
    ],
  },
  {
    id: "mutual",
    title: "상호금융·저축은행 (2금융권)",
    summary: "새마을금고·신협·지역 농협·수협·저축은행 등. 경락잔금대출을 많이 다뤄 빌라·오피스텔·상가도 상담이 쉬워요.",
    pros: ["DSR 50% 기준으로 은행보다 한도가 클 수 있음", "비주택(오피스텔·상가·토지)도 취급", "경매 잔금 일정에 익숙한 지점이 많음"],
    cons: ["금리가 은행보다 높은 편", "지점(금고·조합)마다 조건이 크게 다름"],
    goodFor: "빌라·오피스텔·상가, 은행 한도가 부족할 때",
    links: [
      { label: "새마을금고", href: "https://www.kfcc.co.kr" },
      { label: "신협", href: "https://www.cu.co.kr" },
      { label: "저축은행중앙회", href: "https://www.fsb.or.kr" },
    ],
  },
  {
    id: "policy",
    title: "정책대출",
    summary: "무주택·소득 요건을 갖추면 고정금리로 낮게 빌릴 수 있는 정부 상품이에요. 경매로 산 집도 되는지, 잔금 기한 안에 실행되는지 먼저 꼭 물어보세요.",
    pros: ["금리가 낮고 고정금리", "생애최초·신혼부부 우대"],
    cons: ["소득·주택가격·면적 요건이 있음", "심사 기간이 길어 잔금 기한(약 1개월)에 못 맞출 수 있음"],
    goodFor: "무주택 실거주자, 생애최초 구입자",
    links: [
      { label: "주택도시기금 (디딤돌대출)", href: "https://nhuf.molit.go.kr" },
      { label: "한국주택금융공사 (보금자리론)", href: "https://www.hf.go.kr" },
    ],
  },
];

export const LOAN_TOOLS = [
  { label: "금융상품 한눈에 (금융감독원) — 주택담보대출 금리 비교", href: "https://finlife.fss.or.kr" },
  { label: "대출모집인 등록 조회 — 법정 앞 명함 상담사가 진짜 등록됐는지 확인", href: "https://www.loanconsultant.or.kr" },
];

export const LOAN_CHECKLIST = [
  "입찰 2~4주 전에 최소 3곳에서 '가심사'(미리 한도 보기)를 받으세요. 사건번호를 알려주면 물건 기준으로 봐 줘요.",
  "가심사 결과는 약속이 아니에요. 낙찰 후 본심사에서 줄 수 있으니 여유 자금을 두세요.",
  "입찰 후 잔금 전까지 신용대출·카드론을 새로 받지 마세요. DSR이 올라가 한도가 줄어요.",
  "대출모집인(상담사)에게 수수료나 사례금을 줄 필요가 없어요. 요구하면 불법이니 거절하세요.",
  "법원 앞에서 받은 명함도 등록번호를 대출모집인 조회 사이트에서 확인하세요.",
];
