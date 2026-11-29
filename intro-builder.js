(function () {
  "use strict";
  const items = [
    ["나를 어떤 이름으로 소개할까요?", [], "별명"],
    [
      "누구에게 나를 소개할까요?",
      ["새 친구", "동아리 친구", "현장실습 담당자", "면접관"],
      "소개할 상대",
    ],
    [
      "나는 무엇을 하는 걸 좋아하나요?",
      ["커피 만들기", "컴퓨터 하기", "만들기", "운동하기", "음악 듣기", "다른 사람 돕기"],
      "좋아하는 활동",
    ],
    [
      "나에게는 어떤 좋은 점이 있나요?",
      ["약속을 지켜요", "꾸준히 노력해요", "꼼꼼하게 해요", "친절하게 대해요"],
      "나의 강점",
    ],
    [
      "학교나 집에서 어떤 일을 해봤나요?",
      ["물건 정리", "원두 포장", "청소", "컴퓨터 작업", "다른 사람 돕기"],
      "해본 일",
    ],
    [
      "그 일을 해본 경험을 골라 볼까요?",
      ["혼자 해봤어요", "다른 사람과 함께 해봤어요", "지금 연습하고 있어요"],
      "경험한 방법",
    ],
    [
      "어떤 일을 했을 때 기분이 좋았나요?",
      [
        "연습한 일을 할 수 있게 됐어요",
        "맡은 일을 끝냈어요",
        "친구나 가족을 도왔어요",
        "새로운 것을 해봤어요",
      ],
      "기분 좋았던 경험",
    ],
    [
      "다른 사람과 함께할 때 나는 어떻게 하나요?",
      ["인사해요", "이야기를 들어요", "차례를 지켜요", "맡은 일을 해요"],
      "함께할 때의 노력",
    ],
    [
      "어떤 일을 해보고 싶나요?",
      [
        "커피 만드는 일 배우기",
        "물건 정리·포장하기",
        "컴퓨터로 작업하기",
        "식물이나 동물 돌보기",
        "사람을 안내하거나 돕기",
        "아직 찾고 있어요",
      ],
      "관심 있는 일",
    ],
    ["나를 소개할 때 더 하고 싶은 말이 있나요?", [], "추가 내용과 작성 요청"],
  ];
  // A photograph is shown only when its visible action matches the answer.
  const photos = {
    "물건 정리": ["organizing", "책을 상자에 정리하는 모습"],
    "다른 사람 돕기": ["event", "행사장 의자를 함께 옮기는 모습"],
    "사람 돕기": ["event", "의자를 옮기는 일을 함께 돕는 모습"],
    "사람을 안내하거나 돕기": [
      "event",
      "함께 의자를 옮겨 돕는 모습 · 도움 활동 예시",
    ],
    "커피 만들기": ["coffee-making", "커피 머신으로 커피를 만드는 모습"],
    "컴퓨터 하기": ["computer", "키보드로 작업하는 모습"],
    만들기: ["craft", "종이를 가위로 자르는 모습"],
    운동하기: ["sports", "농구공으로 운동하는 모습"],
    "음악 듣기": ["music", "헤드폰으로 음악을 듣는 모습"],
    "원두 포장": ["coffee-beans", "포장 봉투에 담긴 원두를 확인하는 모습"],
    청소: ["cleaning", "빗자루와 쓰레받기로 바닥을 청소하는 모습"],
    "컴퓨터 작업": ["computer", "키보드로 작업하는 모습"],
    "커피 만드는 일 배우기": ["coffee-making", "커피 머신으로 커피를 만드는 모습"],
    "물건 정리·포장하기": ["organizing", "책을 상자에 담아 정리하는 모습"],
    "컴퓨터로 작업하기": ["computer", "키보드로 작업하는 모습"],
    "식물이나 동물 돌보기": [
      "plants",
      "식물에 물을 주는 모습 · 식물 돌봄 예시",
    ],
  };
  Object.assign(photos, {
  "새 친구": [
    "friends-real",
    "교실에서 친구와 이야기하는 모습"
  ],
  "동아리 친구": [
    "club-real",
    "함께 종이 만들기 활동을 하는 모습"
  ],
  "현장실습 담당자": [
    "guidance-real",
    "설명을 듣고 작업을 배우는 지도 장면"
  ],
  "면접관": [
    "interview-real",
    "책상을 사이에 두고 면접하는 모습"
  ],
  "약속을 지켜요": [
    "planner",
    "달력에 일정을 적는 모습"
  ],
  "꾸준히 노력해요": [
    "craft",
    "종이를 자르는 활동을 연습하는 모습"
  ],
  "꼼꼼하게 해요": [
    "craft",
    "가위로 종이를 살펴보며 자르는 모습"
  ],
  "친절하게 대해요": [
    "friends-real",
    "서로 바라보며 대화하는 모습"
  ],
  "혼자 해봤어요": [
    "computer",
    "키보드로 작업하는 활동 예시"
  ],
  "다른 사람과 함께 해봤어요": [
    "club-real",
    "여러 사람이 함께 활동하는 모습"
  ],
  "지금 연습하고 있어요": [
    "guidance-real",
    "설명을 들으며 배우는 모습"
  ],
  "연습한 일을 할 수 있게 됐어요": [
    "craft",
    "직접 종이를 잘라 만드는 활동 예시"
  ],
  "맡은 일을 끝냈어요": [
    "organizing",
    "책을 상자에 담는 작업 예시"
  ],
  "친구나 가족을 도왔어요": [
    "event",
    "의자를 함께 옮기는 모습"
  ],
  "새로운 것을 해봤어요": [
    "club-real",
    "함께 만들기 활동에 참여하는 모습"
  ],
  "인사해요": [
    "friends-real",
    "마주 보고 이야기하는 모습"
  ],
  "이야기를 들어요": [
    "guidance-real",
    "다른 사람의 설명을 듣는 모습"
  ],
  "차례를 지켜요": [
    "queue-real",
    "줄을 서서 순서를 기다리는 모습"
  ],
  "맡은 일을 해요": [
    "organizing",
    "상자에 책을 담는 작업 모습"
  ],
  "아직 찾고 있어요": [
    "planner",
    "계획을 적으며 생각하는 장면"
  ]
});
  function photoMarkup(option){
    const info=photos[option];
    if(!info)return '';
    return `<img class="ib-real-photo" src="assets/intro-photos/${info[0]}.jpg" alt="${info[1]}">`;
  }
  const root = document.getElementById("introBuilder");
  let answers = Array(10).fill(""),
    index = 0,
    length = "기본 5~6문장";
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const $ = (id) => document.getElementById(id);
  function start() {
    render();
  }
  function prompt() {
    const facts = items
      .map((x, i) => (answers[i] ? `${x[2]}: ${answers[i]}` : ""))
      .filter(Boolean);
    const audience = answers[1] || "처음 만난 사람";
    return `${audience}에게 말할 자기소개를 써 주세요.\n\n제가 선택하거나 입력한 내용입니다.\n${facts.map((x) => "- " + x).join("\n")}\n\n작성 방법\n${length}으로 써 주세요. 고등학생이 직접 읽고 말하기 쉬운 단어와 짧은 문장을 사용해 주세요. 한 문장에는 한 가지 내용을 담고 한 문장씩 줄을 바꿔 주세요. ${["새 친구", "동아리 친구"].includes(audience) ? "친근하고 편안한" : "정중하면서 너무 딱딱하지 않은"} 말투로 인사와 마무리를 넣어 주세요. 모든 답을 억지로 넣지 말고 중요한 내용이 자연스럽게 이어지게 해 주세요.\n선택하거나 입력한 사실만 사용해 주세요. 도움받은 일을 혼자 해낸 일로 바꾸지 마세요. 노력이나 연습을 이미 잘하는 능력으로 과장하지 마세요. 부족한 점이나 어려움을 추측하지 말고, 없는 경험과 개인정보를 만들지 마세요. 건너뛴 항목은 빼 주세요. 추가 작성 요청은 반영하되 사실을 바꾸지 마세요. 설명 없이 자기소개만 보여 주세요.`;
  }
  function render() {
    const [q, options] = items[index];
    root.innerHTML = `<div class="ib-top"><h2>나를 소개해요</h2><span>${index + 1} / 10</span></div><progress value="${index + 1}" max="10" aria-label="질문 진행"></progress><h3 tabindex="-1" id="ibTitle">${q}</h3><p>${options.some((o) => photos[o]) ? "사진을 보고 나에게 맞는 답을 골라요." : options.length ? "나에게 맞는 답을 골라요." : "나에 대해 쓰고 싶은 말을 적어 보세요."}</p>${index === 5 ? `<p class="ib-context">내가 해본 일: ${esc(answers[4] || "아직 선택하지 않았어요")}</p>` : ""}<div class="ib-options ${options.some((o) => photos[o]) ? "ib-photo-options" : "ib-text-options"}">${options.map((o, i) => `<button type="button" data-option="${i}" aria-pressed="${answers[index] === o}">${photoMarkup(o)}<span>${esc(o)}</span><small>${answers[index] === o ? "✓ 선택했어요" : "눌러서 선택"}</small></button>`).join("")}</div>${options.length ? `<details class="ib-custom" ${answers[index] && !options.includes(answers[index]) ? "open" : ""}><summary>내 말로 직접 쓰기</summary>` : ""}<label class="ib-label" for="ibInput">${index === 0 ? "별명 쓰기 · 이름 없이 건너뛸 수 있어요" : index === 9 ? "더 하고 싶은 말이나 원하는 글의 모습을 적어 주세요" : "내 말로 직접 쓰기"}</label><textarea id="ibInput" rows="${index === 9 ? 4 : 2}" maxlength="${index === 9 ? 500 : 100}" placeholder="${index === 0 ? "예: 고래미" : index === 9 ? "예: 커피 만드는 일을 배우고 싶어요. 짧게 써 주세요." : "직접 쓰거나 위에서 골라요."}">${esc(answers[index])}</textarea>${options.length ? "</details>" : ""}${index === 9 ? '<div class="ib-examples"><button type="button" data-example="제가 좋아하는 것은 ">좋아하는 것</button><button type="button" data-example="제가 해본 일은 ">해본 일</button><button type="button" data-example="앞으로 배우고 싶은 것은 ">배우고 싶은 것</button><button type="button" data-example="제가 읽기 쉽게 짧게 써 주세요.">짧게 써 주세요</button></div>' : ""}<p class="ib-note">사진은 상황과 활동을 보여주는 예시예요. 실제 이름 대신 별명을 쓰고, 전화번호와 자세한 주소는 적지 않아요.</p><div class="ib-nav"><button type="button" id="ibPrev" ${index === 0 ? "disabled" : ""}>이전</button><button type="button" id="ibSkip">건너뛰기</button><button type="button" id="ibNext" class="ib-primary">${index === 9 ? "프롬프트 완성" : "다음"}</button></div>`;
    $("ibInput").oninput = () => {
      answers[index] = $("ibInput").value;
      root
        .querySelectorAll("[data-option]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            items[index][1][Number(b.dataset.option)] === answers[index]
              ? "true"
              : "false",
          ),
        );
    };
    root.querySelectorAll("[data-option]").forEach(
      (b) =>
        (b.onclick = () => {
          const value = options[Number(b.dataset.option)];
          answers[index] = answers[index] === value ? "" : value;
          render();
        }),
    );
    root.querySelectorAll("[data-example]").forEach(
      (b) =>
        (b.onclick = () => {
          answers[index] = (answers[index] + " " + b.dataset.example)
            .trim()
            .slice(0, 500);
          $("ibInput").value = answers[index];
          $("ibInput").focus();
        }),
    );
    $("ibPrev").onclick = () => {
      index = index === 6 && !answers[4] ? 4 : index - 1;
      render();
    };
    $("ibNext").onclick = next;
    $("ibSkip").onclick = () => {
      answers[index] = "";
      next();
    };
    $("ibTitle").focus();
  }
  function next() {
    if (index === 4 && !answers[4]) {
      answers[5] = "";
      index = 6;
      render();
      return;
    }
    if (index < 9) {
      index++;
      render();
    } else result();
  }
  function result() {
    root.innerHTML = `<h2 tabindex="-1" id="ibResultTitle">AI에게 부탁할 문장</h2><p>내용을 확인한 뒤 복사하고 제미나이에 붙여넣어요.</p><details><summary>내가 고른 내용 확인</summary><ul>${items.map((x, i) => (answers[i] ? `<li><strong>${x[2]}</strong>: ${esc(answers[i])}</li>` : "")).join("") || "<li>아직 선택한 내용이 없습니다. 선택 내용 고치기에서 내용을 넣어 주세요.</li>"}</ul></details><label class="ib-label" for="ibLength">소개 길이</label><select id="ibLength"><option>짧은 3문장</option><option>기본 5~6문장</option><option>길게 8~10문장</option></select><label class="ib-label" for="ibPrompt">복사할 프롬프트</label><textarea id="ibPrompt" rows="11" readonly></textarea><div class="ib-result-actions"><button type="button" id="ibCopy" class="ib-primary">프롬프트 복사</button><a href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer" class="ib-primary">제미나이로 이동</a><button type="button" id="ibEdit">선택 내용 고치기</button></div><p id="ibStatus" role="status" aria-live="polite">제미나이에서 붙여넣고 전송하면 자기소개가 만들어집니다.</p>`;
    $("ibLength").value = length;
    $("ibPrompt").value = prompt();
    $("ibLength").onchange = () => {
      length = $("ibLength").value;
      $("ibPrompt").value = prompt();
    };
    $("ibCopy").onclick = async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText($("ibPrompt").value);
        ok = true;
      } catch (_) {
        $("ibPrompt").focus();
        $("ibPrompt").select();
        try {
          ok = document.execCommand("copy");
        } catch (_) {}
      }
      $("ibStatus").textContent = ok
        ? "복사했습니다. 제미나이로 이동해서 붙여넣으세요."
        : "문장을 선택한 뒤 직접 복사해 주세요.";
    };
    $("ibEdit").onclick = () => {
      index = 0;
      render();
    };
    $("ibResultTitle").focus({ preventScroll: true });
  }
  window.introBuilder = { start };
})();
