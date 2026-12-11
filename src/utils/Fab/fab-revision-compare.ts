// 전 차수 비교 (2026-12-10 사용자 요청)
//
// 투입계획서를 전 차수(또는 DV 는 불러온 원본)와 비교해 4가지 조건이 같은지 보여준다.
//   Wafer (+ HS Wafer 구조) / PST / 메탈 조건 (IDT + SiO2(TC) + Seed) / Passivation
// 비교 대상 기본값: 의뢰서에 기록된 "불러온 원본 P/N"(loaded_from), 없으면 후보 중 마지막(가장 최근).
// My Form List 와 투입계획서 작성 화면에서 같이 사용한다.

import axios from "axios";
import { convertPep8ToCamelCase2 } from "../key-converter";
import { isJapaneseUser } from "../i18n";
import {
  fetchPreviousRevisionCandidates,
  parseRevision,
  isDvProductName,
  type PreviousRevision,
} from "./fab-revision-utils";
import { serverUrl } from "./fab-application-utils";

// WJC 사용자는 일본어. 부르는 순간의 로그인 사용자 기준 (로그인 사용자가 바뀌어도 맞게)
export const L = (ko: string, ja: string) => (isJapaneseUser() ? ja : ko);

// ---------------------------------------------------------------- 이름 찾기 (SawType 목록)

let sawTypesCache: Promise<any[]> | null = null;

/** 웨이퍼/IDT/PST/TC/Seed/Passivation 이름을 찾기 위한 SawType 목록 (화면당 한 번만 조회) */
export function loadSawTypes(): Promise<any[]> {
  if (!sawTypesCache) {
    sawTypesCache = axios
      .get(serverUrl + "/fab_monitoring_rev2/get_saw_types_list")
      .then((r) => convertPep8ToCamelCase2(r.data ?? []) as any[])
      .catch((e) => {
        sawTypesCache = null;
        throw e;
      });
  }
  return sawTypesCache;
}

interface Lookups {
  wafer: Map<number, any>;
  idt: Map<number, any>;
  pst: Map<number, any>;
  tc: Map<number, any>;
  seed: Map<number, any>;
  passivation: Map<number, any>;
}

function buildLookups(sawTypes: any[]): Lookups {
  const lk: Lookups = {
    wafer: new Map(), idt: new Map(), pst: new Map(), tc: new Map(), seed: new Map(), passivation: new Map(),
  };
  for (const st of sawTypes ?? []) {
    for (const w of st.wafers ?? []) lk.wafer.set(w.waferId, { ...w, sawTypeId: w.sawTypeId ?? st.sawTypeId });
    for (const t of st.idtTypes ?? []) lk.idt.set(t.idtId, t);
    for (const t of st.pstTypes ?? []) lk.pst.set(t.pstId, t);
    for (const t of st.tcTypes ?? []) lk.tc.set(t.tcId, t);
    for (const t of st.seedTypes ?? []) lk.seed.set(t.seedId, t);
    for (const t of st.passivationTypes ?? []) lk.passivation.set(t.passivationId, t);
  }
  return lk;
}

// ---------------------------------------------------------------- 값 표시

const EMPTY = "-";

function fmt(v: any): string {
  if (v === null || v === undefined) return EMPTY;
  if (typeof v === "boolean") return v ? L("예", "はい") : L("아니오", "いいえ");
  if (typeof v === "number") return String(v);
  const s = String(v).trim();
  if (s === "") return EMPTY;
  if (/^-?\d+(\.\d+)?$/.test(s)) return String(Number(s)); // "50" 과 50, "0.50" 과 0.5 를 같게
  return s;
}

const nameOf = (t: any, fallbackId: any) =>
  t ? (t.name ?? String(fallbackId)) : fallbackId == null || fallbackId === "" ? EMPTY : `ID ${fallbackId}`;

function waferName(app: any, lk: Lookups): string {
  if (app.waferId == null) return EMPTY;
  const w = lk.wafer.get(Number(app.waferId)) ?? app.wafer;
  if (!w) return `ID ${app.waferId}`;
  return [w.waferCompany, w.waferType, w.size].filter((x) => x != null && x !== "").join(" ") || `ID ${app.waferId}`;
}

function waferKind(app: any, lk: Lookups): string {
  const w = app.waferId != null ? lk.wafer.get(Number(app.waferId)) : null;
  return fmt(w?.sawTypeId ?? app.wafer?.sawTypeId ?? app.waferType);
}

function hsName(app: any, lk: Lookups): string {
  if (app.hsId == null || app.hsId === "") return EMPTY;
  const w = lk.wafer.get(Number(app.waferId));
  const hs = (w?.hsTypes ?? []).find((h: any) => h.hsId === Number(app.hsId)) ?? app.hsType;
  return hs?.name ?? `ID ${app.hsId}`;
}

// ---------------------------------------------------------------- 비교 행

export interface CompareRow {
  section: string;
  label: string;
  prev: string;
  cur: string;
  same: boolean;
}

export interface CompareSection {
  key: string;
  title: string;
  same: boolean;
  rows: CompareRow[];
}

type Getter = (app: any, lk: Lookups) => string;

interface FieldDef {
  label: string;
  get: Getter;
  /** 두 의뢰서 중 하나라도 true 일 때만 표시 */
  showIf?: (app: any) => boolean;
}

interface LayerDef {
  label: string;
  key: string;
  showIf?: (app: any) => boolean;
}

interface SectionDef {
  key: string;
  title: string;
  fields: (FieldDef | LayerDef)[];
}

const isLayer = (f: FieldDef | LayerDef): f is LayerDef => (f as LayerDef).key !== undefined;
const has = (v: any) => v !== null && v !== undefined && v !== "";

// 함수로 만든 이유: 항목 이름(한국어/일본어)을 비교할 때마다 로그인 사용자 기준으로 만든다
const getSections = (): SectionDef[] => [
  {
    key: "wafer",
    title: "Wafer",
    fields: [
      { label: L("웨이퍼 종류", "ウェーハ種類"), get: waferKind },
      { label: "Wafer", get: waferName },
      { label: L("각도", "角度"), get: (a) => fmt(a.waferAngle) },
      { label: L("두께", "厚さ"), get: (a) => fmt(a.waferThickness) },
      { label: L("혼입", "混入"), get: (a) => fmt(!!a.isMixedWafer) },
      { label: L("혼입 각도", "混入 角度"), get: (a) => fmt(a.waferAngle2), showIf: (a) => !!a.isMixedWafer },
      { label: L("혼입 두께", "混入 厚さ"), get: (a) => fmt(a.waferThickness2), showIf: (a) => !!a.isMixedWafer },
      { label: L("LTE 진행", "LTE 実施"), get: (a) => fmt(!!a.isNeededLtEtching) },
      { label: L("HS 구조", "HS 構造"), get: hsName },
      { label: "HS Trimming Target", get: (a) => fmt(a.hsTrimingTarget) },
    ],
  },
  {
    key: "pst",
    title: "PST",
    fields: [
      {
        label: L("PST 종류", "PST 種類"),
        get: (a, lk) => {
          if (!has(a.pstId)) return EMPTY;
          const t = lk.pst.get(Number(a.pstId));
          return t ? (t.description ? `${t.name} (${t.description})` : t.name) : `ID ${a.pstId}`;
        },
      },
      { label: L("PST 두께", "PST 厚さ"), key: "pstLayers" },
    ],
  },
  {
    key: "metal",
    title: L("메탈 조건", "メタル条件"),
    fields: [
      { label: L("IDT 공정", "IDT 工程"), get: (a) => fmt(a.idtProcessId) },
      { label: L("IDT 종류", "IDT 種類"), get: (a, lk) => nameOf(lk.idt.get(Number(a.idtId)), a.idtId) },
      { label: L("IDT 두께", "IDT 厚さ"), key: "idtLayers" },
      { label: L("IDT 설비", "IDT 設備"), get: (a) => fmt(a.idtMachineName) },
      {
        label: L("Etching 설비", "Etching 設備"),
        get: (a) => fmt(a.idtProcessMachineName),
        showIf: (a) => has(a.idtProcessMachineName),
      },
      {
        label: L("Etching 레시피", "Etching レシピ"),
        get: (a) => fmt(a.idtProcessRecipie),
        showIf: (a) => has(a.idtProcessRecipie),
      },
      { label: "Dual IDT", get: (a) => fmt(has(a.idt2Id)) },
      {
        label: L("IDT2 종류", "IDT2 種類"),
        get: (a, lk) => (has(a.idt2Id) ? nameOf(lk.idt.get(Number(a.idt2Id)), a.idt2Id) : EMPTY),
        showIf: (a) => has(a.idt2Id),
      },
      { label: L("IDT2 두께", "IDT2 厚さ"), key: "idt2Layers", showIf: (a) => has(a.idt2Id) },
      { label: L("IDT2 설비", "IDT2 設備"), get: (a) => fmt(a.idt2MachineName), showIf: (a) => has(a.idt2Id) },
      {
        label: L("SiO2(TC) 종류", "SiO2(TC) 種類"),
        get: (a, lk) => (has(a.tcId) ? nameOf(lk.tc.get(Number(a.tcId)), a.tcId) : EMPTY),
      },
      { label: L("SiO2(TC) 두께", "SiO2(TC) 厚さ"), key: "tcLayers" },
      { label: L("SiO2(TC) 설비", "SiO2(TC) 設備"), get: (a) => fmt(a.tcMachineName) },
      {
        label: L("Seed 종류", "Seed 種類"),
        get: (a, lk) => (has(a.seedId) ? nameOf(lk.seed.get(Number(a.seedId)), a.seedId) : EMPTY),
      },
      { label: L("Seed 두께", "Seed 厚さ"), key: "seedLayers" },
    ],
  },
  {
    key: "passivation",
    title: "Passivation",
    fields: [
      {
        label: L("Passivation 종류", "Passivation 種類"),
        get: (a, lk) => (has(a.passivationId) ? nameOf(lk.passivation.get(Number(a.passivationId)), a.passivationId) : EMPTY),
      },
      { label: "Passivation Rank", key: "passivationLayers" },
    ],
  },
];

/** 레이어 목록을 재료별 행으로 펼침 (같은 재료가 여러 번 나오면 #2, #3 을 붙임) */
function layerRows(def: LayerDef, prev: any, cur: any, section: string): CompareRow[] {
  const toMap = (layers: any[] | undefined) => {
    const m = new Map<string, string>();
    const seen = new Map<string, number>();
    for (const l of layers ?? []) {
      const mat = String(l?.material ?? "").trim() || "?";
      const n = (seen.get(mat) ?? 0) + 1;
      seen.set(mat, n);
      m.set(n > 1 ? `${mat} #${n}` : mat, fmt(l?.thickness));
    }
    return m;
  };
  const pm = toMap(prev[def.key]);
  const cm = toMap(cur[def.key]);
  const names = [...pm.keys(), ...[...cm.keys()].filter((k) => !pm.has(k))];
  if (names.length === 0) return [];
  return names.map((mat) => {
    const p = pm.has(mat) ? pm.get(mat)! : L("(없음)", "(なし)");
    const c = cm.has(mat) ? cm.get(mat)! : L("(없음)", "(なし)");
    return { section, label: `${def.label} - ${mat}`, prev: p, cur: c, same: p === c };
  });
}

/** 두 의뢰서를 4개 구분으로 비교 */
export async function compareForms(prev: any, cur: any): Promise<CompareSection[]> {
  let lk: Lookups;
  try {
    lk = buildLookups(await loadSawTypes());
  } catch {
    lk = buildLookups([]); // 이름을 못 찾으면 ID 로 표시
  }
  return getSections().map((s) => {
    const rows: CompareRow[] = [];
    for (const f of s.fields) {
      if (f.showIf && !f.showIf(prev) && !f.showIf(cur)) continue;
      if (isLayer(f)) {
        rows.push(...layerRows(f, prev, cur, s.title));
      } else {
        const p = f.get(prev, lk);
        const c = f.get(cur, lk);
        rows.push({ section: s.title, label: f.label, prev: p, cur: c, same: p === c });
      }
    }
    return { key: s.key, title: s.title, rows, same: rows.every((r) => r.same) };
  });
}

// ---------------------------------------------------------------- 비교 대상 후보

/** 비교할 전 차수 후보 (자기 자신 제외). 기록된 원본(loadedFrom)이 후보에 없으면 맨 뒤에 추가 */
export async function getCompareCandidates(productName: string, loadedFrom?: string | null): Promise<string[]> {
  const self = productName.trim().toUpperCase();
  const list = (await fetchPreviousRevisionCandidates(productName))
    .map((c: PreviousRevision) => c.productName)
    .filter((n) => n && n.trim().toUpperCase() !== self);
  const lf = (loadedFrom ?? "").trim();
  if (lf && lf.toUpperCase() !== self && !list.some((n) => n.toUpperCase() === lf.toUpperCase())) list.push(lf);
  return list;
}

/**
 * My Form List 에서 [전차수 비교] 버튼을 보여줄 의뢰서 (전 차수 후보가 있는 것만).
 * 같은 기종은 한 번만 조회한다. 일반 기종은 P/N 앞 10자리, DV 는 T/D/M 을 뺀 7자리 기준.
 */
export async function findComparable(apps: { productName?: string; loadedFrom?: string | null }[]): Promise<Set<string>> {
  const result = new Set<string>();
  const targets: string[] = [];
  for (const a of apps) {
    const pn = (a.productName ?? "").trim().toUpperCase();
    if (!parseRevision(pn)) continue;
    if (a.loadedFrom) result.add(pn); // 불러온 원본이 기록돼 있으면 비교 가능
    else targets.push(pn);
  }
  if (!targets.length) return result;

  // 전체 의뢰서 P/N 을 맨 앞 글자별로 한 번씩만 받아온다 (예: T, D, M → 3번).
  // 처음에는 의뢰서마다 물어봐서 admin 화면에서 1,400번 넘게 조회했음 (2026-12-10 수정)
  const letters = new Set<string>(["T", ...targets.map((p) => p[0])]);
  const all: string[] = [];
  await Promise.all(
    [...letters].map(async (ch) => {
      const form = new FormData();
      form.append("product_name", ch);
      form.append("match_length", "1");
      const res = await axios.post(serverUrl + "/fab_monitoring_rev2/get_previous_revisions", form);
      for (const r of res.data ?? []) if (r?.product_name) all.push(String(r.product_name).trim().toUpperCase());
    })
  );

  // 같은 규칙 (fetchPreviousRevisionCandidates 와 동일)
  const byBase = new Map<string, number[]>(); // 일반 기종: 앞 10자리 → 차수 목록
  const tCores = new Set<string>(); // T 기종의 2~8번째 자리
  const dvByCore = new Map<string, { order: number; variant: number }[]>(); // DV: 2~8번째 자리 → 차수/변형
  for (const n of all) {
    const r = parseRevision(n);
    if (!r) continue;
    if (!byBase.has(r.base)) byBase.set(r.base, []);
    byBase.get(r.base)!.push(r.order);
    const core = n.slice(1, 8);
    if (n[0] === "T") tCores.add(core);
    if (isDvProductName(n)) {
      if (!dvByCore.has(core)) dvByCore.set(core, []);
      dvByCore.get(core)!.push({ order: r.order, variant: r.variant });
    }
  }
  for (const pn of targets) {
    const me = parseRevision(pn)!;
    if (isDvProductName(pn)) {
      const core = pn.slice(1, 8);
      const earlierDv = (dvByCore.get(core) ?? []).some(
        (x) => x.order < me.order || (x.order === me.order && x.variant < me.variant)
      );
      if (tCores.has(core) || earlierDv) result.add(pn);
    } else if ((byBase.get(me.base) ?? []).some((o) => o < me.order)) {
      result.add(pn);
    }
  }
  return result;
}

// ---------------------------------------------------------------- 표시 순서

/** 동일하지 않은 항목을 맨 위에 (구분 순서는 유지), 그 다음 동일한 항목 (2026-12-10 사용자 요청) */
export function orderedRows(sections: CompareSection[]): CompareRow[] {
  const all = sections.flatMap((s) => s.rows);
  return [...all.filter((r) => !r.same), ...all.filter((r) => r.same)];
}

// ---------------------------------------------------------------- 그림 그리기

const FONT = "'Malgun Gothic','맑은 고딕','Meiryo',sans-serif";

/** 비교 결과(카드 4개 + 표)를 그림으로 그린다 */
function drawCompareCanvas(sections: CompareSection[], prevPn: string, curPn: string): HTMLCanvasElement {
  const W = 1200;
  const PAD = 30;
  const ROW_H = 30;
  const rows = orderedRows(sections);
  const H = PAD + 50 + 50 + 130 + 30 + ROW_H * (rows.length + 1) + 8 + PAD + 20;

  const scale = 2; // 선명하게
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "middle";

  const text = (s: string, x: number, y: number, size: number, color = "#222", bold = false, align: CanvasTextAlign = "left", maxW?: number) => {
    ctx.font = `${bold ? "bold " : ""}${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    let t = s;
    if (maxW && ctx.measureText(t).width > maxW) {
      while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
      t += "…";
    }
    ctx.fillText(t, x, y);
  };

  let y = PAD + 16;
  text(L("투입계획서 전 차수 비교", "投入計画書 前回比較"), PAD, y, 24, "#1f4e9c", true);
  text(new Date().toLocaleString(), W - PAD, y, 13, "#888", false, "right");

  y += 46;
  text(L("전 차수", "前回") + " : " + prevPn, PAD, y, 20, "#555", true);
  text("→", W / 2, y, 22, "#999", true, "center");
  text(L("이번 차수", "今回") + " : " + curPn, W / 2 + 40, y, 20, "#1f4e9c", true);

  // 카드 4개
  y += 34;
  const cardW = (W - PAD * 2 - 30) / 4;
  sections.forEach((s, i) => {
    const x = PAD + i * (cardW + 10);
    ctx.fillStyle = s.same ? "#f0f9eb" : "#fef0f0";
    ctx.strokeStyle = s.same ? "#67c23a" : "#f56c6c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    (ctx as any).roundRect ? (ctx as any).roundRect(x, y, cardW, 110, 10) : ctx.rect(x, y, cardW, 110);
    ctx.fill();
    ctx.stroke();
    text(s.title, x + cardW / 2, y + 28, 18, "#333", true, "center");
    text(sectionResult(s), x + cardW / 2, y + 70, 24, s.same ? "#3a8c1c" : "#d03030", true, "center");
  });

  // 표: 다른 항목이 맨 위
  y += 110 + 30;
  const cols = [PAD, PAD + 150, PAD + 430, PAD + 780, W - PAD - 110, W - PAD];
  const head = [L("구분", "区分"), L("항목", "項目"), L("전 차수", "前回") + " " + prevPn, L("이번 차수", "今回") + " " + curPn, L("결과", "結果")];
  ctx.fillStyle = "#1f4e9c";
  ctx.fillRect(PAD, y, W - PAD * 2, ROW_H);
  head.forEach((h, i) => text(h, cols[i] + 8, y + ROW_H / 2, 14, "#fff", true, "left", cols[i + 1] - cols[i] - 14));
  y += ROW_H;

  rows.forEach((r, ri) => {
    const prev = rows[ri - 1];
    if (prev && !prev.same && r.same) {
      // 다른 항목과 동일한 항목 사이 구분선
      ctx.fillStyle = "#909399";
      ctx.fillRect(PAD, y, W - PAD * 2, 2);
      y += 8;
    }
    ctx.fillStyle = r.same ? (ri % 2 ? "#fafafa" : "#ffffff") : "#fde2e2";
    ctx.fillRect(PAD, y, W - PAD * 2, ROW_H);
    ctx.strokeStyle = "#e4e7ed";
    ctx.lineWidth = 1;
    ctx.strokeRect(PAD, y, W - PAD * 2, ROW_H);
    const c = r.same ? "#333" : "#b00000";
    if (!prev || prev.section !== r.section || prev.same !== r.same)
      text(r.section, cols[0] + 8, y + ROW_H / 2, 14, "#1f4e9c", true, "left", cols[1] - cols[0] - 14);
    text(r.label, cols[1] + 8, y + ROW_H / 2, 13, "#333", false, "left", cols[2] - cols[1] - 14);
    text(r.prev, cols[2] + 8, y + ROW_H / 2, 13, c, !r.same, "left", cols[3] - cols[2] - 14);
    text(r.cur, cols[3] + 8, y + ROW_H / 2, 13, c, !r.same, "left", cols[4] - cols[3] - 14);
    text(rowResult(r), cols[4] + 8, y + ROW_H / 2, 13, r.same ? "#3a8c1c" : "#d03030", true);
    y += ROW_H;
  });
  return canvas;
}

export const sectionResult = (s: CompareSection) => (s.same ? "✔ " + L("동일", "同一") : "✘ " + L("동일하지 않음", "相違あり"));
export const rowResult = (r: CompareRow) => (r.same ? L("동일", "同一") : L("다름", "相違"));

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));

/** 비교 결과를 PNG 그림으로 내려받기 */
export async function saveCompareImage(sections: CompareSection[], prevPn: string, curPn: string) {
  const blob = await toBlob(drawCompareCanvas(sections, prevPn, curPn));
  if (!blob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${L("전차수비교", "前回比較")}_${curPn}_vs_${prevPn}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------------------------------------------------------------- 복사하기

const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/**
 * 메일·엑셀·워드·PPT 에 붙여넣기 좋은 표 (글자 서식을 직접 넣음).
 * 전체를 "표 하나"로 만든다: 제목·P/N·4개 결과도 표의 윗줄로 넣음.
 * (2026-12-11 수정: 조각을 따로 넣었더니 PowerPoint 가 글상자/표를 따로 만들어 같은 자리에 겹쳐 놓았음)
 */
function buildCompareHtml(sections: CompareSection[], prevPn: string, curPn: string): string {
  const base = `border:1px solid #c0c4cc;padding:4px 10px;font-size:10pt;font-family:${FONT.replace(/"/g, "'")};`;
  // 바탕색은 칸마다 넣는다 (Office 는 줄(tr) 바탕색을 무시하는 경우가 있음)
  const cell = (html: string, style = "", bg = "#ffffff", attrs = "") =>
    `<td ${attrs} bgcolor="${bg}" style="${base}background:${bg};${style}">${html}</td>`;

  const title =
    `<tr>${cell(esc(L("투입계획서 전 차수 비교", "投入計画書 前回比較")), "font-size:16pt;font-weight:bold;color:#1f4e9c", "#ffffff", 'colspan="5"')}</tr>`;
  const pn =
    `<tr>${cell(
      `${esc(L("전 차수", "前回"))} : ${esc(prevPn)} &rarr; <span style="color:#1f4e9c">${esc(L("이번 차수", "今回"))} : ${esc(curPn)}</span>`,
      "font-size:11pt;font-weight:bold",
      "#ffffff",
      'colspan="5"'
    )}</tr>`;
  // 4개 결과: 한 칸에 색 글씨로 이어서 (칸 수가 5개라 4칸으로 나누면 폭이 들쭉날쭉해짐)
  const summary =
    `<tr>${cell(
      sections
        .map(
          (s) =>
            `<b>${esc(s.title)}</b> <b style="color:${s.same ? "#3a8c1c" : "#d03030"}">${esc(sectionResult(s))}</b>`
        )
        .join(" &nbsp;|&nbsp; "),
      "font-size:15pt;padding:8px 10px", // 결과 요약 줄은 크게 (2026-12-11 사용자 요청)
      sections.every((s) => s.same) ? "#f0f9eb" : "#fef0f0",
      'colspan="5"'
    )}</tr>`;

  const th = (t: string) => cell(esc(t), "color:#ffffff;font-weight:bold", "#1f4e9c");
  const head =
    `<tr>${th(L("구분", "区分"))}${th(L("항목", "項目"))}${th(L("전 차수", "前回") + " " + prevPn)}` +
    `${th(L("이번 차수", "今回") + " " + curPn)}${th(L("결과", "結果"))}</tr>`;

  const rows = orderedRows(sections)
    .map((r) => {
      const bg = r.same ? "#ffffff" : "#fde2e2";
      const v = r.same ? "color:#333333" : "color:#b00000;font-weight:bold";
      return (
        `<tr>${cell(esc(r.section), "color:#1f4e9c;font-weight:bold", bg)}` +
        `${cell(esc(r.label), "", bg)}${cell(esc(r.prev), v, bg)}${cell(esc(r.cur), v, bg)}` +
        `${cell(esc(rowResult(r)), `text-align:center;font-weight:bold;color:${r.same ? "#3a8c1c" : "#d03030"}`, bg)}</tr>`
      );
    })
    .join("");

  return `<table style="border-collapse:collapse" cellspacing="0">${title}${pn}${summary}${head}${rows}</table>`;
}

function buildCompareText(sections: CompareSection[], prevPn: string, curPn: string): string {
  const lines = [
    L("투입계획서 전 차수 비교", "投入計画書 前回比較"),
    `${L("전 차수", "前回")} : ${prevPn} -> ${L("이번 차수", "今回")} : ${curPn}`,
    sections.map((s) => `${s.title}: ${sectionResult(s)}`).join(" / "),
    "",
    [L("구분", "区分"), L("항목", "項目"), L("전 차수", "前回"), L("이번 차수", "今回"), L("결과", "結果")].join("\t"),
    ...orderedRows(sections).map((r) => [r.section, r.label, r.prev, r.cur, rowResult(r)].join("\t")),
  ];
  return lines.join("\n");
}

/**
 * 비교 결과를 클립보드에 복사 → 메일·엑셀·PPT 등에 붙여넣기.
 * - 브라우저가 허용하면(https 등) 그림 + 표를 함께 복사 ("image")
 * - 이 사이트는 http 라서 대부분 그림 복사가 막혀 있으므로, 서식 있는 표로 복사 ("table")
 */
export async function copyCompareResult(sections: CompareSection[], prevPn: string, curPn: string): Promise<"image" | "table" | "fail"> {
  const html = buildCompareHtml(sections, prevPn, curPn);
  const plain = buildCompareText(sections, prevPn, curPn);
  const CI = (window as any).ClipboardItem;
  if (window.isSecureContext && navigator.clipboard?.write && CI) {
    try {
      const png = await toBlob(drawCompareCanvas(sections, prevPn, curPn));
      const items: Record<string, Blob> = {
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      };
      if (png) items["image/png"] = png;
      await navigator.clipboard.write([new CI(items)]);
      return png ? "image" : "table";
    } catch (e) {
      console.warn("클립보드(그림) 복사 실패, 표로 복사합니다:", e);
    }
  }
  // http 화면: 선택 영역 복사 방식 (서식 있는 표 + 글)
  const box = document.createElement("div");
  box.innerHTML = html;
  box.style.position = "fixed";
  box.style.left = "-10000px";
  box.style.top = "0";
  document.body.appendChild(box);
  const onCopy = (e: ClipboardEvent) => {
    e.clipboardData?.setData("text/html", html);
    e.clipboardData?.setData("text/plain", plain);
    e.preventDefault();
  };
  document.addEventListener("copy", onCopy);
  try {
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    const ok = document.execCommand("copy");
    sel?.removeAllRanges();
    return ok ? "table" : "fail";
  } catch {
    return "fail";
  } finally {
    document.removeEventListener("copy", onCopy);
    box.remove();
  }
}

