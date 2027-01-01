import { test } from "node:test";
import assert from "node:assert/strict";
import { TAG_STYLES, TAG_WIDTH, serviceNumber, stampLines, tagStyle, unitAbbreviation, type TagMember } from "@/lib/dogtags";

const member: TagMember = {
  name: "John A. Smith",
  fileNumber: 1,
  rank: "Sergeant",
  unit: "1st Infantry Division",
  bloodGroup: "O+",
  enlisted: new Date("1943-05-01T00:00:00Z")
};

test("tagStyle takes the nearest unit up the chain that has a style", () => {
  assert.equal(tagStyle([{ tag_style: null }, { tag_style: "de" }, { tag_style: "uk" }]), "de");
  assert.equal(tagStyle([{ tag_style: "su" }, { tag_style: "de" }]), "su");
  // Unknown values are skipped, not trusted.
  assert.equal(tagStyle([{ tag_style: "xx" }, { tag_style: "jp" }]), "jp");
});

test("tagStyle falls back to US, or to the fallback given", () => {
  assert.equal(tagStyle([]), "us");
  assert.equal(tagStyle([{ tag_style: null }, { tag_style: null }]), "us");
  assert.equal(tagStyle([{ tag_style: null }], "uk"), "uk");
});

test("US M1940: four lines, number with tetanus year and blood type on line two", () => {
  const lines = stampLines("us", member);
  assert.deepEqual(lines, ["JOHN A. SMITH", "00000001 T43 O+", "SERGEANT", "1ST INF DIV"]);
});

test("US tags still have four lines with nothing optional set", () => {
  const lines = stampLines("us", { name: "Ann", fileNumber: 42 });
  assert.equal(lines.length, 4);
  assert.match(lines[1], /^00000042 T\d\d$/);
});

test("German Erkennungsmarke: both halves stamped identically", () => {
  const lines = stampLines("de", member);
  assert.equal(lines.length % 2, 0);
  const half = lines.length / 2;
  assert.deepEqual(lines.slice(0, half), lines.slice(half));
  assert.deepEqual(lines.slice(0, half), ["1.INF.DIV", "1", "0+"]);
});

test("German halves stay identical without a blood group", () => {
  const lines = stampLines("de", { ...member, bloodGroup: null });
  assert.deepEqual(lines.slice(0, lines.length / 2), lines.slice(lines.length / 2));
  assert.ok(lines.length >= 4);
});

test("every style gives uppercase lines no wider than its tag", () => {
  const long: TagMember = {
    name: "Bartholomew Maximilian Featherstonehaugh-Cholmondeley",
    fileNumber: 987654,
    rank: "Generalfeldmarschall of the Combined Armies",
    unit: "502nd Parachute Infantry Regiment Headquarters Company",
    bloodGroup: "AB-",
    enlisted: new Date("2026-01-01T00:00:00Z")
  };
  for (const style of TAG_STYLES) {
    for (const m of [member, long, { name: "Zoë Ł'Ünïcödé 🎖️", fileNumber: 3 }]) {
      const lines = stampLines(style, m);
      assert.ok(lines.length > 0, style);
      for (const l of lines) {
        assert.ok(l.length <= TAG_WIDTH[style], `${style}: "${l}" is ${l.length} wide`);
        assert.equal(l, l.toUpperCase(), style);
        assert.match(l, /^[A-Z0-9 .,'\/\-+:#]*$/, `${style}: "${l}" has characters a tag can't take`);
      }
    }
  }
});

test("religion is never stamped, whatever the member record holds", () => {
  const devout = { ...member, religion: "Catholic", faith: "Hebrew", religionCode: "P" } as TagMember;
  for (const style of TAG_STYLES) {
    const text = stampLines(style, devout).join(" | ");
    for (const word of ["CATHOLIC", "HEBREW", "PROTESTANT", "C OF E", "RELIGION"]) {
      assert.ok(!text.includes(word), `${style} shows ${word}`);
    }
    // The US religion letter sat at the end of line five; there is no line five here.
    if (style === "us") assert.equal(stampLines(style, devout).length, 4);
  }
});

test("the faction is never stamped on any style, whatever the member record holds", () => {
  const allied = { ...member, faction: "Allied Powers", alliance: "Allied Powers" } as TagMember;
  for (const style of TAG_STYLES) {
    const text = stampLines(style, allied).join(" | ");
    assert.ok(!text.includes("ALLIED"), `${style} stamps the faction: ${text}`);
  }
});

test("service numbers come from the file number, formatted per style", () => {
  assert.equal(serviceNumber("us", 1), "00000001");
  assert.equal(serviceNumber("uk", 1), "0000001");
  assert.equal(serviceNumber("de", 1), "1");
  assert.equal(serviceNumber("su", 12), "000012");
  assert.equal(serviceNumber("jp", 12), "12");
});

test("unit names shorten the way they were stamped", () => {
  assert.equal(unitAbbreviation("1st Infantry Division", "us"), "1ST INF DIV");
  assert.equal(unitAbbreviation("101st Airborne Division", "us"), "101ST ABN DIV");
  assert.equal(unitAbbreviation("1st Infantry Division", "de"), "1.INF.DIV");
  assert.equal(unitAbbreviation("2nd Panzer Regiment", "de"), "2.PZ.REGT");
  assert.equal(unitAbbreviation(null, "us"), "");
});
