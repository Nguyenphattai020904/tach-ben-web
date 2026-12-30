// Vẽ mặt trăng đúng phần sáng của đêm đó, dùng cho lịch trăng. sang: 0 tới 1, lia: dưới 180 là trăng đang tròn dần.
export function trangSvg(sang, lia, lop = "") {
  const e = 1 - 2 * sang;
  const r = 10;
  const quet = e > 0 ? 0 : 1; // trăng khuyết thì mép trong lõm vô, trăng gần tròn thì phồng ra
  const lat = lia > 180 ? ' transform="scale(-1 1)"' : "";
  return `<svg class="trang ${lop}" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="${r}" class="toi"/><path${lat} class="sang" d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${(Math.abs(e) * r).toFixed(2)} ${r} 0 0 ${quet} 0 ${-r}Z"/></svg>`;
}
