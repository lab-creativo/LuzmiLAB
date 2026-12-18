import { zipSync, strToU8 } from "fflate";
const esc = (x) =>
  String(x ?? "")
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function workbook(d, q) {
  const v = d.v.filter(
    (i) =>
      (!i.state || i.state === "Completada") &&
      i.date >= (q.get("from") || "") &&
      i.date <= (q.get("to") || "9999") &&
      (!q.get("who") || q.get("who") === i.uid),
  );
  const name = (i) => d.c.find((x) => x.id === i.cid).n;
  const sheets = {
    Locales: [
      [
        "ID",
        "Nombre",
        "Documento",
        "Titular",
        "Zona",
        "Dirección",
        "Teléfono",
        "GPS",
        "Estado",
        "Visitas",
      ],
      ...d.c.map((x) => [
        x.id,
        x.n,
        x.r,
        x.h,
        x.z,
        x.a,
        x.t,
        x.gps,
        x.status,
        v.filter((i) => i.cid === x.id).length,
      ]),
    ],
    Visitas: [
      [
        "ID",
        "Fecha",
        "Local",
        "Representante",
        "Persona",
        "Opinión",
        "Compra",
        "Pago",
        "Entrega",
        "Fecha entrega",
        "Seguimiento",
        "Importe S/",
      ],
      ...v.map((i) => [
        i.id,
        i.date,
        name(i),
        i.by,
        i.person,
        i.note,
        i.items.length ? "Sí" : "No",
        i.pay,
        i.delivery,
        i.due,
        i.next,
        !i.items.length || i.items.some((x) => x.price === "")
          ? ""
          : i.items.reduce((s, x) => s + x.qty * x.price, 0),
      ]),
    ],
    Pedidos: [
      ["Visita", "Local", "Producto", "Cantidad", "Precio S/"],
      ...v.flatMap((i) =>
        i.items.map((x) => [i.id, name(i), d.p[x.pid].n, x.qty, x.price]),
      ),
    ],
    Muestras: [
      ["Visita", "Local", "Producto", "Lote", "Vence", "Cantidad"],
      ...v
        .filter((i) => i.sample)
        .map((i) => [
          i.id,
          name(i),
          d.p[i.sample.pid].n,
          i.sample.code,
          i.sample.expiry,
          i.sample.qty,
        ]),
    ],
  };
  const files = {},
    add = (k, s) => (files[k] = strToU8(s));
  const ns = "http://schemas.openxmlformats.org/",
    rel = ns + "officeDocument/2006/relationships",
    main = ns + "spreadsheetml/2006/main";
  const each = (fn) =>
    Object.entries(sheets)
      .map(([n, rows], i) => fn(n, i + 1, rows))
      .join("");
  const links = (s) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships">' +
    s +
    "</Relationships>";
  add(
    "_rels/.rels",
    links(
      '<Relationship Id="rId1" Type="' +
        rel +
        '/officeDocument" Target="xl/workbook.xml"/>',
    ),
  );
  add(
    "[Content_Types].xml",
    '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      each(
        (_, i) =>
          '<Override PartName="/xl/worksheets/sheet' +
          i +
          '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>',
      ) +
      "</Types>",
  );
  add(
    "xl/workbook.xml",
    '<workbook xmlns="' +
      main +
      '" xmlns:r="' +
      rel +
      '"><sheets>' +
      each(
        (n, i) =>
          '<sheet name="' + n + '" sheetId="' + i + '" r:id="rId' + i + '"/>',
      ) +
      "</sheets></workbook>",
  );
  add(
    "xl/_rels/workbook.xml.rels",
    links(
      each(
        (_, i) =>
          '<Relationship Id="rId' +
          i +
          '" Type="' +
          rel +
          '/worksheet" Target="worksheets/sheet' +
          i +
          '.xml"/>',
      ),
    ),
  );
  each((_, i, rows) => {
    add(
      "xl/worksheets/sheet" + i + ".xml",
      '<worksheet xmlns="' +
        main +
        '"><cols><col min="1" max="12" width="24" customWidth="1"/></cols><sheetData>' +
        rows
          .map(
            (r) =>
              "<row>" +
              r
                .map((x) =>
                  typeof x === "number"
                    ? "<c><v>" + x + "</v></c>"
                    : '<c t="inlineStr"><is><t>' + esc(x) + "</t></is></c>",
                )
                .join("") +
              "</row>",
          )
          .join("") +
        "</sheetData></worksheet>",
    );
  });
  return zipSync(files, { level: 0 });
}
