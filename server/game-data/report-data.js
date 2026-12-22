// File: server/game-data/report-data.js
// game-data/report-data.js — catalog of reasons a player can file a report
// with (profile-peek popup, see routes/players.js POST /:id/report). Kept as
// a flat list of {key,label} rather than free text so the admin console can
// group/count them reliably (routes/admin.js GET /reports/:targetId
// reasonCounts) — free text would make that grouping useless.
const REPORT_REASONS = [
  { key: 'cheating', label: 'โกง / ใช้บั๊กเอาเปรียบ' },
  { key: 'abusive_name', label: 'ชื่อผู้เล่นไม่เหมาะสม' },
  { key: 'harassment', label: 'คุกคาม / หยาบคาย / ก่อกวน' },
  { key: 'scam', label: 'หลอกลวง / โกงไอเทม-เงิน' },
  { key: 'guild_abuse', label: 'หัวหน้า/เจ้าหน้าที่กิลด์ใช้อำนาจในทางที่ผิด' },
  { key: 'impersonation', label: 'ปลอมเป็นแอดมิน/ผู้อื่น' },
  { key: 'other', label: 'อื่นๆ' },
];

function findReportReason(key) {
  return REPORT_REASONS.find((r) => r.key === key);
}

module.exports = { REPORT_REASONS, findReportReason };
