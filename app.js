(function () {
  "use strict";
  const cfg = window.PROMPT_APP_CONFIG;
  const $ = (id) => document.getElementById(id);
  const screens = [
    "home",
    "introForm",
    "introResult",
    "futureWelcome",
    "picker",
    "futureResult",
    "speakerResult",
    "copyPractice",
    "securityTest",
  ];
  let stepIndex = 0;
  let activeMode = "future";
  let practiceIndex = 0;
  let practiceSelected = false;
  let practiceCopied = false;
  let favoriteChoice = "";
  let strengthChoice = "";
  let securityCorrectCount = 0;
  let securityCompleteAfterFeedback = false;
  let securityDeck = [];
  const answers = {};
  const speakerAnswers = {};
  const practiceItems = cfg.practiceItems || [];
  const securityCards = cfg.securityCards || [];

  function show(id) {
    screens.forEach((name) => $(name).classList.toggle("hidden", name !== id));
    $("homeButton").classList.toggle("hidden", id === "home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function html(value) {
    return String(value).replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[m],
    );
  }

  async function copyText(text, statusId, successMessage) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (error) {
      const temporary = document.createElement("textarea");
      temporary.value = text;
      document.body.appendChild(temporary);
      temporary.select();
      try {
        ok = document.execCommand("copy");
      } catch (copyError) {
        ok = false;
      }
      temporary.remove();
    }
    $(statusId).textContent = ok
      ? successMessage
      : "자동 복사가 어려워요. 문장을 길게 눌러 복사해 주세요.";
  }

  function saveText(text, filename) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 800);
  }

  function renderPractice() {
    const current = practiceItems[practiceIndex];
    $("practiceStepText").textContent =
      `${practiceIndex + 1} / ${practiceItems.length} 단계`;
    $("practiceTarget").textContent = current.text;
    $("practiceGuide").textContent = current.guide;
    $("practiceInput").value = "";
    practiceSelected = false;
    practiceCopied = false;
    $("practiceNextButton").disabled = true;
    $("practiceNextButton").classList.remove("hidden");
    $("practiceRestartButton").classList.add("hidden");
    $("practiceHomeButton").classList.add("hidden");
    $("practiceInputArea").classList.toggle("hidden", current.mode !== "paste");
    $("practiceStatus").textContent =
      current.mode === "select"
        ? "글자를 드래그해요. 맞게 드래그하면 자동으로 알려줘요."
        : current.mode === "copy"
          ? "글자를 드래그한 다음 Ctrl+C를 눌러요."
          : "글자를 드래그하고 Ctrl+C를 누른 다음, 아래 칸에 Ctrl+V로 붙여넣어요.";
    $("practiceStatus").classList.remove("success");
  }

  function selectedPracticeText() {
    return window.getSelection().toString().replace(/\s+/g, " ").trim();
  }

  function checkPracticeSelection() {
    const current = practiceItems[practiceIndex];
    const expected = current.text.trim();
    if (selectedPracticeText() === expected) {
      if (practiceSelected) return;
      practiceSelected = true;
      $("practiceStatus").textContent =
        current.mode === "select"
          ? "잘했어요! 드래그가 되었어요. 다음 단계로 가도 좋아요."
          : "좋아요. 이제 키보드에서 Ctrl+C를 눌러요.";
      $("practiceStatus").classList.add("success");
      if (current.mode === "select") {
        $("practiceNextButton").disabled = false;
      }
    } else if (selectedPracticeText()) {
      practiceSelected = false;
      $("practiceStatus").textContent =
        "아직 글자 전체가 지정되지 않았어요. 글자를 처음부터 끝까지 드래그해요.";
      $("practiceStatus").classList.remove("success");
    }
  }

  function checkPracticeText() {
    const expected = practiceItems[practiceIndex].text.trim();
    const actual = $("practiceInput").value.trim();
    if (actual === expected) {
      $("practiceStatus").textContent = "잘했어요! 같은 글자가 들어왔어요.";
      $("practiceStatus").classList.add("success");
      $("practiceNextButton").disabled = false;
    } else {
      $("practiceStatus").textContent =
        "아직 달라요. 다시 복사하고 붙여넣어 볼까요?";
      $("practiceStatus").classList.remove("success");
      $("practiceNextButton").disabled = true;
    }
  }

  function nextPractice() {
    if (practiceIndex < practiceItems.length - 1) {
      practiceIndex += 1;
      renderPractice();
      return;
    }
    showPracticeComplete();
  }

  function showPracticeComplete() {
    $("practiceStepText").textContent = "10 / 10 단계 완료";
    $("practiceGuide").textContent = "모든 연습을 끝냈어요.";
    $("practiceTarget").textContent = "참 잘했어요!";
    $("practiceInput").value = "";
    $("practiceInputArea").classList.add("hidden");
    $("practiceNextButton").classList.add("hidden");
    $("practiceRestartButton").classList.remove("hidden");
    $("practiceHomeButton").classList.remove("hidden");
    $("practiceStatus").textContent =
      "다시 연습하려면 다시하기를 누르고, 다른 활동을 하려면 처음 화면으로 가요.";
    $("practiceStatus").classList.add("success");
    $("practiceCompleteModal").classList.remove("hidden");
  }

  function restartPractice() {
    $("practiceCompleteModal").classList.add("hidden");
    practiceIndex = 0;
    renderPractice();
  }

  function closePracticeCompleteModal() {
    $("practiceCompleteModal").classList.add("hidden");
  }

  function goHomeFromPracticeComplete() {
    closePracticeCompleteModal();
    show("home");
  }

  function handlePracticeShortcut(event) {
    if ($("copyPractice").classList.contains("hidden")) return;
    const key = event.key.toLowerCase();
    const shortcut = event.ctrlKey || event.metaKey;
    if (!shortcut) return;
    if (key === "c" && practiceSelected) {
      practiceCopied = true;
      $("practiceStatus").textContent =
        practiceItems[practiceIndex].mode === "paste"
          ? "Ctrl+C를 눌렀어요. 이제 아래 칸을 누르고 Ctrl+V를 눌러요."
          : "Ctrl+C를 눌렀어요. 다음 단계로 가도 좋아요.";
      $("practiceStatus").classList.add("success");
      if (practiceItems[practiceIndex].mode === "copy") {
        $("practiceNextButton").disabled = false;
      }
    }
    if (key === "v") {
      setTimeout(() => {
        if ($("practiceInput").value.trim()) {
          checkPracticeText();
        }
      }, 50);
    }
  }

  function shuffle(items) {
    return [...items]
      .map((item) => ({ item, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ item }) => item);
  }

  function startSecurityGame() {
    securityCorrectCount = 0;
    securityCompleteAfterFeedback = false;
    securityDeck = shuffle(securityCards).map((card) => ({
      ...card,
      clicked: false,
    }));
    closeSecurityFeedback();
    closeSecurityComplete();
    renderSecurityGame();
  }

  function renderSecurityGame() {
    $("securityScore").textContent = `맞힌 카드 ${securityCorrectCount} / 5`;
    $("securityCardGrid").innerHTML = securityDeck
      .map(
        (card) => `
          <button class="security-game-card${card.clicked ? " clicked" : ""}" type="button" data-card-id="${html(card.id)}" ${card.clicked ? "disabled" : ""}>
            <span class="security-card-icon">${html(card.icon)}</span>
            <strong>${html(card.label)}</strong>
          </button>
        `,
      )
      .join("");
    $("securityCardGrid")
      .querySelectorAll("button")
      .forEach((button) => {
        button.onclick = () => chooseSecurityCard(button.dataset.cardId);
      });
  }

  function chooseSecurityCard(cardId) {
    const card = securityDeck.find((item) => item.id === cardId);
    if (!card || card.clicked || securityCorrectCount >= 7) return;
    card.clicked = true;
    if (card.safe) securityCorrectCount += 1;
    renderSecurityGame();
    showSecurityFeedback(card);
  }

  function showSecurityFeedback(card) {
    $("securityFeedbackBox").classList.toggle("safe", card.safe);
    $("securityFeedbackBox").classList.toggle("danger", !card.safe);
    $("securityFeedbackIcon").textContent = card.safe ? "O" : "X";
    $("securityFeedbackTitle").textContent = card.safe
      ? "맞았어요!"
      : "경고! 조심해요";
    $("securityFeedbackText").textContent = card.reason;
    securityCompleteAfterFeedback = card.safe && securityCorrectCount >= 5;
    $("securityFeedbackCloseButton").textContent = securityCompleteAfterFeedback
      ? "완료 보기"
      : "계속하기";
    $("securityFeedbackModal").classList.remove("hidden");
  }

  function closeSecurityFeedback() {
    $("securityFeedbackModal").classList.add("hidden");
  }

  function closeSecurityComplete() {
    $("securityCompleteModal").classList.add("hidden");
  }

  function closeSecurityFeedbackAndMaybeComplete() {
    closeSecurityFeedback();
    if (securityCompleteAfterFeedback) {
      $("securityCompleteModal").classList.remove("hidden");
    }
  }

  function goHomeFromSecurity() {
    closeSecurityFeedback();
    closeSecurityComplete();
    show("home");
  }

  function makeIntro() {
    const name = $("introName").value.trim();
    const grade = $("introGrade").value;
    const region = $("introRegion").value.trim();
    const favorite = favoriteChoice;
    const strength = strengthChoice;
    const introRequest = $("introRequest").value.trim();
    if (!name) {
      $("introFormStatus").textContent = "이름 또는 별명을 써 주세요.";
      $("introName").focus();
      return;
    }
    const information = [`별명 또는 이름: ${name}`];
    if (grade) information.push(`학년: ${grade}`);
    if (favorite) information.push(`좋아하는 것: ${favorite}`);
    if (strength) information.push(`잘하는 일: ${strength}`);
    if (introRequest) information.push(`추가 부탁: ${introRequest}`);
    $("introText").value = [
      "다음 정보를 이용하여 고등학생의 자기소개를 만들어 주세요.",
      "쉬운 말과 짧은 문장으로 공백을 포함하여 정확히 300자로 작성해 주세요.",
      "답변하기 전에 글자 수를 확인하고, 300자보다 짧거나 길면 내용을 조정해 주세요.",
      "학생이 입력하지 않은 내용은 새로 만들지 마세요.",
      "학생을 존중하는 표현을 사용하고, 과장하거나 어린아이처럼 표현하지 마세요.",
      "자기소개 문장만 답해 주세요.",
      "",
      ...information,
    ].join("\n");
    const sentences = [`안녕하세요. 저는 ${name}입니다.`];
    if (grade) sentences.push(`저는 ${grade}입니다.`);
    if (region) sentences.push(`저는 ${region}에 살고 있습니다.`);
    if (favorite) sentences.push(`제가 좋아하는 것은 ${favorite}입니다.`);
    if (strength) sentences.push(`제가 잘하는 일은 ${strength}입니다.`);
    $("fallbackIntroText").value = sentences.join(" ");
    $("introFormStatus").textContent = "";
    $("introCopyStatus").textContent = "";
    show("introResult");
  }

  function speakerSteps() {
    const byId = (id) => cfg.steps.find((item) => item.id === id);
    return [
      {
        ...byId("character"),
        title: "1. 캐릭터를 골라요",
        help: "금쪽이 질문지에 들어갈 나의 캐릭터를 하나 골라요.",
      },
      {
        ...byId("activity"),
        title: "2. 내가 재미있어 하는 일은 무엇인가요?",
        help: "해보면 재미있을 것 같은 일을 하나 골라요.",
      },
      {
        ...byId("place"),
        title: "3. 내가 좋아하는 장소는 어디인가요?",
        help: "가보고 싶거나 편안한 장소를 하나 골라요.",
      },
      {
        ...byId("futureMood"),
        title: "4. 나는 이런 표정을 좋아해요",
        help: "내 마음과 가까운 표정을 하나 골라요.",
      },
    ];
  }

  function currentSteps() {
    return activeMode === "speaker" ? speakerSteps() : cfg.steps;
  }

  function currentAnswers() {
    return activeMode === "speaker" ? speakerAnswers : answers;
  }

  function step() {
    return currentSteps()[stepIndex];
  }
  function optionByValue(s, value) {
    if (!s?.options) return null;
    return s.options.find((option) => option.value === value);
  }
  function chosen(s, source = currentAnswers()) {
    return optionByValue(s, source[s.id]);
  }

  function renderStep() {
    const current = step();
    const steps = currentSteps();
    $("options").className = `options ${current.id}-options`;
    const answerSet = currentAnswers();
    $("questionTitle").textContent = current.title;
    $("questionHelp").textContent = current.help;
    $("progressText").textContent = `${stepIndex + 1} / ${steps.length}`;
    $("progressBar").style.width = `${((stepIndex + 1) / steps.length) * 100}%`;
    $("skipButton").classList.toggle("hidden", activeMode === "speaker");
    const host = $("options");
    host.innerHTML = "";
    if (current.type === "text") {
      const textWrap = document.createElement("div");
      textWrap.className = "text-step";
      textWrap.innerHTML = `
        <label for="extraRequestInput">AI에게 부탁할 말을 써요.</label>
        <textarea id="extraRequestInput" rows="5" maxlength="80" placeholder="${html(current.placeholder || "")}">${html(answerSet[current.id] || "")}</textarea>
        <div class="text-examples">${(current.examples || [])
          .map(
            (example) =>
              `<button type="button" data-example="${html(example)}">${html(example)}</button>`,
          )
          .join("")}</div>
      `;
      host.appendChild(textWrap);
      const input = $("extraRequestInput");
      input.oninput = () => {
        answerSet[current.id] = input.value.trim();
      };
      textWrap.querySelectorAll(".text-examples button").forEach((button) => {
        button.onclick = () => {
          input.value = button.dataset.example;
          answerSet[current.id] = button.dataset.example;
          input.focus();
        };
      });
      $("prevButton").disabled = stepIndex === 0;
      $("nextButton").disabled = false;
      $("nextButton").textContent =
        stepIndex === steps.length - 1
          ? activeMode === "speaker"
            ? "질문지 만들기"
            : "AI 문장 만들기"
          : "다음";
      return;
    }
    current.options.forEach((option) => {
      const button = document.createElement("button");
      const selected = answerSet[current.id] === option.value;
      button.type = "button";
      button.className = `option${selected ? " selected" : ""}`;
      button.setAttribute("aria-pressed", selected ? "true" : "false");
      button.innerHTML = `<img src="${html(option.image)}" alt=""><span>${html(option.label)}</span>`;
      button.onclick = () => {
        answerSet[current.id] = option.value;
        renderStep();
      };
      host.appendChild(button);
    });
    $("prevButton").disabled = stepIndex === 0;
    $("nextButton").disabled = !answerSet[current.id];
    $("nextButton").textContent =
      stepIndex === steps.length - 1
        ? activeMode === "speaker"
          ? "질문지 만들기"
          : "AI 문장 만들기"
        : "다음";
  }

  function makeFuturePrompt() {
    const fallback = cfg.futurePromptFallback || {};
    const value = (id) => {
      const item = cfg.steps.find((candidate) => candidate.id === id);
      return chosen(item)?.prompt || fallback[id];
    };
    return `${value("currentState")}, 미래의 나를 표현해 주세요. ${value("character")}가 ${value("place")}에서 ${value("activity")} 모습입니다. ${value("futureMood")}으로 표현하고, ${value("style")} 스타일로 만들어 주세요. 고등학생에게 알맞고 존중감 있게 표현하며, 배경은 단순하게 해 주세요. 그림 안에 글자, 로고, 워터마크는 넣지 마세요. 사진 1:1로 만들어주세요`;
  }

  function makeSpeakerQuestionSet(source = answers) {
    const activity = source.activity;
    const place = source.place;
    const sets = cfg.speakerQuestionSets || {};
    return (
      sets[activity] ||
      sets[place] ||
      cfg.defaultSpeakerQuestionSet || {
        job: "미래의 직업",
        questions: [],
      }
    );
  }

  function labelFrom(id, source = speakerAnswers) {
    const item = speakerSteps().find((candidate) => candidate.id === id);
    return chosen(item, source)?.label || "";
  }

  function makeSpeakerOnlyText() {
    const speaker = makeSpeakerQuestionSet(speakerAnswers);
    const activity = labelFrom("activity");
    const place = labelFrom("place");
    return [
      `1. ${activity || speaker.job}을(를) 좋아하면 어떤 직업을 알아볼 수 있어?`,
      `2. ${speaker.job}은 어떤 일을 해?`,
      `3. ${place || "이 장소"}에서 할 수 있는 쉬운 일은 뭐야?`,
      `4. ${speaker.job} 일을 하려면 무엇을 연습하면 좋아?`,
      "5. 오늘 내가 5분 동안 해볼 수 있는 작은 활동을 알려줘.",
    ].join("\n");
  }

  function showSpeakerResult() {
    const selected = speakerSteps()
      .map((item) => ({ item, option: chosen(item, speakerAnswers) }))
      .filter((entry) => entry.option);
    $("speakerSummary").innerHTML = selected
      .map(
        (entry) =>
          `<div class="summary-item"><img src="${html(entry.option.image)}" alt=""><strong>${html(entry.option.label)}</strong></div>`,
      )
      .join("");
    $("speakerText").value = makeSpeakerOnlyText();
    $("speakerCopyStatus").textContent = "";
    show("speakerResult");
  }

  function showFutureResult() {
    const selected = cfg.steps
      .filter((item) => item.options)
      .map((item) => ({ item, option: chosen(item) }))
      .filter((entry) => entry.option);
    $("summary").innerHTML = selected
      .map(
        (entry) =>
          `<div class="summary-item"><img src="${html(entry.option.image)}" alt=""><strong>${html(entry.option.label)}</strong></div>`,
      )
      .join("");
    $("promptText").value = makeFuturePrompt();
    $("copyStatus").textContent = "";
    show("futureResult");
  }

  function nextStep() {
    const steps = currentSteps();
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      renderStep();
    } else if (activeMode === "speaker") showSpeakerResult();
    else showFutureResult();
  }

  function skipStep() {
    currentAnswers()[step().id] = null;
    const steps = currentSteps();
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      renderStep();
    } else if (activeMode === "speaker") showSpeakerResult();
    else showFutureResult();
  }

  function importFirst(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.answers?.avatar) answers.character = data.answers.avatar;
        if (data.finalJob) {
          const activity = cfg.steps.find((item) => item.id === "activity");
          const match = activity.options.find(
            (option) => option.label === data.finalJob,
          );
          if (match) answers.activity = match.value;
          strengthChoice = data.finalJob;
        }
        $("importStatus").textContent =
          "불러왔어요! 동물 친구와 직업활동이 먼저 선택됩니다.";
      } catch (error) {
        $("importStatus").textContent =
          "결과 파일을 읽지 못했어요. 선생님에게 도움을 요청하세요.";
      }
    };
    reader.readAsText(file);
  }

  $("introModeButton").onclick = () => show("introForm");
  $("futureModeButton").onclick = () => show("futureWelcome");
  $("speakerModeButton").onclick = () => {
    activeMode = "speaker";
    stepIndex = 0;
    show("picker");
    renderStep();
  };
  $("copyPracticeModeButton").onclick = () => {
    practiceIndex = 0;
    show("copyPractice");
    renderPractice();
  };
  $("securityModeButton").onclick = () => {
    show("securityTest");
    startSecurityGame();
  };
  $("homeButton").onclick = () => show("home");
  $("makeIntroButton").onclick = makeIntro;
  $("editIntroButton").onclick = () => show("introForm");
  $("copyIntroButton").onclick = () => {
    copyText(
      $("introText").value,
      "introCopyStatus",
      "복사했어요! 필요하면 오른쪽의 뤼튼으로 이동을 눌러요.",
    );
  };
  $("saveIntroButton").onclick = () =>
    saveText($("introText").value, "생성형AI_자기소개_질문.txt");
  $("copyFallbackButton").onclick = () =>
    copyText(
      $("fallbackIntroText").value,
      "fallbackCopyStatus",
      "복사했어요! 구글 홈페이지에 붙여넣으세요.",
    );

  $("favoriteChoices")
    .querySelectorAll("button")
    .forEach((button) => {
      button.onclick = () => {
        favoriteChoice = button.dataset.value;
        $("favoriteChoices")
          .querySelectorAll("button")
          .forEach((item) =>
            item.classList.toggle("selected", item === button),
          );
      };
    });

  $("strengthChoices")
    .querySelectorAll("button")
    .forEach((button) => {
      button.onclick = () => {
        strengthChoice = button.dataset.value;
        $("strengthChoices")
          .querySelectorAll("button")
          .forEach((item) =>
            item.classList.toggle("selected", item === button),
          );
      };
    });

  $("startButton").onclick = () => {
    activeMode = "future";
    stepIndex = 0;
    show("picker");
    renderStep();
  };
  $("prevButton").onclick = () => {
    if (stepIndex > 0) {
      stepIndex -= 1;
      renderStep();
    }
  };
  $("nextButton").onclick = nextStep;
  $("skipButton").onclick = skipStep;
  $("copyButton").onclick = () =>
    copyText(
      $("promptText").value,
      "copyStatus",
      "복사했어요! 생성형 AI에 붙여넣으세요.",
    );
  if ($("saveButton")) {
    $("saveButton").onclick = () =>
      saveText($("promptText").value, "미래의_나_AI_문장.txt");
  }
  $("restartFutureButton").onclick = () => {
    activeMode = "future";
    stepIndex = 0;
    show("picker");
    renderStep();
  };
  $("copySpeakerButton").onclick = () =>
    copyText(
      $("speakerText").value,
      "speakerCopyStatus",
      "복사했어요! 금쪽이 스피커에게 읽거나 붙여넣으세요.",
    );
  $("saveSpeakerButton").onclick = () =>
    saveText($("speakerText").value, "금쪽이_스피커_질문지.txt");
  $("restartSpeakerButton").onclick = () => {
    activeMode = "speaker";
    stepIndex = 0;
    show("picker");
    renderStep();
  };
  document.addEventListener("selectionchange", () => {
    if (!$("copyPractice").classList.contains("hidden")) {
      checkPracticeSelection();
    }
  });
  document.addEventListener("keydown", handlePracticeShortcut);
  $("practiceInput").addEventListener("input", checkPracticeText);
  $("practiceNextButton").onclick = nextPractice;
  $("practiceRestartButton").onclick = restartPractice;
  $("practiceHomeButton").onclick = goHomeFromPracticeComplete;
  $("modalPracticeRestartButton").onclick = restartPractice;
  $("modalPracticeHomeButton").onclick = goHomeFromPracticeComplete;
  $("modalPracticeCloseButton").onclick = closePracticeCompleteModal;
  $("securityRestartButton").onclick = startSecurityGame;
  $("securityFeedbackCloseButton").onclick =
    closeSecurityFeedbackAndMaybeComplete;
  $("securityCompleteRestartButton").onclick = startSecurityGame;
  $("securityCompleteHomeButton").onclick = goHomeFromSecurity;
  if ($("importResult")) {
    $("importResult").onchange = (event) => {
      if (event.target.files[0]) importFirst(event.target.files[0]);
    };
  }
})();
