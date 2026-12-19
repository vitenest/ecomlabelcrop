import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectLabel } from '../src/lib/detect.ts';

const WIDTH = 600;
const HEIGHT = 850;

/** A page with outlined boxes, given as [left, top, right, bottom]. */
function pageWith(...boxes) {
  const data = new Uint8Array(WIDTH * HEIGHT);
  for (const [left, top, right, bottom] of boxes) {
    for (let x = left; x <= right; x++) data[top * WIDTH + x] = data[bottom * WIDTH + x] = 1;
    for (let y = top; y <= bottom; y++) data[y * WIDTH + left] = data[y * WIDTH + right] = 1;
  }
  return { data, width: WIDTH, height: HEIGHT };
}
const words = (text, x, top) => ({ text, x, top, height: 10 });

function rows(result) {
  assert.equal(result.kind, 'label');
  return [Math.round(result.box.y * HEIGHT), Math.round((result.box.y + result.box.height) * HEIGHT)];
}

test('cuts above the invoice title, also when the title is split and has a logo beside it', () => {
  const ink = pageWith([190, 20, 410, 380], [30, 400, 570, 401], [30, 412, 60, 440], [30, 450, 570, 800]);
  const [top, bottom] = rows(detectLabel(ink, [words('Ship to', 200, 40), words('INVOICE', 300, 425), words('TAX', 270, 425)], true, true));
  assert.ok(top >= 17 && top <= 20, `top ${top}`);
  assert.ok(bottom >= 381 && bottom <= 384, `bottom ${bottom}, so the cut line and logo must be gone`);
});

test('cuts at the title when label and invoice share one box', () => {
  const ink = pageWith([20, 20, 580, 800]);
  const [, bottom] = rows(detectLabel(ink, [words('TAX INVOICE Original For Recipient', 200, 400)], true, true));
  assert.ok(bottom >= 395 && bottom <= 400, `bottom ${bottom}`);
});

test('leaves out a page that only holds an invoice', () => {
  const ink = pageWith([30, 20, 100, 50], [30, 80, 570, 800]);
  assert.equal(detectLabel(ink, [words('Tax Invoice/Bill of Supply/Cash Memo', 300, 24)], true, true).kind, 'invoice');
  assert.equal(detectLabel(ink, [words('Tax Invoice/Bill of Supply/Cash Memo', 300, 24)], true, false).kind, 'label');
});

test('keeps a whole label page, halves a scanned sheet and skips an empty page', () => {
  const ink = pageWith([20, 20, 580, 800]);
  assert.ok(rows(detectLabel(ink, [words('Ship to', 40, 40)], true, true))[1] > 795);
  assert.ok(rows(detectLabel(ink, [], true, true))[1] <= 425);
  assert.ok(rows(detectLabel(ink, [], false, true))[1] > 795);
  assert.equal(detectLabel(pageWith(), [], true, true).kind, 'blank');
});
