interface CsvOptions {
  headers: string[];
  rows: Array<Array<string | number | boolean | null>>;
}

function escapeCsvValue(value: string | number | boolean | null) {
  if (value === null) {
    return "";
  }

  const raw = String(value);
  if (!/[",\n]/.test(raw)) {
    return raw;
  }

  return `"${raw.replace(/"/g, '""')}"`;
}

export function toCsv(options: CsvOptions): string {
  const headerLine = options.headers.map(escapeCsvValue).join(",");
  const rowLines = options.rows.map((row) => row.map(escapeCsvValue).join(","));
  return [headerLine, ...rowLines].join("\n");
}

export function csvResponse(csv: string, filename: string) {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=\"${filename}\"`,
      "Cache-Control": "no-store",
    },
  });
}
