const jsonInput = document.getElementById("jsonInput");
const csvOutput = document.getElementById("csvOutput");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");
const sampleBtn = document.getElementById("sampleBtn");
const statusMessage = document.getElementById("statusMessage");

const sampleData = [
  { name: "John", age: 25, city: "New York", role: "Developer" },
  { name: "Anna", age: 30, city: "London", role: "Designer" },
  { name: "Mike", age: 28, city: "Toronto", role: "Analyst" }
];

convertBtn.addEventListener("click", convertJsonToCsv);
copyBtn.addEventListener("click", copyCsvOutput);
downloadBtn.addEventListener("click", downloadCsvFile);
clearBtn.addEventListener("click", clearAllFields);
sampleBtn.addEventListener("click", loadSampleData);

function loadSampleData() {
  jsonInput.value = JSON.stringify(sampleData, null, 2);
  csvOutput.value = "";
  setStatus("Sample JSON loaded. Click Convert to generate CSV.", false);
}

function clearAllFields() {
  jsonInput.value = "";
  csvOutput.value = "";
  setStatus("Fields cleared. Ready for new input.", false);
}

function convertJsonToCsv() {
  const rawInput = jsonInput.value.trim();

  if (!rawInput) {
    setStatus("Please paste JSON data before converting.", true);
    return;
  }

  try {
    const parsedData = JSON.parse(rawInput);

    if (!Array.isArray(parsedData)) {
      setStatus("JSON must be an array of objects.", true);
      return;
    }

    if (parsedData.length === 0) {
      setStatus("JSON array is empty. Add at least one object.", true);
      return;
    }

    const allObjectsValid = parsedData.every(
      (item) => item !== null && typeof item === "object" && !Array.isArray(item)
    );

    if (!allObjectsValid) {
      setStatus("Each array item must be a valid object.", true);
      return;
    }

    const csvResult = buildCsvFromJson(parsedData);
    csvOutput.value = csvResult;
    setStatus("Conversion successful. CSV is ready.", false);
  } catch (error) {
    setStatus("Invalid JSON format. Please check your input.", true);
  }
}

function buildCsvFromJson(dataArray) {
  const headerSet = new Set();

  dataArray.forEach((item) => {
    Object.keys(item).forEach((key) => headerSet.add(key));
  });

  const headers = Array.from(headerSet);

  const csvRows = [];
  csvRows.push(headers.map(escapeCsvValue).join(","));

  dataArray.forEach((item) => {
    const row = headers.map((header) => {
      const value = item[header] ?? "";
      return escapeCsvValue(formatValue(value));
    });

    csvRows.push(row.join(","));
  });

  return csvRows.join("\n");
}

function formatValue(value) {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function escapeCsvValue(value) {
  const valueString = String(value);

  if (
    valueString.includes(",") ||
    valueString.includes('"') ||
    valueString.includes("\n")
  ) {
    return `"${valueString.replace(/"/g, '""')}"`;
  }

  return valueString;
}

async function copyCsvOutput() {
  if (!csvOutput.value.trim()) {
    setStatus("No CSV output available to copy.", true);
    return;
  }

  try {
    await navigator.clipboard.writeText(csvOutput.value);
    setStatus("CSV copied to clipboard.", false);
  } catch (error) {
    setStatus("Copy failed. Please copy manually.", true);
  }
}

function downloadCsvFile() {
  const csvContent = csvOutput.value.trim();

  if (!csvContent) {
    setStatus("No CSV output available to download.", true);
    return;
  }

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const blobUrl = URL.createObjectURL(blob);

  const downloadLink = document.createElement("a");
  downloadLink.href = blobUrl;
  downloadLink.download = "converted-data.csv";
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);

  URL.revokeObjectURL(blobUrl);
  setStatus("CSV file downloaded successfully.", false);
}

function setStatus(message, isError) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#b91c1c" : "#1d4ed8";
}