import type { EmployeeRecord } from "src/types/employee.type";

export type EmployeeExcelItem = Pick<
  EmployeeRecord,
  | "firstName"
  | "lastName"
  | "middleName"
  | "gender"
  | "phone"
  | "birthDate"
  | "jobName"
  | "divisionName"
> & {
  roleName?: string;
  companyName?: string;
};

type ExportEmployeesExcelParams = {
  items: EmployeeExcelItem[];
  withCompany: boolean;
};

const FONT_NAME = "Times New Roman";
const HEADER_ROW = 3;
const THIN_BORDER = { style: "thin", color: { argb: "FFBFBFBF" } } as const;

export async function buildEmployeesExcel({
  items,
  withCompany,
}: ExportEmployeesExcelParams) {
  const { Workbook } = await import("exceljs");
  const workbook = new Workbook();
  const worksheet = workbook.addWorksheet("Xodimlar", {
    views: [{ state: "frozen", ySplit: HEADER_ROW }],
    pageSetup: {
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      paperSize: 9,
    },
  });

  const columns = [
    { title: "№", width: 6 },
    { title: "Familiya", width: 22 },
    { title: "Ism", width: 20 },
    { title: "Otasining ismi", width: 24 },
    { title: "Jinsi", width: 10 },
    { title: "Telefon", width: 18 },
    { title: "Tug‘ilgan sana", width: 16 },
    { title: "Lavozim", width: 34 },
    { title: "Bo‘lim", width: 34 },
    { title: "CRM roli", width: 20 },
    ...(withCompany ? [{ title: "Kompaniya", width: 24 }] : []),
  ];

  worksheet.columns = columns.map(({ width }) => ({ width }));

  worksheet.mergeCells(1, 1, 1, columns.length);
  const titleCell = worksheet.getCell(1, 1);
  titleCell.value = `Xodimlar ro‘yxati — jami ${items.length} ta`;
  titleCell.font = { name: FONT_NAME, size: 16, bold: true };
  worksheet.getRow(1).height = 25;

  const headerRow = worksheet.getRow(HEADER_ROW);
  headerRow.values = columns.map(({ title }) => title);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { name: FONT_NAME, size: 12, bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF2F2F2" },
    };
  });

  items.forEach((item, index) => {
    const row = worksheet.addRow([
      index + 1,
      item.lastName,
      item.firstName,
      item.middleName ?? "",
      item.gender === "M" ? "Erkak" : "Ayol",
      item.phone ?? "",
      item.birthDate ?? "",
      item.jobName ?? "",
      item.divisionName ?? "",
      item.roleName ?? "",
      ...(withCompany ? [item.companyName ?? ""] : []),
    ]);

    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = { name: FONT_NAME, size: 11 };
      cell.alignment = { vertical: "middle" };
    });
  });

  for (let row = HEADER_ROW; row <= worksheet.rowCount; row += 1) {
    for (let column = 1; column <= columns.length; column += 1) {
      worksheet.getCell(row, column).border = {
        top: THIN_BORDER,
        left: THIN_BORDER,
        bottom: THIN_BORDER,
        right: THIN_BORDER,
      };
    }
  }

  worksheet.autoFilter = {
    from: { row: HEADER_ROW, column: 1 },
    to: { row: worksheet.rowCount, column: columns.length },
  };
  worksheet.pageSetup.printTitlesRow = `${HEADER_ROW}:${HEADER_ROW}`;

  return workbook.xlsx.writeBuffer();
}

export async function exportEmployeesExcel(params: ExportEmployeesExcelParams) {
  const buffer = await buildEmployeesExcel(params);
  const blob = new Blob([buffer as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const now = new Date();
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

  anchor.href = url;
  anchor.download = `xodimlar-${date}.xlsx`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
