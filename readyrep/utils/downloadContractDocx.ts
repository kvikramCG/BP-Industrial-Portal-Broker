import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  HeadingLevel,
  AlignmentType,
  WidthType,
  BorderStyle,
  ShadingType,
} from "docx";

type ContractDoc = {
  name: string;
  type: string;
  signedDate: string;
};

type Contract = {
  id: number;
  type: string;
  meterCount: number;
  amendments: number;
  status: string;
  startDate: string;
  endDate: string;
  documents?: ContractDoc[];
  term?: string;
  daysRemaining?: number;
  utility?: string;
  usage?: number[];
  temperature?: number[];
};

const HEADER_COLOR = "1a7a1a"; // dark green
const SUBHEADER_COLOR = "f0f9f0"; // light green tint
const LABEL_COLOR = "555555";
const VALUE_COLOR = "111111";

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26,
        color: HEADER_COLOR,
      }),
    ],
    spacing: { before: 300, after: 120 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: HEADER_COLOR },
    },
  });
}

function labelValueRow(label: string, value: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true, size: 22, color: LABEL_COLOR }),
      new TextRun({ text: value, size: 22, color: VALUE_COLOR }),
    ],
    spacing: { before: 60, after: 60 },
  });
}

function buildDocumentsTable(documents: ContractDoc[]): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: ["DOCUMENT NAME", "TYPE", "SIGNED DATE"].map(
      (col) =>
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: col, bold: true, size: 20, color: "ffffff" })],
              alignment: AlignmentType.LEFT,
            }),
          ],
          shading: { type: ShadingType.SOLID, color: HEADER_COLOR },
          width: { size: col === "DOCUMENT NAME" ? 50 : 25, type: WidthType.PERCENTAGE },
        })
    ),
  });

  const dataRows = documents.map(
    (doc, idx) =>
      new TableRow({
        children: [doc.name, doc.type, doc.signedDate].map(
          (val) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: val, size: 20, color: VALUE_COLOR })],
                }),
              ],
              shading: idx % 2 === 0
                ? { type: ShadingType.SOLID, color: "ffffff" }
                : { type: ShadingType.SOLID, color: "f5f5f5" },
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
  });
}

function buildUsageSummary(usage: number[]): Paragraph[] {
  const min = Math.min(...usage);
  const max = Math.max(...usage);
  const avg = (usage.reduce((a, b) => a + b, 0) / usage.length).toFixed(2);
  return [
    labelValueRow("Min Usage", `${min} kWh`),
    labelValueRow("Max Usage", `${max} kWh`),
    labelValueRow("Average Usage", `${avg} kWh`),
    labelValueRow("Data Points", `${usage.length} days`),
  ];
}

export async function downloadContractDocx(contract: Contract): Promise<void> {
  const statusBadge =
    contract.status === "ACTIVE"
      ? "✔ ACTIVE"
      : contract.status === "EXPIRING"
      ? "⚠ EXPIRING"
      : contract.status === "PENDING"
      ? "⏳ PENDING"
      : "✘ EXPIRED";

  const children: (Paragraph | Table)[] = [
    // Title
    new Paragraph({
      children: [
        new TextRun({
          text: `Contract #${contract.id}`,
          bold: true,
          size: 40,
          color: HEADER_COLOR,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),

    new Paragraph({
      children: [
        new TextRun({
          text: `Generated on ${new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}`,
          size: 18,
          color: "888888",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),

    // ── Contract Overview ──────────────────────────────────────
    sectionHeading("Contract Overview"),
    labelValueRow("Contract ID", contract.id.toString()),
    labelValueRow("Contract Type", contract.type),
    labelValueRow("Status", statusBadge),
    labelValueRow("Start Date", contract.startDate),
    labelValueRow("End Date", contract.endDate),
    labelValueRow("Term", contract.term ?? "—"),
    labelValueRow("Days Remaining", contract.daysRemaining?.toString() ?? "—"),
    labelValueRow("Meter Count", contract.meterCount.toString()),
    labelValueRow("Amendments", contract.amendments.toString()),
    labelValueRow("Utility", contract.utility ?? "—"),

    // ── Associated Documents ───────────────────────────────────
    sectionHeading("Associated Documents"),
    ...(contract.documents && contract.documents.length > 0
      ? [buildDocumentsTable(contract.documents)]
      : [
          new Paragraph({
            children: [new TextRun({ text: "No documents on file.", size: 20, color: "888888" })],
            spacing: { before: 80, after: 80 },
          }),
        ]),
  ];

  // ── Usage Summary (if present) ─────────────────────────────
  if (contract.usage && contract.usage.length > 0) {
    children.push(sectionHeading("Usage Summary (Daily kWh)"));
    children.push(...buildUsageSummary(contract.usage));
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Contract_${contract.id}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
