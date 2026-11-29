(function () {
  "use strict";
  const cfg = window.PROMPT_APP_CONFIG;
  const $ = (id) => document.getElementById(id);
  const screens = [
    "home",
    "introForm",
    "futureWelcome",
    "picker",
    "futureResult",
    "gameMaker",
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
  const answers = {};
  const practiceItems = cfg.practiceItems || [];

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

  function startSecurityGame() { window.securityLearning.start(); }

  function currentSteps() { return cfg.steps; }
  function currentAnswers() { return answers; }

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
    $("skipButton").classList.remove("hidden");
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
          ? "AI 문장 만들기"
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
        ? "AI 문장 만들기"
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
    } else showFutureResult();
  }

  function skipStep() {
    currentAnswers()[step().id] = null;
    const steps = currentSteps();
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      renderStep();
    } else showFutureResult();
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

  $("introModeButton").onclick = () => { show("introForm"); window.introBuilder.start(); };
  $("futureModeButton").onclick = () => show("futureWelcome");
  $("gameMakerModeButton").onclick = () => { show("gameMaker"); window.gameMaker.start(); };
  $("copyPracticeModeButton").onclick = () => {
    practiceIndex = 0;
    show("copyPractice");
    renderPractice();
  };
  $("securityModeButton").onclick = () => {
    show("securityTest");
    startSecurityGame();
  };
  $("homeButton").onclick = () => { window.securityLearning.stop(); show("home"); };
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
  if ($("importResult")) {
    $("importResult").onchange = (event) => {
      if (event.target.files[0]) importFirst(event.target.files[0]);
    };
  }
})();
