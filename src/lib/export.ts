import type { Cheque } from "../types";
import { formatAmount, formatDate, STATUS_LABELS } from "./format";
import { downloadBlob } from "./downloadBlob";

type NameResolver = (id: string) => string;

function statusLabel(cheque: Cheque): string {
  const label = STATUS_LABELS[cheque.status];
  return cheque.status === "IMPAYE" && cheque.unpaidReason ? `${label} — ${cheque.unpaidReason}` : label;
}

function timestamp(): string {
  return new Date().toISOString().slice(0, 10);
}

// Les libs d'export (exceljs, jsPDF) sont lourdes et ne servent qu'à l'export : chargées à la
// demande via import() pour ne pas alourdir le bundle initial de l'app.

export async function exportChequesToExcel(cheques: Cheque[], clientName: NameResolver, bankName: NameResolver) {
  const { default: ExcelJS } = await import("exceljs");

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "MLP-Chèque";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Chèques");
  sheet.columns = [
    { header: "N° chèque", key: "number", width: 16 },
    { header: "Client", key: "client", width: 28 },
    { header: "Banque", key: "bank", width: 24 },
    { header: "Émission", key: "issueDate", width: 14 },
    { header: "Échéance", key: "dueDate", width: 14 },
    { header: "Montant (MAD)", key: "amount", width: 16 },
    { header: "Statut", key: "status", width: 30 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE9ECF3" } };

  for (const c of cheques) {
    sheet.addRow({
      number: c.number,
      client: clientName(c.clientId),
      bank: bankName(c.bankId),
      issueDate: formatDate(c.issueDate),
      dueDate: formatDate(c.dueDate),
      amount: c.amount,
      status: statusLabel(c),
    });
  }
  sheet.getColumn("amount").numFmt = "#,##0";

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    `cheques_${timestamp()}.xlsx`,
  );
}

export async function exportChequesToPdf(cheques: Cheque[], clientName: NameResolver, bankName: NameResolver) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);

  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(14);
  doc.text("Export des chèques — MLP-Chèque", 14, 15);
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(`Généré le ${formatDate(new Date().toISOString())} · ${cheques.length} chèque(s)`, 14, 21);

  autoTable(doc, {
    startY: 26,
    head: [["N° chèque", "Client", "Banque", "Émission", "Échéance", "Montant (MAD)", "Statut"]],
    body: cheques.map((c) => [
      c.number,
      clientName(c.clientId),
      bankName(c.bankId),
      formatDate(c.issueDate),
      formatDate(c.dueDate),
      formatAmount(c.amount),
      statusLabel(c),
    ]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [33, 53, 100] },
    alternateRowStyles: { fillColor: [247, 248, 250] },
  });

  doc.save(`cheques_${timestamp()}.pdf`);
}
