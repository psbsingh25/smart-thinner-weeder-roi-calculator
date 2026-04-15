function escapePdfText(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text, maxChars = 84) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      return;
    }
    if (current) {
      lines.push(current);
    }
    current = word;
  });

  if (current) {
    lines.push(current);
  }

  return lines.length ? lines : [""];
}

function buildTextCommands(lines) {
  const commands = [
    "BT",
    "/F1 16 Tf",
    "50 770 Td"
  ];

  let currentY = 770;
  let fontSize = 16;

  lines.forEach((line, index) => {
    const isHeader = line.type === "header";
    const nextFont = isHeader ? 13 : 10;
    if (nextFont !== fontSize) {
      commands.push(`/F1 ${nextFont} Tf`);
      fontSize = nextFont;
    }

    if (index > 0) {
      currentY -= isHeader ? 20 : 14;
      commands.push(`0 -${isHeader ? 20 : 14} Td`);
    }

    commands.push(`(${escapePdfText(line.text)}) Tj`);
  });

  commands.push("ET");
  return commands.join("\n");
}

export function downloadTextPdf({ title, fileName, lines }) {
  const normalized = [];
  normalized.push({ type: "header", text: title });

  lines.forEach((line) => {
    if (!line) {
      normalized.push({ type: "body", text: " " });
      return;
    }
    const type = line.endsWith(":") ? "header" : "body";
    wrapText(line).forEach((wrapped) => {
      normalized.push({ type, text: wrapped });
    });
  });

  const stream = buildTextCommands(normalized);
  const objects = [];

  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  objects.push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  objects.push("3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n");
  objects.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");
  objects.push(`5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object) => {
    offsets.push(pdf.length);
    pdf += object;
  });

  const xrefPosition = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPosition}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
