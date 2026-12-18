export type User = { n: string; login: string; active: boolean };
export type Client = {
  id: number;
  n: string;
  h: string;
  a: string;
  z: string;
  t: string;
  r: string;
  gps: string;
  status: string;
  owner: string;
  specialty?: string;
};
export type Lot = {
  id: number;
  pid: string;
  code: string;
  qty: number;
  owner: string;
  expiry: string;
};
export type Product = { n: string; price: number | ""; cat: string };
export type Item = { pid: string; qty: number; price: number | "" };
export type Visit = {
  id: number;
  cid: number;
  uid: string;
  by: string;
  date: string;
  time?: string;
  state?: string;
  note: string;
  person: string;
  items: Item[];
  pay: string;
  delivery: string;
  due: string;
  next: string;
  sample?: Lot;
};
export type Data = {
  me: string;
  u: Record<string, User>;
  zones: Record<string, string>;
  p: Record<string, Product>;
  v: Visit[];
  c: Client[];
  lots: Lot[];
};
export type Save = (
  op: string,
  params: Record<string, unknown>,
) => Promise<void>;
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(
    new Date(),
  );
export const format = (s: string) => s.split("-").reverse().join("/");
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export const done = (v: Visit) => !v.state || v.state === "Completada";
export const money = (n: number) =>
  "S/ " + n.toLocaleString("es-PE", { maximumFractionDigits: 2 });
export const total = (v: Visit) =>
  v.items.some((i) => i.price === "")
    ? null
    : v.items.reduce((n, i) => n + i.qty * Number(i.price), 0);
export const photos = import.meta.glob<string>("./photos/*.webp", {
  eager: true,
  import: "default",
});
export const photo = (id: string) => photos["./photos/" + id + ".webp"];
export const businessTypes = [
  "Farmacia",
  "Botica",
  "Clínica",
  "Droguería",
  "Otro",
];
export function businessType(x: Partial<Client>) {
  if (x.specialty && businessTypes.includes(x.specialty)) return x.specialty;
  const name = normalize(x.n || "");
  if (name.includes("botica")) return "Botica";
  if (name.includes("farmacia") || name.includes("cenfarma")) return "Farmacia";
  if (name.includes("drogueria")) return "Droguería";
  if (name.includes("clinica")) return "Clínica";
  return "Otro";
}
export function byPriority(list: Client[]) {
  const rank = (x: Client) =>
    ["Farmacia", "Botica"].includes(businessType(x)) ? 0 : 1;
  return [...list].sort((a, b) => rank(a) - rank(b));
}
