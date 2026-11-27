/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node script */
// Renders the fictional sample-case evidence images into public/sample/.
// Usage: node scripts/make-sample.cjs   (requires Playwright + Chromium; set NODE_PATH if installed globally)
// Every person, company and address here is invented. Phone numbers use the
// 555-01xx fictional range and emails use example.com / .example domains.
const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");
const path = require("node:path");

const out = path.resolve("public/sample");
mkdirSync(out, { recursive: true });

const watermark = `<div style="position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;overflow:hidden">
<div style="transform:rotate(-24deg);font:800 54px/1 Arial;color:rgba(200,40,40,.13);letter-spacing:5px;white-space:nowrap">FICTIONAL SAMPLE</div></div>`;

const base = (body, bg = "#fff") => `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;background:${bg};font-family:Georgia,serif;color:#111}
</style></head><body><div id="doc" style="position:relative;display:inline-block">${body}${watermark}</div></body></html>`;

const docs = {
  "01-lease.png": base(`<div style="padding:56px 64px;width:900px;font-size:17px;line-height:1.55">
<div style="display:flex;justify-content:space-between;font-size:13px;color:#555"><span>Harbor Point Rentals LLC — Residential Lease Agreement</span><span>Page 3 of 9</span></div>
<h2 style="font-size:20px;margin:28px 0 8px">4. TERM</h2>
<p>The term of this Lease begins on September 1, 2025 and ends on August 31, 2026 (the "Term").</p>
<h2 style="font-size:20px;margin:22px 0 8px">5. RENT</h2>
<p>Tenant shall pay monthly rent of $2,150.00, due on the first day of each month.</p>
<h2 style="font-size:20px;margin:22px 0 8px">6. SECURITY DEPOSIT</h2>
<p>Upon execution of this Lease, Tenant shall deposit with Landlord the sum of <b>$1,800.00</b> as a security deposit. Landlord may use the security deposit only as permitted by California Civil Code Section 1950.5. Within 21 days after Tenant vacates the Premises, Landlord shall furnish Tenant an itemized statement and return any remaining portion of the deposit.</p>
<h2 style="font-size:20px;margin:22px 0 8px">7. PREMISES</h2>
<p>1180 Marrow Lane, Apartment 3B, Oakland, California 94610.</p>
<div style="margin-top:46px;display:flex;gap:60px;font-size:15px">
<div>Tenant: <i style="font-family:'Brush Script MT',cursive;font-size:26px">Maya Okafor</i><br/>Date: 08/20/2025</div>
<div>Landlord/Agent: <i style="font-family:'Brush Script MT',cursive;font-size:26px">Dana Whitfield</i><br/>Harbor Point Rentals LLC · 08/20/2025</div></div></div>`),

  "02-deposit-receipt.png": base(`<div style="padding:48px;width:760px;font-family:Arial,sans-serif">
<div style="border:2px solid #222;padding:28px 32px">
<div style="display:flex;justify-content:space-between;align-items:flex-start">
<div><div style="font-size:22px;font-weight:700">Harbor Point Rentals LLC</div><div style="font-size:13px;color:#555">410 Embarcadero West, Suite 12 · Oakland, CA 94607 · (510) 555-0142</div></div>
<div style="text-align:right"><div style="font-size:20px;font-weight:700;letter-spacing:2px">RECEIPT</div><div style="font-size:13px">No. HP-55821</div></div></div>
<table style="width:100%;margin-top:26px;font-size:16px;border-collapse:collapse">
<tr><td style="padding:6px 0;color:#555">Date</td><td>August 25, 2025</td></tr>
<tr><td style="padding:6px 0;color:#555">Received from</td><td>Maya Okafor</td></tr>
<tr><td style="padding:6px 0;color:#555">Property</td><td>1180 Marrow Lane, Apt 3B, Oakland CA 94610</td></tr>
<tr><td style="padding:6px 0;color:#555">Payment method</td><td>Bank transfer</td></tr></table>
<table style="width:100%;margin-top:18px;font-size:16px;border-collapse:collapse;border-top:1px solid #222">
<tr><td style="padding:10px 0">Security Deposit</td><td style="text-align:right">$1,800.00</td></tr>
<tr style="font-weight:700;border-top:1px solid #222"><td style="padding:10px 0">TOTAL PAID</td><td style="text-align:right">$1,800.00</td></tr></table>
<div style="margin-top:22px;display:inline-block;border:3px solid #1d7a3a;color:#1d7a3a;font-weight:800;padding:4px 14px;transform:rotate(-4deg);font-size:22px">PAID</div>
<div style="font-size:12px;color:#555;margin-top:14px">Received by: D. Whitfield, Property Manager</div></div></div>`),

  "03-move-in-checklist.png": base(`<div style="padding:44px 52px;width:920px;font-family:Arial,sans-serif;font-size:15px">
<div style="font-size:22px;font-weight:700">MOVE-IN / MOVE-OUT INSPECTION CHECKLIST</div>
<div style="color:#444;margin-top:4px">Harbor Point Rentals LLC · Unit: 1180 Marrow Lane, Apt 3B · Move-in date: 09/01/2025</div>
<table style="width:100%;margin-top:20px;border-collapse:collapse">
<tr style="background:#eee"><th style="text-align:left;padding:8px;border:1px solid #999">Area / Item</th><th style="padding:8px;border:1px solid #999">Condition at move-in</th><th style="padding:8px;border:1px solid #999">Notes</th></tr>
${[
  ["Living room — walls", "Fair", "Several nail holes above sofa wall"],
  ["Living room — floor", "Good", "—"],
  ["Kitchen — appliances", "Good", "Oven clean"],
  ["Bedroom — carpet", "Fair", "Stained near closet (approx. 2 ft), worn in walkway"],
  ["Bedroom — walls", "Fair", "Scuffs by door; paint faded"],
  ["Bathroom", "Good", "Grout discolored"],
  ["Keys issued", "—", "2 unit keys, 1 mailbox key"],
]
  .map(([a, b, c]) => `<tr><td style="padding:8px;border:1px solid #999">${a}</td><td style="padding:8px;border:1px solid #999;text-align:center">${b}</td><td style="padding:8px;border:1px solid #999;font-family:'Comic Sans MS',cursive;color:#1a3a8a">${c}</td></tr>`)
  .join("")}
</table>
<div style="margin-top:26px;display:flex;gap:70px">
<div>Tenant signature: <span style="font-family:'Brush Script MT',cursive;font-size:24px">Maya Okafor</span> &nbsp; 09/01/2025</div>
<div>Agent: <span style="font-family:'Brush Script MT',cursive;font-size:24px">D. Whitfield</span> &nbsp; 09/01/2025</div></div></div>`, "#fbfaf6"),

  "04-texts-move-out.png": base(`<div style="width:430px;padding:18px 14px 26px;font-family:-apple-system,Segoe UI,Arial,sans-serif;background:#f4f4f6">
<div style="text-align:center;padding:8px 0 14px;border-bottom:1px solid #ddd"><div style="width:44px;height:44px;border-radius:50%;background:#9aa4b2;margin:0 auto;color:#fff;font:600 18px/44px Arial">DW</div><div style="font-size:13px;margin-top:4px">Dana Whitfield (Harbor Point)</div><div style="font-size:11px;color:#777">(510) 555-0142</div></div>
${[
  ["d", "Mon, Aug 31, 2026 · 4:12 PM"],
  ["me", "Hi Dana — I've moved out today and dropped both keys in the office drop box. My new address for the deposit is 4417 Alder St, Apt 2, Oakland CA 94609."],
  ["them", "Got it, thanks Maya. We'll do the walkthrough this week."],
  ["d", "Thu, Sep 24, 2026 · 10:03 AM"],
  ["me", "Hi Dana, it's been over three weeks since I moved out. When will I get my deposit back?"],
  ["d", "Wed, Sep 30, 2026 · 6:41 PM"],
  ["me", "Following up again on my $1,800 security deposit. Please send it to 4417 Alder St, Apt 2."],
]
  .map(([w, t]) =>
    w === "d"
      ? `<div style="text-align:center;font-size:11px;color:#888;margin:14px 0 6px">${t}</div>`
      : `<div style="display:flex;justify-content:${w === "me" ? "flex-end" : "flex-start"};margin:5px 0"><div style="max-width:78%;padding:9px 13px;border-radius:18px;font-size:15px;line-height:1.35;background:${w === "me" ? "#2f6fdf" : "#e4e4e9"};color:${w === "me" ? "#fff" : "#111"}">${t}</div></div>`,
  )
  .join("")}
<div style="text-align:right;font-size:11px;color:#888;margin-top:2px">Delivered</div></div>`, "#f4f4f6"),

  "05-itemized-statement.png": base(`<div style="width:860px;padding:30px 40px;font-family:Arial,sans-serif;font-size:15px">
<div style="border-bottom:1px solid #ddd;padding-bottom:12px">
<div style="font-size:20px;font-weight:600">Security deposit disposition — 1180 Marrow Ln #3B</div>
<div style="margin-top:8px;color:#444">From: Dana Whitfield &lt;dana@harborpoint.example&gt;</div>
<div style="color:#444">To: Maya Okafor &lt;maya.okafor@example.com&gt;</div>
<div style="color:#444">Date: Fri, Oct 2, 2026, 3:18 PM</div></div>
<p style="margin-top:18px">Hi Maya,</p>
<p>Following our inspection of the unit after your move-out, please see the itemized statement of deductions from your security deposit below.</p>
<table style="width:100%;border-collapse:collapse;margin-top:10px">
<tr style="background:#f1f1f1"><th style="text-align:left;padding:8px;border:1px solid #ccc">Item</th><th style="text-align:right;padding:8px;border:1px solid #ccc">Amount</th></tr>
<tr><td style="padding:8px;border:1px solid #ccc">Bedroom carpet replacement (stained)</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$950.00</td></tr>
<tr><td style="padding:8px;border:1px solid #ccc">Interior repaint — living room and bedroom</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$400.00</td></tr>
<tr><td style="padding:8px;border:1px solid #ccc">Professional cleaning</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$300.00</td></tr>
<tr><td style="padding:8px;border:1px solid #ccc">Lock rekey</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$150.00</td></tr>
<tr style="font-weight:700"><td style="padding:8px;border:1px solid #ccc">Total deductions</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$1,800.00</td></tr>
<tr><td style="padding:8px;border:1px solid #ccc">Security deposit held</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$1,800.00</td></tr>
<tr style="font-weight:700"><td style="padding:8px;border:1px solid #ccc">Refund due to tenant</td><td style="text-align:right;padding:8px;border:1px solid #ccc">$0.00</td></tr></table>
<p style="margin-top:16px">Receipts are available upon request.</p>
<p>Regards,<br/>Dana Whitfield<br/>Property Manager, Harbor Point Rentals LLC</p></div>`),
};

(async () => {
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1.5 });
for (const [name, html] of Object.entries(docs)) {
  await page.setContent(html);
  const body = await page.$("#doc");
  await body.screenshot({ path: path.join(out, name) });
  console.log("wrote", name);
}
await browser.close();
})();
