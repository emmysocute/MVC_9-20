// controller.js
import { findByuserid, getProject, sumary } from "../models/model.js"
import { login, showMsg, renderproject, renderReport } from "../View/View.js"

export class controller {
  // หน้า Login
  initindex() {
    login(async (id, support) => {
      try {
        const d = await findByuserid(id);
        if (!d) { showMsg("ไม่พบข้อมูล"); return; }

        // เก็บ patch ไว้ใน sessionStorage (ข้ามหน้าได้)
        sessionStorage.setItem(
          "supportPatch",
          JSON.stringify({
            user_code: d.user_code,
            support: Number(support) || 0,
            reward_code: d.reward_code ?? null
          })
        );

        // ไปหน้าแสดงโปรเจกต์
        location.href = `./mainproject.html?userid=${encodeURIComponent(d.user_code)}`;
      } catch (e) {
        showMsg(e.message || "เกิดข้อผิดพลาด");
      }
    });
  }

  // หน้า main: render ตารางโปรเจกต์ (คำนวณใหม่หลัง apply patch)
  async initmain() {
    const projects = await getProject();
    renderproject(projects); 
  }

  // หน้า report: สรุป success/fail
  async initreport() {
    const sum = await sumary();
    renderReport(sum);
  }
}
