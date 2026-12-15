(function () {
  "use strict";

  const DATA = window.PRACTICE_DATA;
  const DRAFT_KEY = "gu_partner_practice_drafts_v1";

  // Application State
  const state = {
    targetCountry: "ko",
    linkedEvent: "",
    treatments: [],
    title: "",
    startDate: "",
    endDateType: "none",
    endDate: "",
    gender: "all",
    freeTags: [],
    vat: "included",
    anesthesia: "included",
    aftercare: "included",
    hasAttemptedSubmit: false,
    reorderMode: false,
    options: [createEmptyOption()],
    images: {
      thumbnail: null, // { name, size, width, height, dataUrl }
      card: null,
      details: [] // Array of { id, name, size, width, height, dataUrl }
    },
    desc: "",
    recommends: ["", "", ""],
    totalMinutes: "",
    processes: ["", "", ""],
    downtimeDays: "",
    sideEffects: ""
  };

  function createEmptyOption() {
    return {
      id: "opt_" + Math.random().toString(36).slice(2, 9),
      name: "",
      originalPrice: "",
      salePrice: "",
      firstVisit: false,
      procedures: [{ treatment: "", brand: "", volume: "", count: "1회" }]
    };
  }

  // DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatNumber(val) {
    const num = Number(String(val || "").replace(/[^\d]/g, ""));
    return num ? num.toLocaleString("ko-KR") : "";
  }

  function parseNumber(val) {
    const s = String(val || "").replace(/[^\d]/g, "");
    return s ? Number(s) : 0;
  }

  function calcDiscountRate(origVal, saleVal) {
    const orig = parseNumber(origVal);
    const sale = parseNumber(saleVal);
    if (!orig || !sale || sale >= orig) return 0;
    return Math.floor(((orig - sale) / orig) * 100);
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + "B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + "KB";
    return (bytes / (1024 * 1024)).toFixed(2) + "MB";
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#pcToast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  // =========================================================
  // 1. REAL-TIME & FULL PRE-FLIGHT VALIDATION ENGINE (12 RULES)
  // =========================================================
  function findForbiddenSymbols(text, allowExtended) {
    if (!text) return [];
    // Forbidden symbols proven by 100 real rejections:
    // Title allows: & - _ , . ® (plus letters/numbers/spaces/CJK/Thai/apostrophe)
    // Option & Desc also allow: + ( )
    const disallowed = new Set();
    const explicitBad = allowExtended
      ? /[?:|/\[\]·—–™*"!！；;~★☆♡♥▶◀→←]/g
      : /[?:|/\[\]·—–™*"!！；;~+()★☆♡♥▶◀→←]/g;
    let m;
    while ((m = explicitBad.exec(text)) !== null) {
      disallowed.add(m[0]);
    }
    return Array.from(disallowed);
  }

  function runInspection() {
    const issues = {
      all: [],
      thumb: [],
      card: [],
      detail: []
    };

    const add = (bucket, severity, area, title, reason, fix) => {
      issues[bucket].push({ severity, area, title, reason, fix });
    };

    const country = state.targetCountry;
    const isForeign = country !== "ko";

    // Required fields
    if (state.treatments.length === 0) {
      add("all", "error", "이벤트 분류 > 시술명 태그", "시술명 태그 미선택", "최소 1개 이상의 시술명 태그를 선택해야 합니다.", "시술명 태그에서 이벤트에 해당하는 시술을 선택해 주세요.");
    }
    if (!state.title.trim()) {
      add("all", "error", "이벤트 정보 > 이벤트 제목", "이벤트 제목 미입력", "이벤트 제목은 필수 입력 항목입니다.", "옵션 1의 메인 시술명이 포함된 제목을 입력해 주세요.");
    } else {
      const badTitleSyms = findForbiddenSymbols(state.title, false);
      if (badTitleSyms.length) {
        add(
          "all",
          "error",
          "이벤트 정보 > 이벤트 제목",
          `제목에 허용되지 않은 특수기호(${badTitleSyms.join(" ")}) 사용`,
          `제목에는 & - _ , . (공식 명칭 ®)만 허용됩니다. 실제 AI 검수에서는 긴 대시(—), 짧은 대시(–), 콜론(:), 가운뎃점(·) 등도 반려됩니다.`,
          "허용 기호(& - _ , .) 또는 공백으로 교체해 주세요."
        );
      }
      if (/\d[\d,]*\s*(원|만원|만\s*원|won|krw|￦|₩)/i.test(state.title)) {
        add("all", "error", "이벤트 정보 > 이벤트 제목", "이벤트 제목에 비용/가격 표기 금지", "이벤트 제목에는 가격 정보를 입력할 수 없습니다.", "제목에서 가격 표기를 삭제해 주세요.");
      }
    }

    if (!state.startDate) {
      add("all", "error", "이벤트 정보 > 이벤트 기간", "시작일 미설정", "이벤트 시작일은 필수 항목입니다.", "시작일을 선택해 주세요.");
    }
    if (state.endDateType === "set" && (!state.endDate || (state.startDate && state.endDate < state.startDate))) {
      add("all", "error", "이벤트 정보 > 이벤트 기간", "종료일 설정 오류", "종료일이 비어 있거나 시작일보다 이전입니다.", "시작일 이후의 종료일을 선택해 주세요.");
    }

    // Options checks
    let anyFirstVisitChecked = false;
    let anyFirstVisitMentioned = false;
    let anyAnesthesiaMentioned = false;
    const allTextBlocks = [
      { area: "이벤트 정보 > 이벤트 제목", text: state.title },
      { area: "이벤트 상세 정보 > 시술 설명", text: state.desc },
      { area: "이벤트 상세 정보 > 부작용 안내", text: state.sideEffects }
    ];

    state.recommends.forEach((r, idx) => {
      if (r.trim()) allTextBlocks.push({ area: `이벤트 상세 정보 > 이런 분께 추천 (${idx + 1})`, text: r });
    });

    if (state.options.length === 0) {
      add("all", "error", "옵션 정보", "옵션 미등록", "최소 1개 이상의 옵션을 등록해야 합니다.", "[옵션 추가] 또는 [옵션 개별 추가]로 옵션을 등록해 주세요.");
    }

    state.options.forEach((opt, idx) => {
      const label = `옵션 정보 > 옵션 ${idx + 1}`;
      if (!opt.name.trim()) {
        add("all", "error", label, `옵션 ${idx + 1} 옵션명 미입력`, "옵션명은 필수 입력 항목입니다.", "시술명·용량·횟수가 명확한 옵션명을 입력해 주세요.");
      } else {
        allTextBlocks.push({ area: label, text: opt.name });
        const badOptSyms = findForbiddenSymbols(opt.name, true);
        if (badOptSyms.length) {
          add(
            "all",
            "error",
            label,
            `옵션 ${idx + 1} 옵션명에 허용되지 않은 기호(${badOptSyms.join(" ")})`,
            "옵션명에는 & - _ , . + ( ) (공식 명칭 ®)만 사용할 수 있습니다. '/', '–', '[ ]', '!' 등은 반려 사유입니다.",
            "허용 기호로 변경하거나 삭제해 주세요."
          );
        }
        // Unclosed parenthesis / 100-char truncation check
        const openP = (opt.name.match(/[(（]/g) || []).length;
        const closeP = (opt.name.match(/[)）]/g) || []).length;
        if (openP !== closeP || opt.name.length >= 98) {
          add(
            "all",
            "error",
            label,
            `옵션 ${idx + 1} 옵션명 잘림 또는 괄호 미완결`,
            `현재 ${opt.name.length}자이며 괄호 짝이 맞지 않거나 100자 제한으로 끝부분이 잘릴 위험이 있습니다.`,
            "옵션명을 95자 이내로 줄이고 닫는 괄호 및 횟수/용량 단위를 완결해 주세요."
          );
        }
        if (/첫방문|初回|首次|ครั้งแรก|first[\s-]*visit/i.test(opt.name)) {
          anyFirstVisitMentioned = true;
          if (!opt.firstVisit) {
            add("all", "error", label, `옵션 ${idx + 1} 첫방문 체크박스 누락`, "옵션명에 첫방문 한정 문구가 있으나 [첫방문] 할인 조건이 체크되어 있지 않습니다.", "옵션 하단 할인 조건에서 [첫방문]을 체크해 주세요.");
          }
        }
      }

      const orig = parseNumber(opt.originalPrice);
      const sale = parseNumber(opt.salePrice);
      if (!orig) {
        add("all", "error", label, `옵션 ${idx + 1} 정상가 미입력`, "정상가는 필수 입력 항목입니다(전 국가 원화 KRW 기준).", "정상가를 원화 기준으로 입력해 주세요.");
      }
      if (sale && orig) {
        if (sale > orig) {
          add("all", "error", label, `옵션 ${idx + 1} 할인가가 정상가보다 높음`, "할인가는 정상가보다 낮아야 합니다.", "정상가와 할인가를 다시 확인해 주세요.");
        } else {
          const dc = calcDiscountRate(orig, sale);
          if (dc >= 50) {
            add("all", "error", label, `옵션 ${idx + 1} 할인율 ${dc}% (50% 이상 불가)`, "의료법 및 강남언니 운영 정책상 50% 이상 과도한 할인은 등록이 제한됩니다(최대 49%).", "할인율이 49% 이하가 되도록 정상가 또는 할인가를 조정해 주세요.");
          }
        }
      }
      if (opt.firstVisit) anyFirstVisitChecked = true;
    });

    // Desc symbol check
    if (state.desc.trim()) {
      const badDescSyms = findForbiddenSymbols(state.desc, true);
      if (badDescSyms.length) {
        add(
          "all",
          "error",
          "이벤트 상세 정보 > 시술 설명",
          `시술 설명에 허용되지 않은 기호(${badDescSyms.join(" ")})`,
          "시술 설명에는 & - _ , . + ( ) ®만 허용됩니다. '1:1'의 콜론(:), '|', '?', '!' 사용 시 AI 검수에서 반복 반려됩니다.",
          "'1:1'은 '1대1'/'1-on-1'으로, '|', '?', '!'는 하이픈/마침표로 변경해 주세요."
        );
      }
    }

    // Side effects required
    if (!state.sideEffects.trim()) {
      add("all", "error", "이벤트 상세 정보 > 부작용 안내", "부작용 안내 미입력 (필수)", "의료법상 발생 가능한 부작용을 명시하지 않은 이벤트는 게재할 수 없습니다.", "선택 국가 언어로 부작용 안내 문구를 입력해 주세요.");
    }

    // Anesthesia consistency check
    const combinedText = allTextBlocks.map((b) => b.text).join("\n");
    if (/마취크림|크림마취|연고마취|냉각마취|冷卻麻醉|麻藥|รวมครีมยาชา|ยาชา|anesthetic|numbing|麻酔/i.test(combinedText)) {
      anyAnesthesiaMentioned = true;
    }
    if (anyAnesthesiaMentioned && state.anesthesia === "none") {
      add(
        "all",
        "error",
        "가격 정보 > 마취비",
        "마취비 설정(없음)과 옵션/설명의 마취 표기 불일치",
        "옵션명 또는 시술 설명에 마취(크림마취·냉각마취 등)가 언급되어 있으나 가격 정보에서 마취비가 [없음]으로 설정되어 있습니다.",
        "옵션가에 마취가 포함된다면 [포함]으로 변경하고, 선택 유료 마취라면 추가 비용(예: 5,000원 추가)을 명시해 주세요."
      );
    }

    // First-visit dual condition check
    if (anyFirstVisitChecked || anyFirstVisitMentioned) {
      const hasConditionInDesc = /첫방문.*(1회|한정|적용)|1회에 한해|初回.*1回|首次.*1次|ครั้งแรก.*1|first[\s-]*visit.*(once|one time|new patient)/i.test(state.desc);
      if (!hasConditionInDesc) {
        add(
          "all",
          "warn",
          "옵션 정보 > 첫방문 조건",
          "첫방문 적용 조건 문구 확인 필요",
          "첫방문 이벤트는 체크박스 설정 외에 대표·카드·상세이미지 또는 시술 설명 중 1곳 이상에 적용 조건(예: 1회 한정)을 명시해야 합니다.",
          `시술 설명에 조건 문구를 추가하거나 이미지에 표기했는지 확인하세요. (예: ${DATA.countries[country].firstVisitSample})`
        );
      }
    }

    // Medical law forbidden terms across all text blocks
    allTextBlocks.forEach((blk) => {
      DATA.forbiddenMedicalTerms.forEach((rule) => {
        if (rule.re.test(blk.text)) {
          add("all", rule.severity || "error", blk.area, rule.label, `"${blk.text.slice(0, 60)}${blk.text.length > 60 ? "..." : ""}"에서 금지/주의 표현이 감지되었습니다.`, rule.fix);
        }
      });
    });

    // Topical cosmetics + invasive treatment ban (NCTF135/엑소힐러 + 포텐자)
    const hasTopical = /nctf\s*135|필로르가\s*135|135\s*부스터|엑소힐러|엑소좀|exosome|exohealer/i.test(combinedText);
    const hasInvasive = /포텐자|potenza|mts|스킨부스터\s*주사|니들/i.test(combinedText) || state.treatments.includes("포텐자");
    if (hasTopical && hasInvasive) {
      add(
        "all",
        "error",
        "이벤트 운영 규칙 > 도포용 화장품",
        "도포용 화장품(NCTF135/엑소힐러 등)과 침습 시술(포텐자) 병행 불가",
        "도포용 화장품은 침습 시술/침습 표현과 함께 운영할 수 없습니다.",
        "포텐자 등 침습 시술과 분리해 단독 운영하고, '본 이벤트는 비침습적 방식으로 시술합니다.' 문구를 기재해 주세요."
      );
    }

    // Equipment generation mixing (Shurink Universe vs standalone Shurink)
    if (state.treatments.includes("슈링크유니버스") || /슈링크\s*유니버스|shurink\s*universe/i.test(combinedText)) {
      if (/(슈링크(?!\s*유니버스))|(shurink(?!\s*universe))/i.test(combinedText)) {
        add(
          "all",
          "error",
          "시술명 표준화 > 장비 세대 혼용",
          "슈링크 유니버스 이벤트 내 1세대 '슈링크' 단독 표기 혼용 불가",
          "1세대(슈링크)와 2세대(슈링크 유니버스) 장비명은 혼용할 수 없습니다.",
          "'슈링크 유니버스' / '프리미엄 슈링크' / 'Shurink Universe'로 통일해 주세요."
        );
      }
    }

    // PicoSure + Genesis mode mismatch
    if ((state.treatments.includes("피코슈어") || /picosure|피코슈어/i.test(combinedText)) && /genesis|제네시스/i.test(combinedText)) {
      add("all", "error", "옵션 정보 > 장비 모드 불일치", "피코슈어 이벤트 내 'Genesis 모드' 기재 불가", "피코슈어 장비에는 제네시스 모드가 탑재되어 있지 않아 반려 사례가 발생했습니다.", "옵션명 및 설명에서 Genesis 표기를 삭제해 주세요.");
    }

    // Country-specific language checks
    if (isForeign) {
      const hangulRe = /[가-힣]/;
      if (hangulRe.test(state.title)) {
        add("all", "error", "이벤트 정보 > 이벤트 제목", "외국어 이벤트 제목에 한글 잔존", `${DATA.countries[country].label} 이벤트는 제목 전체를 현지어로 작성해야 합니다.`, "제목의 한글을 해당 국가 언어로 번역해 주세요.");
      }
      if (hangulRe.test(state.desc)) {
        add("all", "error", "이벤트 상세 정보 > 시술 설명", "외국어 시술 설명에 한글 잔존", "외국어 이벤트 시술 설명에 한글이 남아 있습니다.", "시술 설명 전체를 현지어로 번역해 주세요.");
      }
      if (hangulRe.test(state.sideEffects)) {
        add("all", "error", "이벤트 상세 정보 > 부작용 안내", "외국어 부작용 안내에 한글 잔존", "부작용 안내도 대상 국가 언어로 기재해야 합니다.", "[선택 국가 표준 문구 넣기]를 참고해 현지어로 작성해 주세요.");
      }
      if (country === "zh-Hant" && /細致|紧致|瘦脸|轮廓|玻尿酸溶解针/.test(combinedText)) {
        add("all", "error", "대만 번체 검수 > 간체자 혼용", "대만 번체 이벤트 내 간체자 혼용 감지", "대만향 이벤트는 단 1글자라도 간체(예: 細致 → 細緻)가 섞이면 반려됩니다.", "모든 텍스트를 번체자(繁體字)로 통일해 주세요.");
      }
      if (country === "zh-Hans" && /塑妍萃/.test(combinedText)) {
        add("all", "error", "중국 간체 표준명 > 시술명 혼용", "스컬트라 중국 간체 표준 표기 통일 필요", "강남언니 검수에서 스컬트라 간체 표기는 '舒颜萃' 통일을 요구합니다.", "'塑妍萃'를 '舒颜萃'로 수정해 주세요.");
      }
      if (country === "th" && /ออนดะ/.test(combinedText) && /ออนด้า/.test(combinedText)) {
        add("all", "error", "태국어 표준명 > 시술명 혼용", "ONDA 태국어 음차 혼용(ออนดะ / ออนด้า)", "한 이벤트 안에서 음차가 다르면 반려됩니다.", "'ออนด้า' 또는 'ONDA' 하나로 통일해 주세요.");
      }
    }

    // Image checks
    if (!state.images.thumbnail) {
      add("thumb", "error", "이벤트 이미지 > 대표 이미지", "대표 이미지 미등록 (필수)", "대표 이미지(1080x1080px 권장)는 필수 항목입니다.", "대표 이미지를 업로드해 주세요.");
    } else {
      const t = state.images.thumbnail;
      if (t.size > 5 * 1024 * 1024) {
        add("thumb", "error", "대표 이미지", "파일 용량 5MB 초과", `현재 ${formatBytes(t.size)}입니다.`, "5MB 이하 이미지로 최적화해 주세요.");
      }
      if (Math.abs(t.width - t.height) > 20) {
        add("thumb", "warn", "대표 이미지", `권장 비율(1:1, 1080x1080)과 다름 (${t.width}x${t.height})`, "정사각형이 아니면 목록 썸네일에서 이미지가 잘릴 수 있습니다.", "1080 x 1080px 정사각형 이미지 사용을 권장합니다.");
      }
    }

    if (!state.images.card) {
      add("card", "error", "이벤트 이미지 > 카드 이미지", "카드 이미지 미등록 (필수)", "카드 이미지(1080x470px 권장)는 필수 항목입니다.", "카드 이미지를 업로드해 주세요.");
    } else {
      const c = state.images.card;
      if (c.size > 5 * 1024 * 1024) {
        add("card", "error", "카드 이미지", "파일 용량 5MB 초과", `현재 ${formatBytes(c.size)}입니다.`, "5MB 이하 이미지로 최적화해 주세요.");
      }
      const ratio = c.width / (c.height || 1);
      if (Math.abs(ratio - 1080 / 470) > 0.35) {
        add("card", "warn", "카드 이미지", `권장 규격(1080x470)과 비율 상이 (${c.width}x${c.height})`, "상단 카드 배너에서 문구가 잘릴 수 있습니다.", "1080 x 470px 가로형 배너 사용을 권장합니다.");
      }
    }

    state.images.details.forEach((d, idx) => {
      if (d.size > 5 * 1024 * 1024) {
        add("detail", "error", `상세 이미지 ${idx + 1}`, `상세 이미지 ${idx + 1} 용량 5MB 초과 (${formatBytes(d.size)})`, "한 이미지당 최대 5MB 이내로 업로드해야 합니다.", "이미지를 분할하거나 압축해 주세요.");
      }
      if (d.height > 16000 || d.width > 2000) {
        add("detail", "warn", `상세 이미지 ${idx + 1}`, `상세 이미지 ${idx + 1} 해상도 확인 (${d.width}x${d.height})`, "한 이미지당 최대 1080 x 16000px 규격을 권장합니다.", "폭 1080px, 높이 16000px 이내로 조정해 주세요.");
      }
    });

    if (state.images.details.length === 0 && !state.desc.trim()) {
      add("detail", "warn", "상세 이미지 / 시술 설명", "상세 이미지와 시술 설명 모두 비어 있음", "상세 이미지가 없다면 시술 설명에 옵션 1 시술명·기대 효과·시술 방식을 반드시 작성해야 합니다.", "상세 이미지를 업로드하거나 시술 설명을 작성해 주세요.");
    }

    return issues;
  }

  function refreshLiveValidation() {
    const issues = runInspection();
    const totalErrors =
      issues.all.filter((i) => i.severity === "error").length +
      issues.thumb.filter((i) => i.severity === "error").length +
      issues.card.filter((i) => i.severity === "error").length +
      issues.detail.filter((i) => i.severity === "error").length;

    const badge = $("#liveIssueBadge");
    badge.textContent = String(totalErrors);
    badge.classList.toggle("has-issues", totalErrors > 0);
    badge.classList.toggle("is-ok", totalErrors === 0);

    // Inline field feedback: show active rule violations live, and show "미입력/미선택" only after submit attempt
    const showMissing = state.hasAttemptedSubmit;
    const filterInline = (list) =>
      list.filter((i) => showMissing || !/미입력|미선택/.test(i.title));

    renderInlineFeedback("#fbTitle", filterInline(issues.all.filter((i) => i.area.includes("이벤트 제목"))));
    renderInlineFeedback("#fbDesc", filterInline(issues.all.filter((i) => i.area.includes("시술 설명"))));
    renderInlineFeedback("#fbAnesthesia", filterInline(issues.all.filter((i) => i.area.includes("마취비"))));
    renderInlineFeedback("#fbSideEffects", filterInline(issues.all.filter((i) => i.area.includes("부작용 안내"))));
    renderInlineFeedback("#fbTreatments", filterInline(issues.all.filter((i) => i.area.includes("시술명 태그") || i.area.includes("도포용"))));

    return issues;
  }

  function renderInlineFeedback(selector, list) {
    const el = $(selector);
    if (!el) return;
    if (!list.length) {
      el.innerHTML = "";
      return;
    }
    el.innerHTML = list
      .map((item) => `<div class="${item.severity === "error" ? "pc-fb-err" : "pc-fb-warn"}">• ${escHtml(item.title)}</div>`)
      .join("");
  }

  // =========================================================
  // 2. RENDERERS
  // =========================================================
  function renderCountryState() {
    const cfg = DATA.countries[state.targetCountry];
    $("#countryDeadlineTip").textContent = `당일 검수 마감: ${cfg.deadline}`;
    const krAlerts = $("#krAlerts");
    const foreignAlert = $("#foreignAlert");
    if (state.targetCountry === "ko") {
      krAlerts.hidden = false;
      foreignAlert.hidden = true;
    } else {
      krAlerts.hidden = true;
      foreignAlert.hidden = false;
      $("#foreignAlertText").textContent = cfg.alertText;
    }
  }

  function renderTreatmentChips() {
    const wrap = $("#treatmentTagChips");
    wrap.innerHTML = state.treatments
      .map(
        (t) =>
          `<span class="pc-chip">${escHtml(t)}<button type="button" class="pc-chip-remove" data-remove-treatment="${escHtml(t)}">&times;</button></span>`
      )
      .join("");
    renderOptions();
    refreshLiveValidation();
  }

  function renderTreatmentDropdown(query) {
    const dd = $("#treatmentDropdown");
    const q = (query || "").trim().toLowerCase();
    const list = DATA.treatments.filter(
      (t) =>
        !q ||
        t.kr.toLowerCase().includes(q) ||
        t.en.toLowerCase().includes(q) ||
        t.jp.toLowerCase().includes(q) ||
        t.tw.toLowerCase().includes(q)
    );

    const countryKey =
      state.targetCountry === "ja"
        ? "jp"
        : state.targetCountry === "en"
        ? "en"
        : state.targetCountry === "zh-Hant"
        ? "tw"
        : state.targetCountry === "zh-Hans"
        ? "cn"
        : state.targetCountry === "th"
        ? "th"
        : "en";

    let html = list
      .map((t) => {
        const selected = state.treatments.includes(t.kr);
        return `<div class="pc-dropdown-item ${selected ? "is-selected" : ""}" data-select-treatment="${escHtml(t.kr)}">
          <span>${escHtml(t.kr)}</span>
          <span class="pc-dropdown-sub">${escHtml(t[countryKey] || "")}</span>
        </div>`;
      })
      .join("");

    if (q && !DATA.treatments.some((t) => t.kr.toLowerCase() === q)) {
      html += `<div class="pc-dropdown-item" data-select-treatment="${escHtml(query.trim())}">
        <span>+ "${escHtml(query.trim())}" 직접 추가</span>
        <span class="pc-dropdown-sub">사용자 입력</span>
      </div>`;
    }

    dd.innerHTML = html || `<div class="pc-dropdown-item"><span class="pc-dropdown-sub">검색 결과가 없습니다.</span></div>`;
    dd.hidden = false;
  }

  function renderFreeTags() {
    $("#freeTagChips").innerHTML = state.freeTags
      .map(
        (tag, i) =>
          `<span class="pc-chip">${escHtml(tag)}<button type="button" class="pc-chip-remove" data-remove-freetag="${i}">&times;</button></span>`
      )
      .join("");
  }

  function renderOptions() {
    const container = $("#optionsContainer");
    const reorderBtn = $("#btnReorderOptions");
    reorderBtn.disabled = state.options.length < 2;
    reorderBtn.textContent = state.reorderMode ? "순서 완료" : "순서 변경";

    container.innerHTML = state.options
      .map((opt, idx) => {
        const dc = calcDiscountRate(opt.originalPrice, opt.salePrice);
        const dcOver = dc >= 50;
        const treatOptsHtml =
          `<option value="">시술을 선택해 주세요.</option>` +
          state.treatments
            .map((t) => `<option value="${escHtml(t)}">${escHtml(t)}</option>`)
            .join("");

        const procRowsHtml = opt.procedures
          .map((p, pIdx) => {
            const selectedTreatHtml = treatOptsHtml.replace(
              `value="${escHtml(p.treatment)}"`,
              `value="${escHtml(p.treatment)}" selected`
            );
            return `<div class="pc-proc-row">
              <select class="ant-input" data-opt-proc-field="treatment" data-opt-idx="${idx}" data-proc-idx="${pIdx}">
                ${selectedTreatHtml}
              </select>
              <input type="text" class="ant-input" placeholder="장비/브랜드 (예: 볼뉴머)" value="${escHtml(p.brand)}" data-opt-proc-field="brand" data-opt-idx="${idx}" data-proc-idx="${pIdx}" />
              <input type="text" class="ant-input" placeholder="용량/샷 (예: 300샷)" value="${escHtml(p.volume)}" data-opt-proc-field="volume" data-opt-idx="${idx}" data-proc-idx="${pIdx}" />
              <input type="text" class="ant-input" placeholder="횟수 (예: 1회)" value="${escHtml(p.count)}" data-opt-proc-field="count" data-opt-idx="${idx}" data-proc-idx="${pIdx}" />
              ${
                opt.procedures.length > 1
                  ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-danger-ghost" data-del-proc="${idx}:${pIdx}">삭제</button>`
                  : `<span style="width:48px;"></span>`
              }
            </div>`;
          })
          .join("");

        const reorderControls = state.reorderMode
          ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-move-opt="${idx}:up" ${idx === 0 ? "disabled" : ""}>▲</button>
             <button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-move-opt="${idx}:down" ${idx === state.options.length - 1 ? "disabled" : ""}>▼</button>`
          : "";

        return `<div class="pc-option-card" data-option-card="${idx}">
          <div class="pc-option-head">
            <div class="pc-option-title">옵션 ${idx + 1}</div>
            <div class="pc-option-head-btns">
              ${reorderControls}
              <button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-clone-opt="${idx}">복제</button>
              ${
                state.options.length > 1
                  ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-danger-ghost" data-del-opt="${idx}">삭제</button>`
                  : ""
              }
            </div>
          </div>
          <div class="pc-option-body">
            <div class="pc-option-top-grid">
              <div>
                <label class="ant-form-label required">옵션명</label>
                <div class="ant-input-affix">
                  <input type="text" class="ant-input ${opt.name.length >= 98 ? "is-error" : ""}" maxlength="100"
                    placeholder="예: 사각턱보톡스 리즈톡스 50유닛 (사각턱, 팔자주름 부위 택 1)"
                    value="${escHtml(opt.name)}" data-opt-field="name" data-opt-idx="${idx}" />
                  <span class="ant-input-count">${opt.name.length} / 100</span>
                </div>
              </div>
              <div>
                <label class="ant-form-label required">정상가 <span class="pc-info-icon" data-tooltip="정상가는 할인이 적용되지 않은 시술의 원가를 적어주세요.">i</span></label>
                <div class="ant-input-group">
                  <input type="text" inputmode="numeric" class="ant-input" placeholder="0" value="${formatNumber(opt.originalPrice)}" data-opt-field="originalPrice" data-opt-idx="${idx}" />
                  <span class="ant-input-addon">원</span>
                </div>
              </div>
              <div>
                <label class="ant-form-label">할인가 <span class="pc-info-icon" data-tooltip="할인가가 없는 경우, 정상가로 노출돼요.">i</span></label>
                <div class="ant-input-group">
                  <input type="text" inputmode="numeric" class="ant-input" placeholder="선택 입력" value="${formatNumber(opt.salePrice)}" data-opt-field="salePrice" data-opt-idx="${idx}" />
                  <span class="ant-input-addon">원</span>
                </div>
              </div>
              <div>
                <label class="ant-form-label">할인율</label>
                <div class="pc-discount-val ${dcOver ? "is-over" : ""}">${dc}%${dcOver ? " 불가" : ""}</div>
              </div>
            </div>

            <div class="pc-option-subbox">
              <label class="ant-form-label">시술명</label>
              <div class="pc-proc-rows">${procRowsHtml}</div>
              <p class="ant-form-help" style="margin-bottom:10px;">
                이벤트에 등록한 시술만 선택할 수 있어요. 다른 시술을 선택하고 싶다면 화면 상단에서 추가해 주세요.
              </p>
              <button type="button" class="ant-btn ant-btn-sm ant-btn-outline-primary" data-add-proc="${idx}">시술 추가</button>
            </div>

            <div class="pc-option-subbox">
              <label class="ant-form-label">할인 조건</label>
              <div>
                <label class="ant-check-label">
                  <input type="checkbox" ${opt.firstVisit ? "checked" : ""} data-opt-field="firstVisit" data-opt-idx="${idx}" />
                  <span>첫방문</span>
                </label>
                <p class="ant-form-help">병원에 처음 방문하는 경우 제공되는 가격</p>
              </div>
            </div>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderNumberedList(containerId, items, type, placeholder) {
    const el = $(containerId);
    el.innerHTML = items
      .map(
        (val, i) => `<div class="pc-numbered-row">
        <span class="pc-num-prefix">${i + 1} :</span>
        <div class="ant-input-affix" style="flex:1;">
          <input type="text" class="ant-input" maxlength="100" placeholder="${escHtml(placeholder)}" value="${escHtml(val)}" data-list-type="${type}" data-list-idx="${i}" />
          <span class="ant-input-count">${val.length} / 100</span>
        </div>
        <button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-del-list="${type}:${i}">삭제</button>
      </div>`
      )
      .join("");
  }

  // =========================================================
  // 3. REAL IMAGE UPLOAD & PREVIEW MANAGEMENT
  // =========================================================
  function readImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("이미지 파일만 업로드할 수 있습니다."));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          resolve({
            id: "img_" + Math.random().toString(36).slice(2, 9),
            name: file.name,
            size: file.size,
            width: img.naturalWidth,
            height: img.naturalHeight,
            dataUrl
          });
        };
        img.onerror = () => reject(new Error("이미지를 읽을 수 없습니다."));
        img.src = dataUrl;
      };
      reader.onerror = () => reject(new Error("파일 읽기 오류"));
      reader.readAsDataURL(file);
    });
  }

  function renderSingleImageSlot(key, imgObj, recW, recH) {
    const emptyEl = $(key === "thumbnail" ? "#thumbEmpty" : "#cardEmpty");
    const prevEl = $(key === "thumbnail" ? "#thumbPreview" : "#cardPreview");
    const imgEl = $(key === "thumbnail" ? "#thumbImg" : "#cardImg");
    const metaEl = $(key === "thumbnail" ? "#thumbMeta" : "#cardMeta");

    if (!imgObj) {
      emptyEl.hidden = false;
      prevEl.hidden = true;
      imgEl.removeAttribute("src");
      metaEl.innerHTML = "";
      return;
    }

    emptyEl.hidden = true;
    prevEl.hidden = false;
    imgEl.src = imgObj.dataUrl;

    const overSize = imgObj.size > 5 * 1024 * 1024;
    const ratioDiff = Math.abs(imgObj.width / (imgObj.height || 1) - recW / recH);
    const pillClass = overSize ? "err" : ratioDiff > 0.25 ? "warn" : "ok";
    const pillText = overSize
      ? "5MB 초과 (용량 축소 필요)"
      : ratioDiff > 0.25
      ? `권장 비율(${recW}x${recH})과 차이 있음`
      : `규격 적합 (${recW}x${recH} 권장)`;

    metaEl.innerHTML = `
      <div><strong>${escHtml(imgObj.name)}</strong></div>
      <div>${imgObj.width} × ${imgObj.height}px · ${formatBytes(imgObj.size)}</div>
      <span class="pc-meta-pill ${pillClass}">${pillText}</span>
    `;
  }

  function renderDetailImages() {
    const listEl = $("#detailImagesList");
    if (!state.images.details.length) {
      listEl.innerHTML = "";
      return;
    }
    listEl.innerHTML = state.images.details
      .map((img, idx) => {
        const overSize = img.size > 5 * 1024 * 1024;
        const overHeight = img.height > 16000;
        const pillCls = overSize || overHeight ? "err" : "ok";
        const pillMsg = overSize
          ? "5MB 초과"
          : overHeight
          ? "높이 16000px 초과"
          : "업로드 규격 적합";

        return `<div class="pc-detail-item">
          <img src="${img.dataUrl}" alt="상세 이미지 ${idx + 1}" class="pc-detail-thumb" data-zoom-detail="${idx}" />
          <div class="pc-detail-info">
            <div class="pc-detail-name">상세 ${idx + 1} · ${escHtml(img.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">${img.width} × ${img.height}px · ${formatBytes(img.size)}</div>
            <span class="pc-meta-pill ${pillCls}">${pillMsg}</span>
          </div>
          <div class="pc-detail-actions">
            <button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-move-detail="${idx}:up" ${idx === 0 ? "disabled" : ""}>▲</button>
            <button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-move-detail="${idx}:down" ${idx === state.images.details.length - 1 ? "disabled" : ""}>▼</button>
            <button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-zoom-detail="${idx}">확대</button>
            <button type="button" class="ant-btn ant-btn-sm ant-btn-danger-ghost" data-del-detail="${idx}">삭제</button>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderAllImages() {
    renderSingleImageSlot("thumbnail", state.images.thumbnail, 1080, 1080);
    renderSingleImageSlot("card", state.images.card, 1080, 470);
    renderDetailImages();
    refreshLiveValidation();
  }

  async function handleImageUpload(target, fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    try {
      if (target === "thumbnail") {
        state.images.thumbnail = await readImageFile(files[0]);
        showToast("대표 이미지가 등록되었습니다.");
      } else if (target === "card") {
        state.images.card = await readImageFile(files[0]);
        showToast("카드 이미지가 등록되었습니다.");
      } else if (target === "detail") {
        for (const f of files) {
          const item = await readImageFile(f);
          state.images.details.push(item);
        }
        showToast(`상세 이미지 ${files.length}장이 추가되었습니다.`);
      }
      renderAllImages();
    } catch (err) {
      showToast(err.message || "이미지 업로드 실패");
    }
  }

  function openLightbox(title, src) {
    $("#lightboxTitle").textContent = title;
    $("#lightboxImg").src = src;
    $("#imageLightbox").hidden = false;
  }

  // Generate clean real Canvas PNG images when user clicks "샘플 채우기"
  function makeCanvasImage(width, height, bgColor, lines) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "#d9d9d9";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, width - 36, height - 36);

    ctx.fillStyle = "#1f2937";
    ctx.textAlign = "center";
    lines.forEach((l) => {
      ctx.font = l.font;
      ctx.fillStyle = l.color || "#1f2937";
      ctx.fillText(l.text, width / 2, l.y);
    });

    const dataUrl = canvas.toDataURL("image/png");
    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    return {
      id: "sample_" + Math.random().toString(36).slice(2, 8),
      width,
      height,
      size: approxBytes,
      dataUrl
    };
  }

  // =========================================================
  // 4. INSPECT SIMULATOR & MOBILE APP PREVIEW MODAL
  // =========================================================
  let currentInspectTab = "all";
  let lastInspectResult = null;

  function openInspectModal(initialTab = "all") {
    if (initialTab !== "preview") {
      state.hasAttemptedSubmit = true;
    }
    lastInspectResult = refreshLiveValidation();
    currentInspectTab = initialTab;

    const totalErr =
      lastInspectResult.all.filter((i) => i.severity === "error").length +
      lastInspectResult.thumb.filter((i) => i.severity === "error").length +
      lastInspectResult.card.filter((i) => i.severity === "error").length +
      lastInspectResult.detail.filter((i) => i.severity === "error").length;

    const banner = $("#inspectSummaryBanner");
    if (totalErr === 0) {
      banner.className = "pc-inspect-banner is-pass";
      banner.innerHTML = `<strong>사전 검수 통과 가능 상태입니다.</strong><br />최근 뷰티블라썸 반려 100건 기준 필수 항목·기호·할인율·의료법 금지어·이미지 규격 오류가 발견되지 않았습니다. (실제 파트너센터 업로드 전 이미지 내부 텍스트 오탈자·약도 한글 여부만 최종 육안 확인하세요.)`;
    } else {
      banner.className = "pc-inspect-banner is-reject";
      banner.innerHTML = `<strong>반려 예상 항목 ${totalErr}건이 감지되었습니다.</strong><br />아래 각 탭(종합·대표 이미지·카드 이미지·상세 이미지)의 지적 사항을 수정한 뒤 실제 파트너센터에 업로드하세요.`;
    }

    const setCnt = (id, list) => {
      const el = $(id);
      el.textContent = String(list.length);
      el.classList.toggle("has-err", list.some((i) => i.severity === "error"));
    };
    setCnt("#cntAll", lastInspectResult.all);
    setCnt("#cntThumb", lastInspectResult.thumb);
    setCnt("#cntCard", lastInspectResult.card);
    setCnt("#cntDetail", lastInspectResult.detail);

    renderInspectTabContent();
    $("#inspectModal").hidden = false;
  }

  function renderInspectTabContent() {
    $$("#inspectTabs .pc-inspect-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === currentInspectTab);
    });

    const body = $("#inspectTabBody");
    if (currentInspectTab === "preview") {
      body.innerHTML = buildMobilePreviewHtml();
      return;
    }

    const list = lastInspectResult[currentInspectTab] || [];
    if (!list.length) {
      body.innerHTML = `<div style="padding:28px 16px;text-align:center;color:var(--success);font-weight:600;">이 영역에서 발견된 반려 예상 항목이 없습니다.</div>`;
      return;
    }

    body.innerHTML = list
      .map(
        (v, idx) => `<div class="pc-violation-card ${v.severity === "warn" ? "is-warn" : ""}">
        <div class="pc-v-meta">${idx + 1} · ${v.severity === "error" ? "반려 예상" : "확인 권장"} · ${escHtml(v.area)}</div>
        <div class="pc-v-title">${escHtml(v.title)}</div>
        <div class="pc-v-reason">${escHtml(v.reason)}</div>
        <div class="pc-v-fix">수정 가이드: ${escHtml(v.fix)}</div>
      </div>`
      )
      .join("");
  }

  function buildMobilePreviewHtml() {
    const opt1 = state.options[0];
    const orig = opt1 ? parseNumber(opt1.originalPrice) : 0;
    const sale = opt1 ? parseNumber(opt1.salePrice) : 0;
    const dc = opt1 ? calcDiscountRate(opt1.originalPrice, opt1.salePrice) : 0;
    const displayPrice = sale || orig;

    const cardImgHtml = state.images.card
      ? `<img src="${state.images.card.dataUrl}" class="pc-phone-card-img" alt="카드 이미지" />`
      : `<div class="pc-phone-placeholder">카드 이미지 미등록 (1080 × 470px)</div>`;

    const optsHtml = state.options
      .map((o, i) => {
        const oOrig = parseNumber(o.originalPrice);
        const oSale = parseNumber(o.salePrice);
        const oDc = calcDiscountRate(o.originalPrice, o.salePrice);
        const p = oSale || oOrig;
        return `<div class="pc-phone-opt">
          <div style="font-weight:600;margin-bottom:4px;">${escHtml(o.name || `옵션 ${i + 1} (미입력)`)}</div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${oDc ? `<span style="color:var(--brand-orange);font-weight:700;">${oDc}%</span>` : ""}
            <strong>${p ? p.toLocaleString("ko-KR") + "원" : "가격 미입력"}</strong>
            ${oSale && oOrig ? `<span class="pc-phone-orig">${oOrig.toLocaleString("ko-KR")}원</span>` : ""}
            ${o.firstVisit ? `<span class="pc-phone-badge">첫방문</span>` : ""}
          </div>
        </div>`;
      })
      .join("");

    const detailImgsHtml = state.images.details.length
      ? `<div class="pc-phone-detail-stack">${state.images.details.map((d) => `<img src="${d.dataUrl}" alt="${escHtml(d.name)}" />`).join("")}</div>`
      : `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:12.5px;border-top:1px solid var(--border-light);">업로드된 상세 이미지가 없습니다.</div>`;

    return `<div class="pc-phone-frame">
      ${cardImgHtml}
      <div class="pc-phone-body">
        <div class="pc-phone-badges">
          <span class="pc-phone-badge">${escHtml(DATA.countries[state.targetCountry].label)}</span>
          <span class="pc-phone-badge">VAT ${state.vat === "included" ? "포함" : "비대상"}</span>
          <span class="pc-phone-badge">마취비 ${state.anesthesia === "included" ? "포함" : "없음"}</span>
          <span class="pc-phone-badge">사후관리비 ${state.aftercare === "included" ? "포함" : "없음"}</span>
        </div>
        <h4 class="pc-phone-title">${escHtml(state.title || "이벤트 제목 미입력")}</h4>
        <div class="pc-phone-price-row">
          ${dc ? `<span class="pc-phone-dc">${dc}%</span>` : ""}
          <span class="pc-phone-sale">${displayPrice ? displayPrice.toLocaleString("ko-KR") + "원" : "가격 미입력"}</span>
          ${sale && orig ? `<span class="pc-phone-orig">${orig.toLocaleString("ko-KR")}원</span>` : ""}
        </div>
        ${state.images.thumbnail ? `<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;padding:8px;background:#fafafa;border-radius:6px;"><img src="${state.images.thumbnail.dataUrl}" style="width:48px;height:48px;object-fit:cover;border-radius:4px;" alt="대표 썸네일"/><span style="font-size:12px;color:var(--text-sub);">목록 대표 썸네일 (${state.images.thumbnail.width}×${state.images.thumbnail.height})</span></div>` : ""}
        <div style="margin-bottom:14px;">${optsHtml}</div>
        ${state.desc ? `<div style="font-size:12.5px;white-space:pre-wrap;color:var(--text-sub);margin-bottom:12px;">${escHtml(state.desc)}</div>` : ""}
        ${state.sideEffects ? `<div style="font-size:11.5px;color:var(--text-muted);border-top:1px solid var(--border-light);padding-top:10px;"><strong>부작용 안내</strong><br/>${escHtml(state.sideEffects)}</div>` : ""}
      </div>
      ${detailImgsHtml}
    </div>`;
  }

  // =========================================================
  // 5. DRAFTS (LOCALSTORAGE)
  // =========================================================
  function loadDrafts() {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveDraft() {
    const drafts = loadDrafts();
    const snapshot = {
      id: "draft_" + Date.now(),
      savedAt: new Date().toLocaleString("ko-KR"),
      title: state.title || "(제목 없음)",
      country: state.targetCountry,
      data: {
        ...state,
        // Avoid blowing up localStorage with huge images; keep small ones or omit >800KB dataUrls
        images: {
          thumbnail: state.images.thumbnail && state.images.thumbnail.size < 800000 ? state.images.thumbnail : null,
          card: state.images.card && state.images.card.size < 800000 ? state.images.card : null,
          details: state.images.details.filter((d) => d.size < 800000)
        }
      }
    };
    drafts.unshift(snapshot);
    if (drafts.length > 100) drafts.length = 100;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
      showToast("임시저장 되었습니다.");
    } catch {
      // Fallback: save text/options without images
      snapshot.data.images = { thumbnail: null, card: null, details: [] };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts.slice(0, 20)));
      showToast("임시저장 완료 (용량이 큰 이미지는 현재 세션에만 유지됩니다).");
    }
    updateDraftIndicators();
  }

  function updateDraftIndicators() {
    const drafts = loadDrafts();
    const count = drafts.length;
    $("#draftCount").textContent = String(count);
    $("#draftBannerCount").textContent = String(count);
    $("#btnDraftList").style.display = count > 0 ? "inline-flex" : "none";
    $("#draftBanner").style.display = count > 0 ? "flex" : "none";
  }

  function openDraftModal() {
    const drafts = loadDrafts();
    const body = $("#draftListBody");
    if (!drafts.length) {
      body.innerHTML = `<p class="pc-modal-desc">저장된 임시저장이 없습니다.</p>`;
    } else {
      body.innerHTML = drafts
        .map(
          (d, i) => `<div class="pc-draft-row">
          <div>
            <div style="font-weight:600;">[${escHtml(DATA.countries[d.country]?.label || d.country)}] ${escHtml(d.title)}</div>
            <div style="font-size:12px;color:var(--text-muted);">${escHtml(d.savedAt)}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="ant-btn ant-btn-sm ant-btn-primary" data-apply-draft="${i}">불러오기</button>
            <button type="button" class="ant-btn ant-btn-sm ant-btn-danger-ghost" data-remove-draft="${i}">삭제</button>
          </div>
        </div>`
        )
        .join("");
    }
    $("#draftModal").hidden = false;
  }

  // =========================================================
  // 6. FULL STATE SYNC TO DOM
  // =========================================================
  function syncFormFromState() {
    $("#linkedEventSelect").value = state.linkedEvent;
    const cRadio = $(`input[name="targetCountry"][value="${state.targetCountry}"]`);
    if (cRadio) cRadio.checked = true;
    renderCountryState();

    $("#eventTitle").value = state.title;
    $("#eventTitleCount").textContent = String(state.title.length);
    $("#startDate").value = state.startDate;
    const edRadio = $(`input[name="endDateType"][value="${state.endDateType}"]`);
    if (edRadio) edRadio.checked = true;
    $("#endDate").hidden = state.endDateType !== "set";
    $("#endDate").value = state.endDate;

    const gRadio = $(`input[name="targetGender"][value="${state.gender}"]`);
    if (gRadio) gRadio.checked = true;

    const vRadio = $(`input[name="vatIncluded"][value="${state.vat}"]`);
    if (vRadio) vRadio.checked = true;
    const aRadio = $(`input[name="anesthesiaFee"][value="${state.anesthesia}"]`);
    if (aRadio) aRadio.checked = true;
    const acRadio = $(`input[name="aftercareFee"][value="${state.aftercare}"]`);
    if (acRadio) acRadio.checked = true;

    $("#procedureDesc").value = state.desc;
    $("#descCount").textContent = String(state.desc.length);
    $("#totalMinutes").value = state.totalMinutes;
    $("#downtimeDays").value = state.downtimeDays;
    $("#sideEffects").value = state.sideEffects;
    $("#sideEffectsCount").textContent = String(state.sideEffects.length);

    renderTreatmentChips();
    renderFreeTags();
    renderNumberedList("#recommendList", state.recommends, "recommends", "예: 수술 없이 자연스러운 피부 탄력을 원하시는 분");
    renderNumberedList("#processList", state.processes, "processes", "예: 시술 상담");
    renderAllImages();
    refreshLiveValidation();
  }

  async function loadAssetImage(url, name) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`이미지 로드 실패: ${name}`);
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          id: "asset_" + Math.random().toString(36).slice(2, 8),
          name,
          size: blob.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
          dataUrl: objUrl
        });
      };
      img.onerror = () => reject(new Error(`이미지 디코딩 실패: ${name}`));
      img.src = objUrl;
    });
  }

  let activeBaReport = null;
  let activeBaTab = "all";

  function renderBaBoard() {
    const board = $("#baReviewBoard");
    const toggleBtn = $("#btnToggleBaBoard");
    if (!activeBaReport) {
      board.hidden = true;
      toggleBtn.hidden = true;
      return;
    }

    const r = activeBaReport;
    $("#baMetaText").textContent = `승인요청 #${r.requestId} · 이벤트 #${r.eventId} · ${r.countryLabel} · ${r.eventName}`;
    $("#baBoardSummary").textContent = r.summary;
    $("#baImgCount").textContent = String(r.imageDiffs.length);
    $("#baTxtCount").textContent = String(r.textDiffs.length);

    $("#baImageDiffGrid").innerHTML = r.imageDiffs
      .map(
        (d, idx) => `<article class="pc-ba-img-card">
          <div class="pc-ba-img-card-head">
            <div class="pc-ba-img-slot">${idx + 1}. ${escHtml(d.slot)}</div>
            <span class="pc-ba-reject-tag">${escHtml(d.badge)}</span>
          </div>
          <div class="pc-ba-img-desc">
            <div><strong>반려 사유:</strong> ${escHtml(d.reason)}</div>
            <div><strong>교정 내역:</strong> ${escHtml(d.change)}</div>
          </div>
          <div class="pc-ba-pair">
            <div class="pc-ba-frame is-before">
              <div class="pc-ba-frame-bar"><span>BEFORE · 반려 원본</span><span>확대</span></div>
              <button type="button" class="pc-ba-frame-img-btn" data-ba-zoom-title="${escHtml(d.slot)} (BEFORE · 반려 원본)" data-ba-zoom-src="${escHtml(d.beforeUrl)}">
                <img src="${escHtml(d.beforeUrl)}" alt="${escHtml(d.slot)} Before" />
              </button>
            </div>
            <div class="pc-ba-frame is-after">
              <div class="pc-ba-frame-bar"><span>AFTER · 수정 완료</span><span>확대</span></div>
              <button type="button" class="pc-ba-frame-img-btn" data-ba-zoom-title="${escHtml(d.slot)} (AFTER · 수정 완료)" data-ba-zoom-src="${escHtml(d.afterUrl)}">
                <img src="${escHtml(d.afterUrl)}" alt="${escHtml(d.slot)} After" />
              </button>
            </div>
          </div>
          <div class="pc-ba-img-foot">
            ${d.note ? `<div class="pc-ba-note">${escHtml(d.note)}</div>` : `<span></span>`}
            ${
              d.fullAfterUrl && d.fullAfterUrl !== d.afterUrl
                ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-default" data-ba-zoom-title="${escHtml(d.slot)} · 전체 수정본 (1080×5000)" data-ba-zoom-src="${escHtml(d.fullAfterUrl)}">전체 상세2 이미지 보기</button>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");

    $("#baTextDiffBody").innerHTML = r.textDiffs
      .map(
        (t) => `<tr>
          <td>
            <div class="pc-ba-area-name">${escHtml(t.area)}</div>
            <span class="pc-ba-reject-tag">${escHtml(t.badge)}</span>
            <div class="pc-ba-area-reason">${escHtml(t.reason)}</div>
          </td>
          <td class="pc-ba-cell-before">${t.beforeHtml}</td>
          <td class="pc-ba-cell-after">${t.afterHtml}</td>
        </tr>`
      )
      .join("");

    updateBaFilterView();
    board.hidden = false;
    toggleBtn.hidden = false;
    toggleBtn.textContent = "Before/After 비교 접기";
  }

  function updateBaFilterView() {
    $$("#baFilterTabs .pc-ba-tab").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.baTab === activeBaTab);
    });
    $("#baImagesSection").hidden = activeBaTab === "texts";
    $("#baTextsSection").hidden = activeBaTab === "images";
  }

  async function loadMock663842Preset() {
    const p = JSON.parse(JSON.stringify(DATA.mock_663842));
    const assets = p.assetUrls;
    const report = p.baReport;
    delete p.assetUrls;
    delete p.baReport;

    Object.assign(state, {
      ...p,
      hasAttemptedSubmit: false,
      reorderMode: false,
      options: p.options.map((o) => ({ id: "opt_" + Math.random().toString(36).slice(2, 8), ...o })),
      images: { thumbnail: null, card: null, details: [] }
    });
    activeBaReport = report;
    activeBaTab = "all";
    syncFormFromState();
    renderBaBoard();

    // Expand 시술 설명 accordion so reviewer can inspect sanitized English description right inside the form
    const descItem = document.querySelector('[data-collapse="desc"]');
    if (descItem && !descItem.classList.contains("is-open")) {
      descItem.classList.add("is-open");
      descItem.querySelector(".ant-collapse-header").setAttribute("aria-expanded", "true");
      descItem.querySelector(".ant-collapse-content").hidden = false;
    }

    showToast("#663842 반려 수정본(이미지 5장 + B/A 비교)을 불러오는 중...");
    try {
      const [thumb, card, ...details] = await Promise.all([
        loadAssetImage(assets.thumbnail.url, assets.thumbnail.name),
        loadAssetImage(assets.card.url, assets.card.name),
        ...assets.details.map((d) => loadAssetImage(d.url, d.name))
      ]);
      state.images = { thumbnail: thumb, card, details };
      renderAllImages();
      const issues = refreshLiveValidation();
      const totalErr =
        issues.all.filter((i) => i.severity === "error").length +
        issues.thumb.filter((i) => i.severity === "error").length +
        issues.card.filter((i) => i.severity === "error").length +
        issues.detail.filter((i) => i.severity === "error").length;
      $("#baStatusPill").textContent = totalErr === 0 ? "반려 8건 → 사전검수 0건 통과" : `검수 잔여 이슈 ${totalErr}건`;
      showToast("#663842 반려 수정 모의테스트(Before/After + 수정 이미지 5장) 로드 완료");
    } catch (err) {
      showToast(err.message || "모의테스트 이미지 로드 중 오류가 발생했습니다.");
    }
  }

  async function loadEvent01Preset() {
    activeBaReport = null;
    renderBaBoard();
    const p = JSON.parse(JSON.stringify(DATA.event01_2nd_b));
    const assets = p.assetUrls;
    delete p.assetUrls;
    Object.assign(state, {
      ...p,
      hasAttemptedSubmit: false,
      reorderMode: false,
      options: p.options.map((o) => ({ id: "opt_" + Math.random().toString(36).slice(2, 8), ...o })),
      images: { thumbnail: null, card: null, details: [] }
    });
    syncFormFromState();
    showToast("#01 2주년 B 실제 이미지를 불러오는 중...");
    try {
      const [thumb, card, ...details] = await Promise.all([
        loadAssetImage(assets.thumbnail.url, assets.thumbnail.name),
        loadAssetImage(assets.card.url, assets.card.name),
        ...assets.details.map((d) => loadAssetImage(d.url, d.name))
      ]);
      state.images = { thumbnail: thumb, card, details };
      renderAllImages();
      showToast("#01 2주년 B 등록본(실제 이미지 5장 포함)이 로드되었습니다.");
    } catch (err) {
      showToast(err.message || "프리셋 이미지 로드 중 오류가 발생했습니다.");
    }
  }

  function loadSampleData() {
    activeBaReport = null;
    renderBaBoard();
    const s = JSON.parse(JSON.stringify(DATA.sampleEvent));
    Object.assign(state, {
      ...s,
      reorderMode: false,
      options: s.options.map((o) => ({ id: "opt_" + Math.random().toString(36).slice(2, 8), ...o })),
      images: {
        thumbnail: {
          ...makeCanvasImage(1080, 1080, "#f4f6fb", [
            { text: "BEAUTY BLOSSOM CLINIC", font: "600 34px sans-serif", color: "#4c6ef5", y: 360 },
            { text: "볼뉴머 X 슈링크 유니버스", font: "700 68px sans-serif", color: "#111827", y: 500 },
            { text: "V라인 볼링크 리프팅", font: "700 54px sans-serif", color: "#374151", y: 590 },
            { text: "대표 이미지 샘플 (1080 x 1080px)", font: "500 30px sans-serif", color: "#6b7280", y: 760 }
          ]),
          name: "sample_thumbnail_1080x1080.png"
        },
        card: {
          ...makeCanvasImage(1080, 470, "#eef2ff", [
            { text: "홍대 볼뉴머 X 슈링크 유니버스 600샷", font: "700 52px sans-serif", color: "#111827", y: 205 },
            { text: "카드 이미지 샘플 (1080 x 470px · VAT·크림마취 포함)", font: "500 28px sans-serif", color: "#4c6ef5", y: 290 }
          ]),
          name: "sample_card_1080x470.png"
        },
        details: [
          {
            ...makeCanvasImage(1080, 1400, "#ffffff", [
              { text: "01. 1대1 맞춤 볼링크 리프팅", font: "700 56px sans-serif", color: "#111827", y: 260 },
              { text: "고주파(볼뉴머) + 초음파(슈링크 유니버스)", font: "600 38px sans-serif", color: "#4c6ef5", y: 360 },
              { text: "정품 팁 · 정량 샷수 · 크림마취 포함", font: "500 34px sans-serif", color: "#374151", y: 520 },
              { text: "첫방문 가격은 1회에 한해서 진행 가능합니다.", font: "500 30px sans-serif", color: "#6b7280", y: 660 },
              { text: "진료시간 10:00 - 20:00 (합정역)", font: "500 30px sans-serif", color: "#6b7280", y: 1180 },
              { text: "상세 이미지 1 샘플 (1080 x 1400px)", font: "500 26px sans-serif", color: "#9ca3af", y: 1270 }
            ]),
            name: "sample_detail_01.png"
          }
        ]
      }
    });
    syncFormFromState();
    showToast("샘플 이벤트와 샘플 이미지 3장이 채워졌습니다.");
  }

  function resetForm() {
    activeBaReport = null;
    renderBaBoard();
    Object.assign(state, {
      targetCountry: "ko",
      linkedEvent: "",
      treatments: [],
      title: "",
      startDate: new Date().toISOString().slice(0, 10),
      endDateType: "none",
      endDate: "",
      gender: "all",
      freeTags: [],
      vat: "included",
      anesthesia: "included",
      aftercare: "included",
      hasAttemptedSubmit: false,
      reorderMode: false,
      options: [createEmptyOption()],
      images: { thumbnail: null, card: null, details: [] },
      desc: "",
      recommends: ["", "", ""],
      totalMinutes: "",
      processes: ["", "", ""],
      downtimeDays: "",
      sideEffects: ""
    });
    syncFormFromState();
    showToast("입력 내용이 초기화되었습니다.");
  }

  // =========================================================
  // 7. OPTION COMBINATION MODAL LOGIC
  // =========================================================
  function openOptionComboModal() {
    const sel = $("#modalTreatmentSelect");
    if (!state.treatments.length) {
      sel.innerHTML = `<option value="">먼저 상단 [시술명 태그]에서 시술을 선택해 주세요.</option>`;
    } else {
      sel.innerHTML =
        `<option value="">시술을 선택해 주세요.</option>` +
        state.treatments.map((t) => `<option value="${escHtml(t)}">${escHtml(t)}</option>`).join("");
    }
    $("#modalBrandInput").value = "";
    $("#modalVolumeInput").value = "";
    updateComboPreview();
    $("#optionAddModal").hidden = false;
  }

  function computeComboOptions() {
    const tr = $("#modalTreatmentSelect").value;
    if (!tr) return [];
    const brands = $("#modalBrandInput")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const vols = $("#modalVolumeInput")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const bList = brands.length ? brands : [""];
    const vList = vols.length ? vols : [""];
    const result = [];
    bList.forEach((b) => {
      vList.forEach((v) => {
        const name = [tr, b, v].filter(Boolean).join(" ");
        result.push({
          id: "opt_" + Math.random().toString(36).slice(2, 8),
          name,
          originalPrice: "",
          salePrice: "",
          firstVisit: false,
          procedures: [{ treatment: tr, brand: b, volume: v, count: "1회" }]
        });
      });
    });
    return result;
  }

  function updateComboPreview() {
    const combos = computeComboOptions();
    const box = $("#modalComboPreview");
    if (!combos.length) {
      box.textContent = "시술명 태그를 먼저 선택한 뒤 속성을 입력하면 생성될 옵션 조합이 여기에 표시돼요.";
      return;
    }
    box.innerHTML = `<strong>생성 예정 옵션 (${combos.length}개):</strong><br/>` + combos.map((c, i) => `${i + 1}. ${escHtml(c.name)}`).join("<br/>");
  }

  // =========================================================
  // 8. EVENT LISTENERS
  // =========================================================
  function bindEvents() {
    // Sidebar toggle
    $("#btnToggleSider").addEventListener("click", () => {
      const shell = $(".pc-shell");
      if (window.innerWidth <= 980) {
        shell.classList.toggle("sider-mobile-open");
      } else {
        shell.classList.toggle("sider-collapsed");
      }
    });

    $("#btnEventMenuToggle").addEventListener("click", (e) => {
      e.currentTarget.closest(".pc-menu-group").classList.toggle("is-open");
    });

    // Header actions
    $("#btnLoadMock663842").addEventListener("click", loadMock663842Preset);
    $("#btnLoadEvent01").addEventListener("click", loadEvent01Preset);
    $("#btnLoadSample").addEventListener("click", loadSampleData);
    $("#btnResetForm").addEventListener("click", resetForm);

    // Before/After board interactions
    $("#btnToggleBaBoard").addEventListener("click", () => {
      const board = $("#baReviewBoard");
      board.hidden = !board.hidden;
      $("#btnToggleBaBoard").textContent = board.hidden ? "Before/After 비교 보기" : "Before/After 비교 접기";
      if (!board.hidden) board.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#btnCloseBaBoard").addEventListener("click", () => {
      $("#baReviewBoard").hidden = true;
      $("#btnToggleBaBoard").textContent = "Before/After 비교 보기";
    });
    $("#btnJumpToForm").addEventListener("click", () => {
      $("#eventForm").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#baFilterTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ba-tab]");
      if (!btn) return;
      activeBaTab = btn.dataset.baTab;
      updateBaFilterView();
    });
    $("#baReviewBoard").addEventListener("click", (e) => {
      const z = e.target.closest("[data-ba-zoom-src]");
      if (!z) return;
      openLightbox(z.dataset.baZoomTitle || "이미지 확대", z.dataset.baZoomSrc);
    });
    $("#btnOpenGuide").addEventListener("click", () => ($("#guideModal").hidden = false));
    $("#btnOptionAttrGuide").addEventListener("click", () => ($("#guideModal").hidden = false));
    $("#btnBookingInfo").addEventListener("click", () =>
      showToast("승인 후 예약 일정 관리에서 병원 운영시간 및 확정 방식을 별도 설정할 수 있어요.")
    );
    $("#linkBookingSchedule").addEventListener("click", (e) => {
      e.preventDefault();
      showToast("연습 모드에서는 예약 일정 관리 화면 이동 대신 현재 폼에서 계속 연습할 수 있어요.");
    });

    // Sidebar quick actions
    $("#btnSidebarInspect").addEventListener("click", () => openInspectModal("all"));
    $("#navApprovalSim").addEventListener("click", (e) => {
      e.preventDefault();
      openInspectModal("all");
    });
    $("#btnSidebarPreview").addEventListener("click", () => openInspectModal("preview"));
    $("#btnOpenImagePreview").addEventListener("click", () => openInspectModal("preview"));

    // Top sticky buttons
    $("#btnSaveDraft").addEventListener("click", saveDraft);
    $("#btnDraftList").addEventListener("click", openDraftModal);
    $("#btnOpenDraftModal").addEventListener("click", openDraftModal);
    $("#btnSubmitApproval").addEventListener("click", () => openInspectModal("all"));

    // Linked event & Country radios
    $("#linkedEventSelect").addEventListener("change", (e) => {
      state.linkedEvent = e.target.value;
    });
    $$('input[name="targetCountry"]').forEach((r) => {
      r.addEventListener("change", (e) => {
        state.targetCountry = e.target.value;
        renderCountryState();
        refreshLiveValidation();
      });
    });

    // Treatment Tag Picker
    const tInput = $("#treatmentSearchInput");
    tInput.addEventListener("focus", () => renderTreatmentDropdown(tInput.value));
    tInput.addEventListener("input", () => renderTreatmentDropdown(tInput.value));
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#treatmentTagPicker")) {
        $("#treatmentDropdown").hidden = true;
      }
    });
    $("#treatmentDropdown").addEventListener("click", (e) => {
      const item = e.target.closest("[data-select-treatment]");
      if (!item) return;
      const val = item.dataset.selectTreatment;
      if (state.treatments.includes(val)) {
        state.treatments = state.treatments.filter((t) => t !== val);
      } else {
        if (state.treatments.length >= 8) {
          showToast("시술명 태그는 최대 8개까지 선택할 수 있어요.");
          return;
        }
        state.treatments.push(val);
      }
      tInput.value = "";
      renderTreatmentChips();
      renderTreatmentDropdown("");
    });
    $("#treatmentTagChips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-treatment]");
      if (!btn) return;
      state.treatments = state.treatments.filter((t) => t !== btn.dataset.removeTreatment);
      renderTreatmentChips();
    });

    // Event Title, Period, Gender, Free Tags
    $("#eventTitle").addEventListener("input", (e) => {
      state.title = e.target.value;
      $("#eventTitleCount").textContent = String(state.title.length);
      refreshLiveValidation();
    });
    $("#startDate").addEventListener("change", (e) => {
      state.startDate = e.target.value;
      refreshLiveValidation();
    });
    $$('input[name="endDateType"]').forEach((r) => {
      r.addEventListener("change", (e) => {
        state.endDateType = e.target.value;
        $("#endDate").hidden = state.endDateType !== "set";
        refreshLiveValidation();
      });
    });
    $("#endDate").addEventListener("change", (e) => {
      state.endDate = e.target.value;
      refreshLiveValidation();
    });
    $$('input[name="targetGender"]').forEach((r) => {
      r.addEventListener("change", (e) => (state.gender = e.target.value));
    });

    $("#freeTagInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const val = e.target.value.trim();
        if (!val) return;
        if (state.freeTags.length >= 5) {
          showToast("자유 태그는 최대 5개까지 등록할 수 있어요.");
          return;
        }
        if (!state.freeTags.includes(val)) {
          state.freeTags.push(val);
          renderFreeTags();
        }
        e.target.value = "";
      }
    });
    $("#freeTagChips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-freetag]");
      if (!btn) return;
      state.freeTags.splice(Number(btn.dataset.removeFreetag), 1);
      renderFreeTags();
    });

    // Price Info Radios
    $$('input[name="vatIncluded"]').forEach((r) =>
      r.addEventListener("change", (e) => {
        state.vat = e.target.value;
        refreshLiveValidation();
      })
    );
    $$('input[name="anesthesiaFee"]').forEach((r) =>
      r.addEventListener("change", (e) => {
        state.anesthesia = e.target.value;
        refreshLiveValidation();
      })
    );
    $$('input[name="aftercareFee"]').forEach((r) =>
      r.addEventListener("change", (e) => {
        state.aftercare = e.target.value;
        refreshLiveValidation();
      })
    );

    // Options events (delegated)
    $("#btnReorderOptions").addEventListener("click", () => {
      state.reorderMode = !state.reorderMode;
      renderOptions();
    });
    $("#btnOpenOptionModalTop").addEventListener("click", openOptionComboModal);
    $("#btnOpenOptionModalBottom").addEventListener("click", openOptionComboModal);
    $("#btnAddSingleOption").addEventListener("click", () => {
      state.options.push(createEmptyOption());
      renderOptions();
      refreshLiveValidation();
    });

    const optContainer = $("#optionsContainer");
    optContainer.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset.optField) {
        const idx = Number(el.dataset.optIdx);
        const field = el.dataset.optField;
        if (field === "originalPrice" || field === "salePrice") {
          const digits = el.value.replace(/[^\d]/g, "");
          state.options[idx][field] = digits;
          el.value = formatNumber(digits);
          const card = el.closest(".pc-option-card");
          const dc = calcDiscountRate(state.options[idx].originalPrice, state.options[idx].salePrice);
          const dcEl = $(".pc-discount-val", card);
          dcEl.textContent = dc + "%" + (dc >= 50 ? " 불가" : "");
          dcEl.classList.toggle("is-over", dc >= 50);
        } else if (field === "name") {
          state.options[idx].name = el.value;
          const cntEl = el.parentElement.querySelector(".ant-input-count");
          if (cntEl) cntEl.textContent = `${el.value.length} / 100`;
          el.classList.toggle("is-error", el.value.length >= 98);
        }
        refreshLiveValidation();
      } else if (el.dataset.optProcField) {
        const oIdx = Number(el.dataset.optIdx);
        const pIdx = Number(el.dataset.procIdx);
        state.options[oIdx].procedures[pIdx][el.dataset.optProcField] = el.value;
        refreshLiveValidation();
      }
    });

    optContainer.addEventListener("change", (e) => {
      const el = e.target;
      if (el.dataset.optField === "firstVisit") {
        state.options[Number(el.dataset.optIdx)].firstVisit = el.checked;
        refreshLiveValidation();
      } else if (el.dataset.optProcField === "treatment") {
        const oIdx = Number(el.dataset.optIdx);
        const pIdx = Number(el.dataset.procIdx);
        state.options[oIdx].procedures[pIdx].treatment = el.value;
        refreshLiveValidation();
      }
    });

    optContainer.addEventListener("click", (e) => {
      const cloneBtn = e.target.closest("[data-clone-opt]");
      if (cloneBtn) {
        const idx = Number(cloneBtn.dataset.cloneOpt);
        const copy = JSON.parse(JSON.stringify(state.options[idx]));
        copy.id = "opt_" + Math.random().toString(36).slice(2, 8);
        state.options.splice(idx + 1, 0, copy);
        renderOptions();
        refreshLiveValidation();
        return;
      }
      const delBtn = e.target.closest("[data-del-opt]");
      if (delBtn) {
        state.options.splice(Number(delBtn.dataset.delOpt), 1);
        renderOptions();
        refreshLiveValidation();
        return;
      }
      const moveBtn = e.target.closest("[data-move-opt]");
      if (moveBtn) {
        const [iStr, dir] = moveBtn.dataset.moveOpt.split(":");
        const i = Number(iStr);
        const target = dir === "up" ? i - 1 : i + 1;
        if (target >= 0 && target < state.options.length) {
          [state.options[i], state.options[target]] = [state.options[target], state.options[i]];
          renderOptions();
        }
        return;
      }
      const addProcBtn = e.target.closest("[data-add-proc]");
      if (addProcBtn) {
        state.options[Number(addProcBtn.dataset.addProc)].procedures.push({
          treatment: "",
          brand: "",
          volume: "",
          count: "1회"
        });
        renderOptions();
        return;
      }
      const delProcBtn = e.target.closest("[data-del-proc]");
      if (delProcBtn) {
        const [oIdx, pIdx] = delProcBtn.dataset.delProc.split(":").map(Number);
        state.options[oIdx].procedures.splice(pIdx, 1);
        renderOptions();
      }
    });

    // Option combo modal
    $("#modalTreatmentSelect").addEventListener("change", updateComboPreview);
    $("#modalBrandInput").addEventListener("input", updateComboPreview);
    $("#modalVolumeInput").addEventListener("input", updateComboPreview);
    $("#btnConfirmAddComboOptions").addEventListener("click", () => {
      const combos = computeComboOptions();
      if (!combos.length) {
        showToast("먼저 시술명을 선택해 주세요.");
        return;
      }
      // Replace single blank option if untouched
      if (state.options.length === 1 && !state.options[0].name && !state.options[0].originalPrice) {
        state.options = combos;
      } else {
        state.options.push(...combos);
      }
      $("#optionAddModal").hidden = true;
      renderOptions();
      refreshLiveValidation();
      showToast(`옵션 ${combos.length}개가 추가되었습니다.`);
    });

    // Image Uploads (Click + Drag & Drop)
    $("#thumbUploadSlot").addEventListener("click", (e) => {
      if (e.target.closest(".pc-ov-btn")) return;
      $("#thumbFileInput").click();
    });
    $("#cardUploadSlot").addEventListener("click", (e) => {
      if (e.target.closest(".pc-ov-btn")) return;
      $("#cardFileInput").click();
    });
    $("#btnAddDetailImages").addEventListener("click", () => $("#detailFileInput").click());

    $("#thumbFileInput").addEventListener("change", (e) => {
      handleImageUpload("thumbnail", e.target.files);
      e.target.value = "";
    });
    $("#cardFileInput").addEventListener("change", (e) => {
      handleImageUpload("card", e.target.files);
      e.target.value = "";
    });
    $("#detailFileInput").addEventListener("change", (e) => {
      handleImageUpload("detail", e.target.files);
      e.target.value = "";
    });

    $("#btnThumbZoom").addEventListener("click", () => {
      if (state.images.thumbnail) openLightbox(`대표 이미지 · ${state.images.thumbnail.name}`, state.images.thumbnail.dataUrl);
    });
    $("#btnThumbReplace").addEventListener("click", () => $("#thumbFileInput").click());
    $("#btnThumbDelete").addEventListener("click", () => {
      state.images.thumbnail = null;
      renderAllImages();
    });

    $("#btnCardZoom").addEventListener("click", () => {
      if (state.images.card) openLightbox(`카드 이미지 · ${state.images.card.name}`, state.images.card.dataUrl);
    });
    $("#btnCardReplace").addEventListener("click", () => $("#cardFileInput").click());
    $("#btnCardDelete").addEventListener("click", () => {
      state.images.card = null;
      renderAllImages();
    });

    // Drag & drop zones
    $$("[data-dropzone]").forEach((zone) => {
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("is-dragover");
      });
      zone.addEventListener("dragleave", () => zone.classList.remove("is-dragover"));
      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("is-dragover");
        handleImageUpload(zone.dataset.dropzone, e.dataTransfer.files);
      });
    });

    // Detail images list actions
    $("#detailImagesList").addEventListener("click", (e) => {
      const zoomEl = e.target.closest("[data-zoom-detail]");
      if (zoomEl) {
        const img = state.images.details[Number(zoomEl.dataset.zoomDetail)];
        if (img) openLightbox(`상세 이미지 · ${img.name}`, img.dataUrl);
        return;
      }
      const delEl = e.target.closest("[data-del-detail]");
      if (delEl) {
        state.images.details.splice(Number(delEl.dataset.delDetail), 1);
        renderAllImages();
        return;
      }
      const moveEl = e.target.closest("[data-move-detail]");
      if (moveEl) {
        const [iStr, dir] = moveEl.dataset.moveDetail.split(":");
        const i = Number(iStr);
        const t = dir === "up" ? i - 1 : i + 1;
        if (t >= 0 && t < state.images.details.length) {
          [state.images.details[i], state.images.details[t]] = [state.images.details[t], state.images.details[i]];
          renderDetailImages();
        }
      }
    });

    // Collapsible Detail Sections
    $$(".ant-collapse-header").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".ant-collapse-item");
        const content = $(".ant-collapse-content", item);
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
        content.hidden = !open;
      });
    });

    $("#procedureDesc").addEventListener("input", (e) => {
      state.desc = e.target.value;
      $("#descCount").textContent = String(state.desc.length);
      refreshLiveValidation();
    });
    $("#totalMinutes").addEventListener("input", (e) => (state.totalMinutes = e.target.value));
    $("#downtimeDays").addEventListener("input", (e) => (state.downtimeDays = e.target.value));
    $("#sideEffects").addEventListener("input", (e) => {
      state.sideEffects = e.target.value;
      $("#sideEffectsCount").textContent = String(state.sideEffects.length);
      refreshLiveValidation();
    });
    $("#btnFillSideEffectTemplate").addEventListener("click", () => {
      state.sideEffects = DATA.countries[state.targetCountry].sideEffectTemplate;
      $("#sideEffects").value = state.sideEffects;
      $("#sideEffectsCount").textContent = String(state.sideEffects.length);
      refreshLiveValidation();
      showToast("선택 국가 표준 부작용 문구가 입력되었습니다.");
    });

    // Numbered lists (recommends & processes)
    $("#btnAddRecommend").addEventListener("click", () => {
      state.recommends.push("");
      renderNumberedList("#recommendList", state.recommends, "recommends", "예: 수술 없이 자연스러운 피부 탄력을 원하시는 분");
    });
    $("#btnAddProcess").addEventListener("click", () => {
      state.processes.push("");
      renderNumberedList("#processList", state.processes, "processes", "예: 시술 상담");
    });

    ["#recommendList", "#processList"].forEach((sel) => {
      $(sel).addEventListener("input", (e) => {
        const el = e.target;
        if (!el.dataset.listType) return;
        const arr = state[el.dataset.listType];
        arr[Number(el.dataset.listIdx)] = el.value;
        const cntEl = el.parentElement.querySelector(".ant-input-count");
        if (cntEl) cntEl.textContent = `${el.value.length} / 100`;
        refreshLiveValidation();
      });
      $(sel).addEventListener("click", (e) => {
        const btn = e.target.closest("[data-del-list]");
        if (!btn) return;
        const [type, idxStr] = btn.dataset.delList.split(":");
        state[type].splice(Number(idxStr), 1);
        if (type === "recommends") {
          renderNumberedList("#recommendList", state.recommends, "recommends", "예: 수술 없이 자연스러운 피부 탄력을 원하시는 분");
        } else {
          renderNumberedList("#processList", state.processes, "processes", "예: 시술 상담");
        }
        refreshLiveValidation();
      });
    });

    // Inspect Modal Tabs & Export JSON
    $("#inspectTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".pc-inspect-tab");
      if (!btn) return;
      currentInspectTab = btn.dataset.tab;
      renderInspectTabContent();
    });
    $("#btnExportJson").addEventListener("click", () => {
      const exportData = {
        ...state,
        images: {
          thumbnail: state.images.thumbnail ? { name: state.images.thumbnail.name, width: state.images.thumbnail.width, height: state.images.thumbnail.height, size: state.images.thumbnail.size } : null,
          card: state.images.card ? { name: state.images.card.name, width: state.images.card.width, height: state.images.card.height, size: state.images.card.size } : null,
          details: state.images.details.map((d) => ({ name: d.name, width: d.width, height: d.height, size: d.size }))
        }
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gangnamunni-event-practice-${state.targetCountry}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("이벤트 입력 JSON이 다운로드되었습니다.");
    });

    // Draft modal actions
    $("#draftListBody").addEventListener("click", (e) => {
      const applyBtn = e.target.closest("[data-apply-draft]");
      if (applyBtn) {
        const drafts = loadDrafts();
        const chosen = drafts[Number(applyBtn.dataset.applyDraft)];
        if (chosen && chosen.data) {
          Object.assign(state, chosen.data);
          syncFormFromState();
          $("#draftModal").hidden = true;
          showToast("임시저장 이벤트를 불러왔습니다.");
        }
        return;
      }
      const delBtn = e.target.closest("[data-remove-draft]");
      if (delBtn) {
        const drafts = loadDrafts();
        drafts.splice(Number(delBtn.dataset.removeDraft), 1);
        localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
        updateDraftIndicators();
        openDraftModal();
      }
    });

    // Generic modal close
    $$("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("#" + btn.dataset.closeModal).hidden = true;
      });
    });
    $$(".ant-modal-mask").forEach((mask) => {
      mask.addEventListener("click", (e) => {
        if (e.target === mask) mask.hidden = true;
      });
    });

    // Lightbox close
    $("#btnCloseLightbox").addEventListener("click", () => ($("#imageLightbox").hidden = true));
    $("#imageLightbox").addEventListener("click", (e) => {
      if (e.target.id === "imageLightbox") $("#imageLightbox").hidden = true;
    });
  }

  // Initialize
  state.startDate = new Date().toISOString().slice(0, 10);
  bindEvents();
  syncFormFromState();
  updateDraftIndicators();

  const urlPreset = new URLSearchParams(window.location.search).get("preset");
  if (urlPreset === "event01-2nd-b") {
    loadEvent01Preset();
  } else if (urlPreset === "mock-663842") {
    loadMock663842Preset();
  }
})();
