/** Pembuat berkas .xlsx sederhana (tanpa pustaka tambahan): zip tanpa kompresi + XML lembar kerja. */

export interface Lembar {
  nama: string;
  judul: string[];
  baris: (string | number)[][];
  lebar: number[];
  /** Indeks kolom yang berisi uang (diberi format ribuan) */
  uang?: number[];
}

const enc = new TextEncoder();

const TABEL_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(d: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = TABEL_CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zip(berkas: { nama: string; isi: string }[]): Uint8Array<ArrayBuffer> {
  const bagian = berkas.map((b) => {
    const nama = enc.encode(b.nama);
    const data = enc.encode(b.isi);
    return { nama, data, crc: crc32(data) };
  });
  let ukuran = 22;
  for (const b of bagian) ukuran += 30 + b.nama.length + b.data.length + 46 + b.nama.length;
  const out = new Uint8Array(new ArrayBuffer(ukuran));
  const v = new DataView(out.buffer);
  let p = 0;
  const offsets: number[] = [];
  for (const b of bagian) {
    offsets.push(p);
    v.setUint32(p, 0x04034b50, true);
    v.setUint16(p + 4, 20, true);
    v.setUint16(p + 6, 0x0800, true);
    v.setUint16(p + 8, 0, true);
    v.setUint32(p + 14, b.crc, true);
    v.setUint32(p + 18, b.data.length, true);
    v.setUint32(p + 22, b.data.length, true);
    v.setUint16(p + 26, b.nama.length, true);
    out.set(b.nama, p + 30);
    out.set(b.data, p + 30 + b.nama.length);
    p += 30 + b.nama.length + b.data.length;
  }
  const mulaiDir = p;
  bagian.forEach((b, i) => {
    v.setUint32(p, 0x02014b50, true);
    v.setUint16(p + 4, 20, true);
    v.setUint16(p + 6, 20, true);
    v.setUint16(p + 8, 0x0800, true);
    v.setUint32(p + 16, b.crc, true);
    v.setUint32(p + 20, b.data.length, true);
    v.setUint32(p + 24, b.data.length, true);
    v.setUint16(p + 28, b.nama.length, true);
    v.setUint32(p + 42, offsets[i], true);
    out.set(b.nama, p + 46);
    p += 46 + b.nama.length;
  });
  v.setUint32(p, 0x06054b50, true);
  v.setUint16(p + 8, bagian.length, true);
  v.setUint16(p + 10, bagian.length, true);
  v.setUint32(p + 12, p - mulaiDir, true);
  v.setUint32(p + 16, mulaiDir, true);
  return out;
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    // karakter kontrol tidak boleh ada di XML
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

function huruf(i: number): string {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

function xmlLembar(l: Lembar): string {
  const uang = new Set(l.uang ?? []);
  const sel = (v: string | number, kol: number, bar: number, tebal: boolean) => {
    const r = `${huruf(kol)}${bar}`;
    if (typeof v === "number") {
      return `<c r="${r}" s="${uang.has(kol) ? 2 : 0}"><v>${v}</v></c>`;
    }
    return `<c r="${r}" t="inlineStr"${tebal ? ' s="1"' : ""}><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
  };
  const baris = [l.judul, ...l.baris]
    .map((b, i) => `<row r="${i + 1}">${b.map((v, k) => sel(v, k, i + 1, i === 0)).join("")}</row>`)
    .join("");
  const kolom = l.lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${kolom}</cols><sheetData>${baris}</sheetData></worksheet>`;
}

export function buatXlsx(lembar: Lembar[]): Blob {
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const berkas = [
    {
      nama: "[Content_Types].xml",
      isi: `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${lembar
        .map(
          (_, i) =>
            `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
        )
        .join("")}</Types>`,
    },
    {
      nama: "_rels/.rels",
      isi: `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    },
    {
      nama: "xl/workbook.xml",
      isi: `${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${lembar
        .map((l, i) => `<sheet name="${esc(l.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
        .join("")}</sheets></workbook>`,
    },
    {
      nama: "xl/_rels/workbook.xml.rels",
      isi: `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${lembar
        .map(
          (_, i) =>
            `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
        )
        .join("")}<Relationship Id="rId${lembar.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    },
    {
      nama: "xl/styles.xml",
      isi: `${H}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    },
    ...lembar.map((l, i) => ({ nama: `xl/worksheets/sheet${i + 1}.xml`, isi: xmlLembar(l) })),
  ];
  return new Blob([zip(berkas)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
