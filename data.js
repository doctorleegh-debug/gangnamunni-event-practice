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
    { kr: "이마주름보톡스", en: "Forehead Botox", jp: "額のしわボトックス", tw: "額頭除皺肉毒", cn: "抬头纹肉毒", th: "โบท็อกซ์หน้าผาก" },
    { kr: "눈가주름보톡스", en: "Crow's Feet Botox", jp: "目尻ボトックス", tw: "眼周除皺肉毒", cn: "鱼尾纹肉毒", th: "โบท็อกซ์หางตา" },
    { kr: "미간보톡스", en: "Glabella Botox", jp: "眉間ボトックス", tw: "眉間除皺肉毒", cn: "眉间纹肉毒", th: "โบท็อกซ์หว่างคิ้ว" },
    { kr: "콧등보톡스", en: "Nose Botox", jp: "鼻背部ボトックス", tw: "鼻背除皺肉毒", cn: "鼻背纹肉毒", th: "โบท็อกซ์สันจมูก" },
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

  // 실전 반려 972건 전수 분석 기반 금지어 목록 (6개국/공통)
  forbiddenMedicalTerms: [
    { re: /솔루션|solutions?|ソリューション/i, label: "보장성 표현 '솔루션/Solutions/ソリューション' (#663020/#656109/#663028)", fix: "개선책, 프로그램, プラン, Care 등으로 대체" },
    { re: /무통|無痛|无痛/i, label: "통증 없음 단정 표현 '무통/無痛/无痛' (#663007/#663059/#662864)", fix: "저통증, 통증 완화, 痛み軽減 또는 삭제" },
    { re: /\b(fully|completely)\b/i, label: "극대화 표현 'Fully/Completely' (#639119/#643928)", fix: "해당 극대화 부사 삭제" },
    { re: /특별한|특별\s|특수|特殊/i, label: "최상급·극대화 표현 '특별/특수/特殊' (#640687)", fix: "맞춤, 개인별, 客製化 등으로 대체" },
    { re: /flash\s*sale|타임\s*세일|선착순|인상\s*전\s*마지막/i, label: "환자유인·타임세일 표현 'Flash Sale/타임세일/선착순' (#663842/#394448)", fix: "Special Price 또는 기간 명시로 변경" },
    { re: /\bexperts?\b/i, label: "전문의 오인 표현 'Expert' (#639042)", fix: "삭제하거나 법정 전문과목 병기/전담의 표기" },
    { re: /ครบวงจร|ที่สุดแห่ง/i, label: "태국어 보장성·최상급 표현 'ครบวงจร/ที่สุดแห่ง' (#633972/#517018)", fix: "ช่วยดูแล(관리 도움) 등 중립 표현으로 수정" },
    { re: /RF\s*ทั่วไป/i, label: "태국어 일반 RF 포괄 비교 표현 (#633905)", fix: "비교 대상 삭제 후 해당 시술 특징만 서술" },
    { re: /贈(?!送條件)/, label: "대만어 유인성 '贈(증정)' 표현 (#663571)", fix: "'含(포함)' 표현으로 변경" },
    { re: /サービス|提供|特典/, label: "일본어 환자유인 워딩 'サービス/提供/特典' (#501977/#640044)", fix: "삭제 또는 'のために' / 'ご案内'로 완화", severity: "warn" },
    { re: /ワックス脱毛|レーザー施術後/, label: "일본어 타 시술 간접 비교 표현 (#654186/#640104)", fix: "타 시술 언급 삭제 후 본 시술 특징만 서술" },
    { re: /官方認證\s*Key\s*Doctor|공식\s*인증\s*키닥터/i, label: "의료인 선정에 '인증' 결합 금지 (#512519)", fix: "'認證/인증' 문구 삭제" },
    { re: /완전한|완벽|완치|부작용\s*없|통증\s*없|100%|로스\s*ZERO|보장|최고의|최첨단|유일한|끝판왕|책임진료|안전한\s*시술/i, label: "의료법 금지 최상급·효과보장 표현 (#394448/#431522)", fix: "개선, 안정적인, 도움이 될 수 있음 등 완화 표현 사용" },
    { re: /chanel\s*injection|샤넬\s*주사|香奈兒針/i, label: "명품 브랜드 결합 시술명 금지 (#662766/#660068)", fix: "실제 제품명(NCTF, 135 스킨부스터 등)으로 수정" },
    { re: /術後藥膏|시술\s*후\s*연고|처방\s*연고/i, label: "의약품(연고) 옵션 등록 불가 (#663132)", fix: "옵션명에서 의약품 항목 삭제" },
    { re: /healowave/i, label: "제품명 철자 오타 'HEALOWAVE'", fix: "'HILO WAVE' / 'HILOWAVE'로 수정" },
    { re: /13X\s*Chain\s*Cooling/i, label: "장비명 오탈자 '13X Chain Cooling'", fix: "'3X Chain Cooling'으로 교정 (™ 제외)" },
    { re: /beayty/i, label: "병원명 영문 오타 'BEAYTY' (#663007/#662783)", fix: "'BEAUTY'로 교정" },
    { re: /pm\s*2[0-3]:\d{2}|pm\s*1[3-9]:\d{2}/i, label: "진료시간 12시간/24시간 혼용 오기(예: PM 20:00) (#663007)", fix: "'PM 8:00' 또는 '10:00 - 20:00'으로 통일" },
    { re: /\b\d+\s*KJ\b/, label: "에너지 단위 대소문자 'KJ' (#660172)", fix: "표준 표기 'kJ'로 통일", severity: "warn" }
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
  },

  // #01 2주년 B 디자인 실전 워밍업 등록 프리셋 (무반려 정제 완료본)
  event01_2nd_b: {
    targetCountry: "ko",
    linkedEvent: "",
    treatments: ["이마주름보톡스", "눈가주름보톡스", "미간보톡스", "콧등보톡스"],
    title: "홍대, 해피블라썸데이_2주년 기념 할인 이벤트 1대1 CUSTOM BTX 뷰티블라썸 동안 주름보톡스 특가",
    startDate: "2027-01-01",
    endDateType: "set",
    endDate: "2027-02-28",
    gender: "all",
    freeTags: ["합정", "홍대", "마포", "신촌", "공덕"],
    vat: "included",
    anesthesia: "included",
    aftercare: "none",
    options: [
      {
        name: "저통증 쿨링마취 케어 (국산) 주름보톡스 1부위 (이마,미간,눈가,눈썹산,눈밑,콧등,콧잔등,자갈턱 1택)",
        originalPrice: "32900",
        salePrice: "29700",
        firstVisit: false,
        procedures: [{ treatment: "이마주름보톡스", brand: "국산 보톡스", volume: "1부위", count: "1회" }]
      },
      {
        name: "저통증 쿨링마취 케어 (국산) 주름보톡스 3부위 (이마,미간,눈가,눈썹산,눈밑,콧등,콧잔등,자갈턱 3택)",
        originalPrice: "74900",
        salePrice: "67500",
        firstVisit: false,
        procedures: [{ treatment: "이마주름보톡스", brand: "국산 보톡스", volume: "3부위", count: "1회" }]
      },
      {
        name: "저통증 쿨링마취 케어 (코어톡스) 내성 적은 주름 보톡스 1부위 (이마,미간,눈가,눈썹산,눈밑,콧등,콧잔등,자갈턱 1택)",
        originalPrice: "42900",
        salePrice: "38700",
        firstVisit: false,
        procedures: [{ treatment: "이마주름보톡스", brand: "코어톡스", volume: "1부위", count: "1회" }]
      },
      {
        name: "저통증 쿨링마취 케어 (코어톡스) 내성 적은 주름 보톡스 3부위 (이마,미간,눈가,눈썹산,눈밑,콧등,콧잔등,자갈턱 3택)",
        originalPrice: "96800",
        salePrice: "87200",
        firstVisit: false,
        procedures: [{ treatment: "이마주름보톡스", brand: "코어톡스", volume: "3부위", count: "1회" }]
      }
    ],
    desc: "1대1 CUSTOM BTX\n가격 부담은 낮추고, 시술의 디테일은 높이고\n원장님의 꼼꼼한 시술 전 진료부터\n개인별 근육 움직임과 얼굴 균형을 고려한 1대1 맞춤 보톡스\n나노니들 + 아이스쿨러 냉각마취 케어로\n통증 부담까지 세심하게\n\nAFTER CARE - 시술 이후의 시간까지 편안하게\n고객님이 병원을 나서는 순간에도 안심하실 수 있도록\n귀가 후 회복 가이드부터 경과 중 생기는 작은 궁금증까지,\n고객님의 안정적인 일상 복귀를 위해 뷰티블라썸이 세심하게 안내해 드립니다.",
    recommends: [
      "표정 주름이 신경 쓰이시는 분",
      "특정 부위의 주름을 개선하고 싶으신 분",
      "깊은 주름을 미리 예방하고 싶으신 분",
      "자연스럽게 어려 보이는 인상을 원하시는 분",
      "짧은 시술로 간편하게 관리하고 싶으신 분"
    ],
    totalMinutes: "15",
    processes: ["1대1 원장님 맞춤 진료", "아이스쿨러 냉각마취", "나노니들 주름보톡스 시술", "귀가 후 회복 가이드 안내"],
    downtimeDays: "0",
    sideEffects: "시술 후 발생할 수 있는 붓기, 멍, 붉어짐, 열감 등 효과 및 부작용은 개인에 따라 차이가 있을 수 있으므로 주의해 주세요.",
    assetUrls: {
      thumbnail: { url: "./assets/event01-2nd-b/event01_2ND_thumb_1080x1080.png", name: "event01_2ND_thumb_1080x1080.png" },
      card: { url: "./assets/event01-2nd-b/event01_2ND_card_1080x470.png", name: "event01_2ND_card_1080x470.png" },
      details: [
        { url: "./assets/event01-2nd-b/event01_2ND_part1of3_1080x5230.png", name: "event01_2ND_part1of3_1080x5230.png" },
        { url: "./assets/event01-2nd-b/event01_2ND_part2of3_1080x5840.png", name: "event01_2ND_part2of3_1080x5840.png" },
        { url: "./assets/event01-2nd-b/event01_2ND_part3of3_1080x4040.png", name: "event01_2ND_part3of3_1080x4040.png" }
      ]
    }
  },

  // #663842 (이벤트 #152243 · 영어 ONDA Lifting) 반려 수정 모의테스트 프리셋
  mock_663842: {
    targetCountry: "en",
    linkedEvent: "",
    treatments: ["온다리프팅"],
    title: "Beauty Blossom ONDA Lifting Special Price - at Hongdae",
    startDate: "2026-04-16",
    endDateType: "none",
    endDate: "",
    gender: "all",
    freeTags: ["hongdae", "hapjeong", "Sinchon", "mapo", "gongdeok"],
    vat: "included",
    anesthesia: "none",
    aftercare: "none",
    options: [
      {
        name: "(Special) Face ONDA 60kJ - Double Chin & Lower Cheek Contouring (60kJ)",
        originalPrice: "1035300",
        salePrice: "528000",
        firstVisit: false,
        procedures: [{ treatment: "온다리프팅", brand: "ONDA", volume: "60kJ", count: "1회" }]
      },
      {
        name: "(Special) Face ONDA 80kJ - Facial Fat & Skin Firming Care (80kJ)",
        originalPrice: "1358800",
        salePrice: "693000",
        firstVisit: false,
        procedures: [{ treatment: "온다리프팅", brand: "ONDA", volume: "80kJ", count: "1회" }]
      },
      {
        name: "(Special) Premium Face ONDA 100kJ - Jawline & Skin Tightening (100kJ)",
        originalPrice: "1660800",
        salePrice: "847000",
        firstVisit: false,
        procedures: [{ treatment: "온다리프팅", brand: "ONDA", volume: "100kJ", count: "1회" }]
      },
      {
        name: "Body ONDA 100kJ - Targeted Body Contouring for Stubborn Fat (100kJ)",
        originalPrice: "1358800",
        salePrice: "693000",
        firstVisit: false,
        procedures: [{ treatment: "온다리프팅", brand: "ONDA", volume: "100kJ", count: "1회" }]
      },
      {
        name: "Custom Body ONDA 200kJ - 3D Skin Analysis + Fat & Firming Care (200kJ)",
        originalPrice: "2523500",
        salePrice: "1287000",
        firstVisit: false,
        procedures: [{ treatment: "온다리프팅", brand: "ONDA", volume: "200kJ", count: "1회" }]
      },
      {
        name: "Premium Body ONDA 300kJ - 3D Skin Analysis + Body Contouring & Firming (300kJ)",
        originalPrice: "3429400",
        salePrice: "1749000",
        firstVisit: false,
        procedures: [{ treatment: "온다리프팅", brand: "ONDA", volume: "300kJ", count: "1회" }]
      }
    ],
    desc: "ONDA CUSTOM LIFTING\n\nPersonalized Lifting for a Slimmer-Looking, Firmer Facial Contour\n\nFrom localized facial fat to loss of skin firmness, ONDA Lifting offers a personalized approach to facial contouring and skin tightening.\n\nStart with a one-on-one consultation that considers your facial structure, fat distribution, and skin elasticity.\n\nCOOLWAVES - Microwave Technology\n\nUses 2.45GHz microwave energy to deliver controlled heat to targeted tissue layers, helping address localized fat and skin laxity.\n\nDesigned to support facial contouring and improve the appearance of skin firmness.\n\nDEEP HANDPIECE - Targeted Fat Care\n\nTargets deeper tissue layers in areas such as the double chin and lower cheeks.\n\nDesigned to help address localized fat deposits and improve the appearance of uneven or less-defined facial contours.\n\nSHALLOW HANDPIECE - Skin Firming & Tightening\n\nDelivers controlled thermal energy to support collagen remodeling and help improve the appearance of skin laxity.\n\nFocuses on skin firmness and tightening for smoother-looking facial contours.\n\nCOOLING SYSTEM - Enhanced Treatment Comfort\n\nThe integrated contact cooling system helps protect the skin surface during treatment.\n\nDesigned to help manage heat sensation and improve patient comfort throughout the procedure.\n\nACCURATE ENERGY DELIVERY - Personalized kJ Distribution\n\nWe provide the specified amount of energy (kJ) according to your selected treatment option.",
    recommends: [
      "Those concerned about skin laxity and sagging",
      "Those seeking simultaneous fat reduction and skin tightening",
      "Those wanting a natural-looking lifting and contouring effect",
      "Those looking for minimal downtime and a quick return to daily activities"
    ],
    totalMinutes: "",
    processes: ["", "", ""],
    downtimeDays: "",
    sideEffects: "Treatment results and possible side effects may vary from person to person. Please take note.",
    assetUrls: {
      thumbnail: { url: "./assets/mock-663842/thumb_after.png", name: "663842_thumb_fixed_1080x1080.png" },
      card: { url: "./assets/mock-663842/card_after.png", name: "663842_card_fixed_1080x470.png" },
      details: [
        { url: "./assets/mock-663842/detail_1.png", name: "663842_detail_01_1080x5000.png" },
        { url: "./assets/mock-663842/detail_2_after.png", name: "663842_detail_02_fixed_1080x5000.png" },
        { url: "./assets/mock-663842/detail_3.png", name: "663842_detail_03_1080x5000.png" }
      ]
    },
    baReport: {
      requestId: "663842",
      eventId: "152243",
      countryLabel: "그 외 국가 (영어)",
      eventName: "Beauty Blossom ONDA Lifting",
      summary: "반려 요청 #663842의 실제 검수 반려 사유 8건(이미지 4건 + 텍스트 4건)을 원본 디자인 일관성을 유지한 채 교정하고, 아래 파트너센터 동일 등록 UI에 즉시 업로드 가능한 상태로 반영한 모의테스트 결과입니다.",
      imageDiffs: [
        {
          id: "img-thumb",
          slot: "대표 이미지 (1080 × 1080px)",
          badge: "AI 반려 · 의료법 제27조/56조",
          reason: "종료일 없는 이벤트에 'Flash Sale' 표기 (한정 기준 없는 마감 강조)",
          change: "'Flash Sale' → 'Special Price' (나노바나나 생성 후 해당 영역만 원본 무손실 패치 합성)",
          beforeUrl: "./assets/mock-663842/thumb_before.png",
          afterUrl: "./assets/mock-663842/thumb_after.png",
          fullAfterUrl: "./assets/mock-663842/thumb_after.png",
          aspect: "1 / 1"
        },
        {
          id: "img-card",
          slot: "카드 이미지 (1080 × 470px)",
          badge: "AI 반려 · 타임세일 형식 표기",
          reason: "카드이미지 내 'Flash Sale' 타임세일 표현 사용",
          change: "'Flash Sale' → 'Special Price' (나노바나나 타이포 추출 + 1080×470 원본 수평 그라데이션 무손실 합성)",
          beforeUrl: "./assets/mock-663842/card_before.png",
          afterUrl: "./assets/mock-663842/card_after.png",
          fullAfterUrl: "./assets/mock-663842/card_after.png",
          aspect: "1080 / 470"
        },
        {
          id: "img-detail2-after",
          slot: "상세 이미지 2번 · 전후 경과 기간 (확대)",
          badge: "수동 반려 · After 기간 누락",
          reason: "상세이미지 2번 조직 비교 하단 'After' 뒤에 경과 기간 미표기",
          change: "'After' → 'After (4 Weeks)' (SVG 벡터 합성 · 배경/조직 사진 100% 보존)",
          note: "[가정] 모의테스트용 '4 Weeks' 적용. 실제 파트너센터 업로드 전 임상 원자료 기준 경과 기간 확인 필요",
          beforeUrl: "./assets/mock-663842/crop_detail2_after_before.png",
          afterUrl: "./assets/mock-663842/crop_detail2_after_after.png",
          fullAfterUrl: "./assets/mock-663842/detail_2_after.png",
          aspect: "auto"
        },
        {
          id: "img-detail2-dup",
          slot: "상세 이미지 2번 · 추천 대상 중복 해소 (확대)",
          badge: "AI 반려 · 문구 중복",
          reason: "추천 대상 1·2번 항목 'Those Seeking Simultaneous Fat Reduction & Skin Firmness' 연속 중복",
          change: "2번 항목 → 'Those Wanting Non-Surgical Contouring / with Minimal Downtime' (SVG 벡터 합성)",
          beforeUrl: "./assets/mock-663842/crop_detail2_dup_before.png",
          afterUrl: "./assets/mock-663842/crop_detail2_dup_after.png",
          fullAfterUrl: "./assets/mock-663842/detail_2_after.png",
          aspect: "auto"
        }
      ],
      textDiffs: [
        {
          area: "이벤트 제목",
          badge: "AI 반려 2건",
          reason: "'Flash Sale' 마감 강조 표현 + 허용 외 긴 대시('—') 사용",
          beforeHtml: 'Beauty Blossom ONDA Lifting <mark class="ba-del">Flash Sale</mark> <mark class="ba-del">—</mark> at Hongdae',
          afterHtml: 'Beauty Blossom ONDA Lifting <mark class="ba-add">Special Price</mark> <mark class="ba-add">-</mark> at Hongdae'
        },
        {
          area: "옵션명 1 ~ 3 (Face ONDA)",
          badge: "AI 반려 + 예방 교정",
          reason: "허용 외 기호 en-dash('–') 및 대괄호('[ ]') 제거, 보장 오인 소지('Guaranteed') 완화",
          beforeHtml:
            '<div>1) <mark class="ba-del">[SPECIAL]</mark> Face ONDA 60kJ <mark class="ba-del">–</mark> Double Chin &amp; Lower Cheek Contouring (60kJ <mark class="ba-del">Guaranteed</mark>)</div>' +
            '<div>2) <mark class="ba-del">[SPECIAL]</mark> Face ONDA 80kJ <mark class="ba-del">–</mark> Facial Fat &amp; Skin Firming Care (80kJ <mark class="ba-del">Guaranteed</mark>)</div>' +
            '<div>3) <mark class="ba-del">[SPECIAL]</mark> Premium Face ONDA 100kJ <mark class="ba-del">–</mark> Jawline &amp; Skin Tightening (100kJ <mark class="ba-del">Guaranteed</mark>)</div>',
          afterHtml:
            '<div>1) <mark class="ba-add">(Special)</mark> Face ONDA 60kJ <mark class="ba-add">-</mark> Double Chin &amp; Lower Cheek Contouring <mark class="ba-add">(60kJ)</mark></div>' +
            '<div>2) <mark class="ba-add">(Special)</mark> Face ONDA 80kJ <mark class="ba-add">-</mark> Facial Fat &amp; Skin Firming Care <mark class="ba-add">(80kJ)</mark></div>' +
            '<div>3) <mark class="ba-add">(Special)</mark> Premium Face ONDA 100kJ <mark class="ba-add">-</mark> Jawline &amp; Skin Tightening <mark class="ba-add">(100kJ)</mark></div>'
        },
        {
          area: "옵션명 4 ~ 6 (Body ONDA)",
          badge: "AI 반려 + 예방 교정",
          reason: "허용 외 기호 en-dash('–') → 하이픈('-') 변경 및 보장 오인 소지('Guaranteed') 완화",
          beforeHtml:
            '<div>4) Body ONDA 100kJ <mark class="ba-del">–</mark> Targeted Body Contouring for Stubborn Fat (100kJ <mark class="ba-del">Guaranteed</mark>)</div>' +
            '<div>5) Custom Body ONDA 200kJ <mark class="ba-del">–</mark> 3D Skin Analysis + Fat &amp; Firming Care (200kJ <mark class="ba-del">Guaranteed</mark>)</div>' +
            '<div>6) Premium Body ONDA 300kJ <mark class="ba-del">–</mark> 3D Skin Analysis + Body Contouring &amp; Firming (300kJ <mark class="ba-del">Guaranteed</mark>)</div>',
          afterHtml:
            '<div>4) Body ONDA 100kJ <mark class="ba-add">-</mark> Targeted Body Contouring for Stubborn Fat <mark class="ba-add">(100kJ)</mark></div>' +
            '<div>5) Custom Body ONDA 200kJ <mark class="ba-add">-</mark> 3D Skin Analysis + Fat &amp; Firming Care <mark class="ba-add">(200kJ)</mark></div>' +
            '<div>6) Premium Body ONDA 300kJ <mark class="ba-add">-</mark> 3D Skin Analysis + Body Contouring &amp; Firming <mark class="ba-add">(300kJ)</mark></div>'
        },
        {
          area: "시술 설명",
          badge: "AI 반려 1건",
          reason: "허용 외 특수기호 '™', 소제목 파이프('|' 5곳), '1:1'의 콜론(':') 사용",
          beforeHtml:
            '<div>Start with a <mark class="ba-del">1:1</mark> consultation...</div>' +
            '<div>COOLWAVES<mark class="ba-del">™</mark> <mark class="ba-del">|</mark> Microwave Technology</div>' +
            '<div>DEEP HANDPIECE <mark class="ba-del">|</mark> Targeted Fat Care</div>' +
            '<div>SHALLOW HANDPIECE <mark class="ba-del">|</mark> Skin Firming &amp; Tightening</div>' +
            '<div>COOLING SYSTEM <mark class="ba-del">|</mark> Enhanced Treatment Comfort</div>' +
            '<div>ACCURATE ENERGY DELIVERY <mark class="ba-del">|</mark> Personalized kJ Distribution</div>',
          afterHtml:
            '<div>Start with a <mark class="ba-add">one-on-one</mark> consultation...</div>' +
            '<div><mark class="ba-add">COOLWAVES -</mark> Microwave Technology</div>' +
            '<div>DEEP HANDPIECE <mark class="ba-add">-</mark> Targeted Fat Care</div>' +
            '<div>SHALLOW HANDPIECE <mark class="ba-add">-</mark> Skin Firming &amp; Tightening</div>' +
            '<div>COOLING SYSTEM <mark class="ba-add">-</mark> Enhanced Treatment Comfort</div>' +
            '<div>ACCURATE ENERGY DELIVERY <mark class="ba-add">-</mark> Personalized kJ Distribution</div>'
        }
      ]
    }
  }
};
