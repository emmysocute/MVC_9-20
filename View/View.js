// หน้าแรกรับค่าเข้ามาก่อนส่งไปให้ module หาไอดีในระบบ
export function login(handler) {
  document.getElementById("btnlog").addEventListener("click", () => {
    handler(document.getElementById("txid").value.trim(),document.getElementById("supp").value.trim());
  });
}
// แสดงข้อความเตือน เมื่อเกิดข้้อผิดพลาด
export function showMsg(t) { 
  document.getElementById("msg").textContent = t || "";
}

// เป็นตัวแสดงผลของหน้าการแสดง project 
export function renderproject(rows) {
  const t = document.getElementById("table");
  if (!t) return;

  const fmt = n => Number(n || 0).toLocaleString('th-TH');
  const pct = p => {
    const target = Number(p.funding_target) || 0;
    const raised = Number(p.amount_raised) || 0;
    if (target <= 0) return 0;
    return Math.min(100, Math.round((raised / target) * 1000) / 10); // ปัดทศนิยม 1 ตำแหน่ง
  };

  const th = `
    <thead>
      <tr>
        <th>รหัส</th>
        <th>ชื่อโครงการ</th>
        <th>เป้าหมาย (บาท)</th>
        <th>วันสิ้นสุด</th>
        <th>ความคืบหน้า</th>
      </tr>
    </thead>`;

  const td = rows.map(p => {
    const per = pct(p);
    const color = per >= 100 ? '#10b981' : '#3b82f6'; // ครบเป้า=เขียว
    return `
      <tr>
        <td>${p.project_code}</td>
        <td>${p.project_name}</td>
        <td style="text-align:right">${fmt(p.funding_target)}</td>
        <td>${p.end_date}</td>
        <td style="min-width:220px">
          <div style="background:#eee;height:12px;border-radius:8px;overflow:hidden"
               aria-label="progress" role="progressbar"
               aria-valuemin="0" aria-valuemax="100" aria-valuenow="${per}">
            <div style="height:100%;width:${per}%;background:${color};transition:width .3s"></div>
          </div>
          <div style="font:12px/1.6 ui-monospace,monospace;color:#666">
            ${fmt(p.amount_raised)} / ${fmt(p.funding_target)} บาท (${per}%)
          </div>
        </td>
      </tr>
    `;
  }).join('');

  t.innerHTML = `
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse; width:100%;">
      ${th}
      <tbody>${td}</tbody>
    </table>
  `;
}

// หน้าสรุปผล
export function renderReport(sum) {
  const t = document.getElementById("table");
  console.log(sum)
  const row =`
    <tr>
      <td>${sum.success + sum.fail}</td>
      <td>${sum.success}</td>
      <td>${sum.fail}</td>
    </tr>`;
  t.innerHTML = `
    <thead><tr><th>Total</th><th>Success</th><th>Fail</th></tr></thead>
    <tbody>${row}</tbody>
  `;
}
