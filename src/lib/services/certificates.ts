import PDFDocument from "pdfkit";

export async function renderCertificatePdf(input: {
  certificateNo: string;
  studentName: string;
  courseTitle: string;
  issuedAt: string;
  verificationUrl: string;
}) {
  return new Promise<Buffer>((resolve, reject) => {
    const document = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];

    document.on("data", (chunk: Buffer) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    document.on("error", reject);

    document.rect(0, 0, 595.28, 841.89).fill("#f8fafc");
    document.fill("#0f172a");

    document.fontSize(12).text("MaasISO", 48, 48);
    document.fontSize(28).text("Certificaat", 48, 110, { align: "center" });

    document.fontSize(14).text("Hierbij verklaren wij dat", 48, 200, { align: "center" });
    document.fontSize(24).text(input.studentName, 48, 230, { align: "center" });
    document.fontSize(14).text("de training met succes heeft afgerond:", 48, 280, {
      align: "center",
    });

    document.fontSize(20).text(input.courseTitle, 48, 315, { align: "center" });

    document.fontSize(12).text(`Certificaatnummer: ${input.certificateNo}`, 48, 380, {
      align: "center",
    });
    document.text(`Uitgegeven op: ${new Date(input.issuedAt).toLocaleDateString("nl-NL")}`, 48, 400, {
      align: "center",
    });

    document.text(`Verificatie: ${input.verificationUrl}`, 48, 430, {
      align: "center",
      link: input.verificationUrl,
      underline: true,
    });

    document.fontSize(10).fill("#334155").text("MaasISO E-learning", 48, 780, {
      align: "center",
      width: 500,
    });

    document.end();
  });
}
