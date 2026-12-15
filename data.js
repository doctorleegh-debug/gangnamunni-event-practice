// 강남언니 공식 표준 시/수술명 및 국가별 검수 규칙 데이터
window.PRACTICE_DATA = {
  countries: {
    ko: {
      label: "한국 (한국어)",
      deadline: "평일 16:00 (주말·공휴일 제외)",
      alertText: null,
      sideEffectTemplate:
        "시술 후 개인에 따라 일시적인 붓기, 멍, 붉어짐, 열감, 염증 등 부작용이 발생할 수 있으므로 주의해 주세요.",
      firstVisitSample: "첫방문 가격은 1회에 한해서 진행 가능합니다."
    },
    ja: {
      label: "일본 (일본어)",
      deadline: "평일 16:00 (주말·공휴일 제외) · 한국+일본 의료법·약기법 동시 적용",
      alertText: "아래 내용을 모두 일본어로 작성해 주세요.",
      sideEffectTemplate:
        "施術後、個人差により一時的な腫れ、内出血、赤み、熱感、炎症などの副作用が生じる場合があります。",
      firstVisitSample: "初回ご来院価格はお一人様1回限り適用可能です。"
    },
    th: {
      label: "태국 (태국어)",
      deadline: "평일 14:00 마감 (타 국가보다 2시간 빠름 · 성조·음차 통일 필수)",
      alertText: "아래 내용을 모두 태국어로 작성해 주세요.",
      sideEffectTemplate:
        "ผลลัพธ์และอาการข้างเคียงหลังทำหัตถการ เช่น อาการบวม แดง หรือช้ำ อาจแตกต่างกันไปในแต่ละบุคคล",
      firstVisitSample: "ราคาพิเศษสำหรับลูกค้าที่มาใช้บริการครั้งแรก จำกัด 1 ครั้งต่อท่าน"
    },
    "zh-Hans": {
      label: "중국 (중국어(간체))",
      deadline: "평일 16:00 (주말·공휴일 제외) · 간체자 통일",
      alertText: "아래 내용을 모두 중국어(간체)로 작성해 주세요.",
      sideEffectTemplate:
        "术后可能因个人体质出现暂时性肿胀、淤青、泛红或炎症等副作用，具体情况因人而异。",
      firstVisitSample: "首次到院优惠价格每人仅限适用1次。"
    },
    "zh-Hant": {
      label: "대만 (중국어(번체))",
      deadline: "평일 16:00 (주말·공휴일 제외) · 번체자 100% 통일(간체 혼용 금지)",
      alertText: "아래 내용을 모두 중국어(번체)로 작성해 주세요.",
      sideEffectTemplate:
        "療程後可能依個人體質出現暫時性腫脹、瘀青、泛紅或發炎等副作用，實際情況因人而異。",
      firstVisitSample: "首次來院優惠價格每人僅限適用1次。"
    },
    en: {
      label: "그 외 국가 (영어)",
      deadline: "평일 16:00 (주말·공휴일 제외) · Title Case 권장, ASCII 하이픈(-) 사용",
      alertText: "아래 내용을 모두 영어로 작성해 주세요.",
      sideEffectTemplate:
        "Treatment results and possible side effects such as temporary swelling, bruising, or redness may vary from person to person.",
      firstVisitSample: "First-visit promotional pricing applies once per new patient."
    }
  },

  // 공식 강남언니 시/수술명 표준 리스트 기반 (뷰티블라썸 주요 시술 포함)
  treatments: [
    { kr: "슈링크유니버스", en: "Shurink Universe (Ultraformer MPT)", jp: "ウルトラフォーマーMPT(ハイフ)", tw: "宇宙海芙音波", cn: "宇宙海芙超声", th: "Shurink Universe" },
    { kr: "울쎄라피프라임", en: "Ultherapy Prime", jp: "ウルセラピープライム", tw: "美國音波極透+", cn: "美版超声刀Ultherapy Prime", th: "Ultherapy Prime" },
    { kr: "온다리프팅", en: "ONDA Lifting", jp: "オンダリフト", tw: "ONDA昂達超微波", cn: "ONDA微波拉提", th: "ONDA" },
    { kr: "인모드리프팅", en: "InMode", jp: "インモード", tw: "InMode鑽石超塑", cn: "InMode钻石超塑", th: "InMode" },
    { kr: "볼뉴머리프팅", en: "Volnewmer Lifting", jp: "ボルニューマ", tw: "玩美電波Volnewmer", cn: "Volnewmer黄金射频", th: "Volnewmer" },
    { kr: "소프웨이브", en: "Sofwave", jp: "ソフウェーブ", tw: "索夫波Sofwave", cn: "索夫波Sofwave", th: "Sofwave" },
    { kr: "리니어지", en: "LinearZ Lifting", jp: "ウルトラセルZi・リニアZ(ハイフ)", tw: "LinearZ音波", cn: "LinearZ超声", th: "LinearZ" },
    { kr: "올리지오리프팅", en: "Oligio", jp: "オリジオ(Oligio)", tw: "玩美電波Oligio", cn: "Oligio射频", th: "Oligio" },
    { kr: "포텐자", en: "Potenza", jp: "ポテンツァ", tw: "無限電波Potenza", cn: "黄金微针Potenza", th: "Potenza" },
    { kr: "피코슈어", en: "PicoSure Laser", jp: "ピコシュア", tw: "蜂巢皮秒PicoSure", cn: "蜂巢皮秒PicoSure", th: "PicoSure" },
    { kr: "피코토닝", en: "Pico Toning", jp: "ピコトーニング", tw: "皮秒淨膚雷射", cn: "皮秒嫩肤", th: "Pico Toning" },
    { kr: "리쥬란힐러", en: "Rejuran Healer", jp: "リジュランヒーラー", tw: "麗珠蘭黑盒", cn: "丽珠兰黑盒", th: "Rejuran Healer" },
    { kr: "리쥬란아이", en: "Rejuran I (Eye)", jp: "リジュランアイ", tw: "麗珠蘭眼周", cn: "丽珠兰眼周", th: "Rejuran I" },
    { kr: "리쥬란HBPLUS", en: "Rejuran HB PLUS", jp: "リジュランHBPLUS", tw: "麗珠蘭紅盒HB", cn: "丽珠兰红盒HB", th: "Rejuran HB Plus" },
    { kr: "스컬트라", en: "Sculptra", jp: "スカルプトラ", tw: "舒顏萃Sculptra", cn: "舒颜萃", th: "Sculptra" },
    { kr: "사각턱보톡스", en: "Masseter Botox", jp: "エラボトックス", tw: "咀嚼肌肉毒", cn: "瘦脸针肉毒素", th: "โบท็อกซ์กราม" },
    { kr: "스킨보톡스", en: "Micro Botox", jp: "スキンボトックス", tw: "皮膚肉毒", cn: "皮肤肉毒", th: "สกินโบท็อกซ์" },
    { kr: "침샘보톡스", en: "Salivary Gland Botox", jp: "唾液腺ボトックス", tw: "唾液腺肉毒", cn: "唾液腺肉毒", th: "โบท็อกซ์ต่อมน้ำลาย" },
    { kr: "턱끝보톡스", en: "Chin Botox", jp: "顎先ボトックス", tw: "核桃紋肉毒", cn: "下巴肉毒", th: "โบท็อกซ์คาง" },
    { kr: "입술필러", en: "Lip Filler", jp: "唇ヒアルロン酸", tw: "玻尿酸豐唇", cn: "玻尿酸丰唇", th: "ฟิลเลอร์ปาก" },
    { kr: "필러제거주사", en: "Filler Dissolving Injection", jp: "ヒアルロン酸溶解注射", tw: "玻尿酸降解酶注射", cn: "玻尿酸溶解针", th: "ฉีดสลายฟิลเลอร์" },
    { kr: "아포지레이저", en: "Apogee Laser", jp: "Apogeeレーザー", tw: "Apogee亞歷山大除毛", cn: "Apogee激光脱毛", th: "Apogee Plus" },
    { kr: "수염제모", en: "Facial Hair Removal", jp: "脱毛(ヒゲ)", tw: "鬍鬚雷射除毛", cn: "胡须激光脱毛", th: "เลเซอร์ขนหนวด" },
    { kr: "겨드랑이제모", en: "Armpit Hair Removal", jp: "脱毛(ワキ)", tw: "腋下雷射除毛", cn: "腋下激光脱毛", th: "เลเซอร์ขนรักแร้" },
    { kr: "얼굴제모", en: "Facial Hair Removal", jp: "脱毛(顔)", tw: "臉部雷射除毛", cn: "面部激光脱毛", th: "เลเซอร์ขนหน้า" },
    { kr: "인중제모", en: "Upper Lip Hair Removal", jp: "脱毛(人中)", tw: "唇周雷射除毛", cn: "唇毛激光脱毛", th: "เลเซอร์ขนหนวดบน" },
    { kr: "턱제모", en: "Chin Hair Removal", jp: "脱毛(あご)", tw: "下巴雷射除毛", cn: "下巴激光脱毛", th: "เลเซอร์ขนคาง" },
    { kr: "아쿠아필링", en: "Aqua Peel", jp: "アクアピーリング", tw: "海菲秀水飛梭", cn: "小气泡清洁", th: "Aqua Peel" },
    { kr: "블랙필", en: "Black Peel", jp: "ブラックピール(カーボンピール)", tw: "黑醋煥膚", cn: "黑醋焕肤", th: "Black Peel" },
    { kr: "크라이오셀", en: "Cryocell", jp: "クライオセル", tw: "冰導鎮靜管理", cn: "冰导镇静管理", th: "Cryocell" },
    { kr: "윤곽주사", en: "Contour Injection", jp: "輪郭注射", tw: "輪廓消脂針", cn: "轮廓针", th: "ฉีดสลายไขมันกรอบหน้า" }
  ],

  // 실전 반려 100건 기반 금지어 목록 (국가별/공통)
  forbiddenMedicalTerms: [
    { re: /솔루션|solutions?|ソリューション/i, label: "보장성 표현 '솔루션/Solutions/ソリューション'", fix: "개선책, 프로그램, プラン, Care 등으로 대체" },
    { re: /무통|無痛|无痛/i, label: "통증 없음 단정 표현 '무통/無痛/无痛'", fix: "저통증, 통증 완화, 痛み軽減 또는 삭제" },
    { re: /\b(fully|completely)\b/i, label: "극대화 표현 'Fully/Completely'", fix: "해당 극대화 부사 삭제" },
    { re: /특별한|특별\s/i, label: "최상급 표현 '특별/특별한'", fix: "맞춤, 개인별 등으로 대체" },
    { re: /flash\s*sale|타임\s*세일|선착순/i, label: "환자유인·타임세일 표현 'Flash Sale/타임세일/선착순'", fix: "Special Price 또는 기간 명시로 변경" },
    { re: /\bexperts?\b/i, label: "전문의 오인 표현 'Expert'", fix: "삭제하거나 법정 전문과목 병기/전담의 표기" },
    { re: /ครบวงจร/i, label: "태국어 보장성 표현 'ครบวงจร(완비)'", fix: "ช่วยดูแล(관리 도움) 등 중립 표현으로 수정" },
    { re: /贈(?!送條件)/, label: "대만어 유인성 '贈(증정)' 표현", fix: "'含(포함)' 표현으로 변경" },
    { re: /提供/, label: "일본어/중문 '提供(제공)' 유인성 워딩 주의", fix: "일본어 이벤트에서는 'のために' 등으로 완화 권장", severity: "warn" },
    { re: /완벽|완치|부작용\s*없|통증\s*없|100%|최고의|최첨단|유일한|끝판왕|책임진료|안전한\s*시술/i, label: "의료법 금지 최상급·효과보장 표현", fix: "개선, 안정적인, 도움이 될 수 있음 등 완화 표현 사용" },
    { re: /chanel\s*injection|샤넬\s*주사|香奈兒針/i, label: "명품 브랜드 결합 시술명 금지", fix: "실제 제품명(NCTF, 135 스킨부스터 등)으로 수정" },
    { re: /術後藥膏|시술\s*후\s*연고|처방\s*연고/i, label: "의약품(연고) 옵션 등록 불가", fix: "옵션명에서 의약품 항목 삭제" },
    { re: /beayty/i, label: "병원명 영문 오타 'BEAYTY'", fix: "'BEAUTY'로 교정" },
    { re: /pm\s*2[0-3]:\d{2}|pm\s*1[3-9]:\d{2}/i, label: "진료시간 12시간/24시간 혼용 오기(예: PM 20:00)", fix: "'PM 8:00' 또는 '10:00 - 20:00'으로 통일" }
  ],

  sampleEvent: {
    targetCountry: "ko",
    linkedEvent: "",
    treatments: ["볼뉴머리프팅", "슈링크유니버스"],
    title: "홍대, 볼뉴머X슈링크 유니버스 V라인 볼링크 리프팅",
    startDate: "2026-12-15",
    endDateType: "none",
    endDate: "",
    gender: "all",
    freeTags: ["홍대", "합정", "신촌", "마포", "리프팅"],
    vat: "included",
    anesthesia: "included",
    aftercare: "included",
    options: [
      {
        name: "볼뉴머 300샷 + 슈링크 유니버스 300샷 1회 (크림마취 포함)",
        originalPrice: "780000",
        salePrice: "399000",
        firstVisit: false,
        procedures: [
          { treatment: "볼뉴머리프팅", brand: "볼뉴머", volume: "300샷", count: "1회" },
          { treatment: "슈링크유니버스", brand: "슈링크 유니버스", volume: "300샷", count: "1회" }
        ]
      },
      {
        name: "볼뉴머 300샷 1회 (첫방문 한정, 크림마취 포함)",
        originalPrice: "520000",
        salePrice: "269000",
        firstVisit: true,
        procedures: [
          { treatment: "볼뉴머리프팅", brand: "볼뉴머", volume: "300샷", count: "1회" }
        ]
      }
    ],
    desc: "볼뉴머 고주파 리프팅과 슈링크 유니버스 초음파 리프팅을 함께 진행하는 1대1 맞춤 탄력 관리 프로그램입니다.\n\n- 정품 팁과 정량 샷수 사용을 원칙으로 합니다.\n- 크림마취 비용이 옵션 가격에 포함되어 있습니다.\n- 첫방문 가격은 1회에 한해서 진행 가능합니다.",
    recommends: [
      "수술 없이 자연스러운 피부 탄력 개선을 원하시는 분",
      "볼처짐과 이중턱 라인 정리를 함께 고민하시는 분",
      "고주파와 초음파 복합 리프팅 관리를 찾으시는 분"
    ],
    totalMinutes: "60",
    processes: ["1대1 원장님 상담", "클렌징 및 크림마취", "볼뉴머 및 슈링크 유니버스 시술", "진정 마무리 관리"],
    downtimeDays: "0",
    sideEffects: "시술 후 개인에 따라 일시적인 붓기, 멍, 붉어짐, 열감, 염증 등 부작용이 발생할 수 있으므로 주의해 주세요."
  }
};
