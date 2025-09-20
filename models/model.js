let cache = null;

// โหลดข้อมูลดิบจากไฟล์
export async function loadData() {
  if (!cache) {
    const res = await fetch("../models/data.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    cache = await res.json(); 
  }
  return cache;
}

// หา  User id 
export async function findByuserid(id) {
  const all = await loadData();
  const rx = /^[1-9]{3}$/;
  if (!rx.test(String(id))) return null;
  return (all.user ?? []).find(u => String(u.user_code).trim() === String(id)) || null;
}

//  เก็บข้อมูลที่อัพเดตไว้
function applySupportPatch(all) {
  try {
    const raw = sessionStorage.getItem("supportPatch");
    if (!raw) return;
    const patch = JSON.parse(raw); 
    const u = (all.user ?? []).find(x => String(x.user_code) === String(patch.user_code));
    if (u) {
      if (Number.isFinite(Number(patch.support))) u.support = Number(patch.support);
      if (patch.reward_code != null) u.reward_code = patch.reward_code; 
    }
  } catch {}
}

// คำนวณยอดระดม + ตัดสิน success/fail
async function calcu() {
  const all = await loadData();

  applySupportPatch(all);

  const byCode = new Map((all.projects ?? []).map(p => [String(p.project_code), { ...p }]));

  const byReward = new Map((all.rewards ?? []).map(r => [String(r.reward_code), { ...r }]));

  // รวมยอด + set status
  for (const u of (all.user ?? [])) {
    const code = String(u.project_code).trim();
    const p = byCode.get(code);
    if (!p) continue;

    const amt = Number(u.support);
    if (!Number.isFinite(amt) || amt <= 0) { u.status = "fail"; continue; }

    // ตรวจขั้นต่ำตามรางวัล 
    let ok = true;
    if (u.reward_code) {
      const rw = byReward.get(String(u.reward_code));
      if (rw && Number.isFinite(Number(rw.min_support))) {
        ok = amt >= Number(rw.min_support);
      }
    }
    u.status = ok ? "success" : "fail";

    // บวกยอดให้โปรเจกต์
    p.amount_raised = Number(p.amount_raised || 0) + amt;
  }

  return { ...all, projects: Array.from(byCode.values()) };
}

// ส่งโปรเจกต์ให้ View ใช้ render
export async function getProject() {
  const all = await calcu();
  return all.projects;
}

// สรุปจำนวน success/fail
export async function sumary() {
  const all = await calcu();
  const sum = { success: 0, fail: 0 };
  (all.user ?? []).forEach(d => {
    const s = String(d.status || "").trim().toLowerCase();
    sum[s === "success" ? "success" : "fail"]++;
  });
  return sum;
}
