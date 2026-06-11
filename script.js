const chatLog = document.querySelector("#chat-log");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const analyzeButton = document.querySelector("#analyze-button");
const concernInput = document.querySelector("#concern");
const modeInput = document.querySelector("#mode");
const ageInput = document.querySelector("#age");
const nameInput = document.querySelector("#patient-name");
const fileInput = document.querySelector("#file-input");
const fileLabel = document.querySelector("#file-label");

const redFlags = [
  "chest pain",
  "shortness of breath",
  "difficulty breathing",
  "stroke",
  "face droop",
  "slurred speech",
  "severe bleeding",
  "unconscious",
  "seizure",
  "suicidal",
  "blue lips",
  "worst headache",
  "vision loss",
  "high fever",
  "stiff neck",
];

const reportTerms = {
  hemoglobin: "Hemoglobin carries oxygen in the blood. Low values can suggest anemia; high values may need review with hydration, lung, or blood conditions in mind.",
  glucose: "Glucose reflects blood sugar. A single high or low reading should be interpreted with fasting status, symptoms, and diabetes history.",
  cholesterol: "Cholesterol results are usually reviewed as LDL, HDL, triglycerides, and total cardiovascular risk rather than one number alone.",
  creatinine: "Creatinine helps estimate kidney function. It should be interpreted with age, muscle mass, hydration, and eGFR.",
  tsh: "TSH is a thyroid screening marker. Abnormal values usually need free T4/T3 context and clinician review.",
  wbc: "WBC count can rise with infection, inflammation, stress, or some medicines; low values can also matter clinically.",
  platelet: "Platelets help blood clot. Very low or high values deserve prompt medical review, especially with bleeding or bruising.",
};

const medicineTerms = ["dose", "dosage", "side effect", "interaction", "tablet", "medicine", "medication", "antibiotic"];

function addMessage(text, sender = "bot", isAlert = false) {
  const message = document.createElement("div");
  message.className = `message ${sender}${isAlert ? " alert" : ""}`;
  message.textContent = text;
  chatLog.appendChild(message);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function hasRedFlag(text) {
  const lower = text.toLowerCase();
  return redFlags.find((flag) => lower.includes(flag));
}

function detectReportTerms(text) {
  const lower = text.toLowerCase();
  return Object.entries(reportTerms)
    .filter(([term]) => lower.includes(term))
    .map(([, explanation]) => explanation);
}

function buildGreeting() {
  addMessage(
    "Hi, I am your AI Medical Assistant Bot. Tell me what is going on, or upload a report/image and press Analyze Context.\n\nI can explain possibilities and next steps, but I cannot diagnose or replace a doctor."
  );
}

function buildBotResponse(userText) {
  const mode = modeInput.value;
  const name = nameInput.value.trim();
  const age = ageInput.value.trim();
  const redFlag = hasRedFlag(userText);
  const reportMatches = detectReportTerms(userText);
  const lower = userText.toLowerCase();
  const intro = name ? `${name}, here is a careful first pass:` : "Here is a careful first pass:";
  const ageContext = age ? `\n\nAge context noted: ${age}.` : "";

  if (redFlag) {
    return {
      alert: true,
      text:
        `Emergency warning: you mentioned "${redFlag}". If this is severe, sudden, worsening, or happening right now, seek urgent medical care or call local emergency services immediately.\n\n` +
        "While waiting for help, avoid driving yourself if symptoms are serious. If you can, have someone stay with you and keep a list of medicines/allergies ready.",
    };
  }

  if (mode === "report" || reportMatches.length > 0) {
    const explanations = reportMatches.length
      ? reportMatches.map((item, index) => `${index + 1}. ${item}`).join("\n")
      : "I can summarize the report if you paste key values such as test name, result, unit, and reference range.";

    return {
      alert: false,
      text:
        `${intro}\n\n${explanations}${ageContext}\n\n` +
        "Next step: compare each value with its reference range and discuss abnormal or unexpected results with a clinician, especially if symptoms are present.",
    };
  }

  if (mode === "medicine" || medicineTerms.some((term) => lower.includes(term))) {
    return {
      alert: false,
      text:
        `${intro}\n\nFor medicine questions, please confirm the exact medicine name, strength, your age, pregnancy status if relevant, allergies, and other medicines you take.${ageContext}\n\n` +
        "Do not start, stop, or change prescribed medicine without a qualified clinician. For severe allergic symptoms like swelling, wheezing, or fainting, seek emergency care.",
    };
  }

  if (mode === "skin" || lower.includes("rash") || lower.includes("mole") || lower.includes("skin")) {
    return {
      alert: false,
      text:
        `${intro}\n\nFor skin concerns, useful details include when it started, pain/itching, spreading, fever, exposure, new medicines, and whether there is bleeding or rapid color/size change.${ageContext}\n\n` +
        "A photo can support triage, but image review alone cannot confirm a diagnosis. Rapidly changing moles, severe infection signs, or fever with rash should be checked promptly.",
    };
  }

  return {
    alert: false,
    text:
      `${intro}\n\nBased on what you wrote, I would clarify: when it started, severity from 1-10, what makes it better/worse, associated symptoms, current medicines, allergies, and any existing conditions.${ageContext}\n\n` +
      "General next steps: rest, hydrate if appropriate, monitor changes, and contact a healthcare professional if symptoms persist, worsen, or feel unusual for you.",
  };
}

function analyzeContext() {
  const concern = concernInput.value.trim();
  const file = fileInput.files[0];
  const modeLabel = modeInput.options[modeInput.selectedIndex].text;

  if (!concern && !file) {
    addMessage("Add a symptom, report detail, medicine question, or upload a file first.", "bot", true);
    return;
  }

  const userSummary = [
    `Mode: ${modeLabel}`,
    concern ? `Concern: ${concern}` : "",
    file ? `Uploaded: ${file.name}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  addMessage(userSummary, "user");

  const fileNote = file
    ? `\n\nUpload note: "${file.name}" is available in this browser demo. I can use its filename/type for workflow simulation, but this static prototype does not perform real OCR or image diagnosis.`
    : "";
  const response = buildBotResponse(concern || file.name);
  addMessage(`${response.text}${fileNote}`, "bot", response.alert);
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  fileLabel.textContent = file ? file.name : "PNG, JPG, PDF, or TXT";
});

analyzeButton.addEventListener("click", analyzeContext);

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  chatInput.value = "";

  window.setTimeout(() => {
    const response = buildBotResponse(text);
    addMessage(response.text, "bot", response.alert);
  }, 350);
});

buildGreeting();
