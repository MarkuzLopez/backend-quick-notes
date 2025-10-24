
/* -------------------------
   Util: parse refresh expiry to ms (very simple)
   e.g. '7d' -> 7*24*3600*1000, '15m' -> 15*60*1000
   -------------------------*/

async function parseRefreshExpiryToMs(s) {
  if (!s) return 7 * 24 * 3600 * 1000;
  const re = /^(\d+)([smhd])$/;
  const m = s.match(re);
  if (!m) return 7 * 24 * 3600 * 1000;
  const n = Number(m[1]);
  const unit = m[2];
  switch (unit) {
    case 's': return n * 1000;
    case 'm': return n * 60 * 1000;
    case 'h': return n * 60 * 60 * 1000;
    case 'd': return n * 24 * 60 * 60 * 1000;
    default: return 7 * 24 * 3600 * 1000;
  }
}

module.exports = {
    parseRefreshExpiryToMs
}