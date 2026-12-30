// Mức chuyển động người xem chọn: full (nhiều), some (vừa), off (tắt).
// Tải trước khi vẽ trang để không bị nháy. Chưa chọn thì theo cài đặt của máy.
(() => {
  const KEY = "tach-ben-chuyen-dong";
  const LEVELS = ["full", "some", "off"];
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let picked = null; // dùng khi trình duyệt chặn localStorage

  const apply = () => {
    try {
      picked = localStorage.getItem(KEY) ?? picked;
    } catch {}
    root.dataset.motion = LEVELS.includes(picked) ? picked : calm.matches ? "off" : "some";
    for (const i of document.querySelectorAll('[name="motion"]')) i.checked = i.value === root.dataset.motion;
    dispatchEvent(new Event("motion"));
  };

  root.classList.add("js");
  apply();
  calm.addEventListener("change", apply);
  addEventListener("storage", apply);
  addEventListener("pageshow", apply);
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelector("[data-pick-motion]")?.removeAttribute("data-wait");
  });
  document.addEventListener("change", (e) => {
    if (e.target.name !== "motion") return;
    picked = e.target.value;
    try {
      localStorage.setItem(KEY, picked);
    } catch {}
    apply();
  });
})();
