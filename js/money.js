// One simulated wallet. Legacy saves, clothing receipts and the gift API use
// dollars in the existing "coins" field. Travelling never rewrites that value.
// ECB reference rates, 11 December 2026: EUR 1 = USD 1.0820 = JPY 174.42.
// https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261211.pdf
export const RATE_DATE = '11 Dec 2026';
export const CURRENCIES = ['USD', 'EUR', 'JPY'];
const scale = { USD: 100, EUR: 100, JPY: 1 };
// Common integer units per cent / centime / yen at the rates above. E.g.
// 100 * 4718061 / 436050000 = 1.082. Never round a yen purchase to US cents.
const unit = { USD: 4360500, EUR: 4718061, JPY: 2705000 };
const dollar = unit.USD * scale.USD;
const ticks = usd => Math.round(usd * dollar);
const formats = {};
for (const code of CURRENCIES) {
  const locale = { USD: 'en-US', EUR: 'fr-FR', JPY: 'en-US' }[code];
  formats[code] = [0, code === 'JPY' ? 0 : 2].map(digits =>
    new Intl.NumberFormat(locale, { style: 'currency', currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits }));
}

export const currencyFor = id => id === 'paris' ? 'EUR' : id === 'kyoto' ? 'JPY' : 'USD';
export const inDollars = (amount, code) => Math.round(amount * scale[code]) * unit[code] / dollar;
export function localAmount(usd, code, round = Math.round) {
  return round(ticks(usd) / unit[code]) / scale[code];
}
export function formatLocal(amount, code) {
  return formats[code][Number(!Number.isInteger(amount))].format(amount);
}
export const displayUSD = (usd, code, round) => formatLocal(localAmount(usd, code, round), code);
// Only show spendable units. Fractional change stays in the wallet for travel.
export const available = (save, code) => displayUSD(save.coins || 0, code, Math.floor);
export function changeBalance(save, change) {
  const next = ticks(save.coins ?? 0) + ticks(change);
  if (!Number.isSafeInteger(next) || next < 0 || !Number.isFinite(change)) return false;
  save.coins = next / dollar;
  save.walletAt = Math.max(Date.now(), (save.walletAt || 0) + 1);
  return true;
}
// A purchase must survive a merge with an older, larger balance. For two
// unversioned legacy saves, preserve the original higher-balance rule.
export function mergeWallet(a, b) {
  const ta = a.walletAt || 0, tb = b.walletAt || 0;
  // Combining a guest and an existing profile should never replace a larger
  // account balance with a starting wallet from a different player.
  if (ta === tb || a.sid !== b.sid) return { coins: Math.max(a.coins || 0, b.coins || 0), walletAt: Math.max(ta, tb) };
  const latest = ta > tb ? a : b;
  return { coins: latest.coins, walletAt: latest.walletAt };
}

// A returned garment must not reappear from a stale cloud receipt. Keep
// only the latest refund stamp per item. A later repurchase has a new stamp.
export function mergeReceipts(a, b, save) {
  const refunds = { ...a.wearRefunds };
  for (const [key, stamp] of Object.entries(b.wearRefunds || {})) refunds[key] = Math.max(refunds[key] || 0, stamp);
  const items = new Map();
  for (const receipt of [...(a.closet || []), ...(b.closet || [])]) {
    if (!receipt || (refunds[receipt.key] && refunds[receipt.key] >= (receipt.paidAt || 0))) continue;
    const old = items.get(receipt.key);
    if (!old || (receipt.paidAt || 0) > (old.paidAt || 0)) items.set(receipt.key, receipt);
  }
  if (a.closet || b.closet) save.closet = [...items.values()];
  if (Object.keys(refunds).length) {
    save.wearRefunds = refunds;
    for (const [slot,key] of Object.entries(save.wear || {})) {
      if (refunds[key] && !items.has(key)) delete save.wear[slot];
    }
  }
}

// Published standard adult prices. The prompt and debit use the same entry.
// https://www.bigbluebus.com/Fares/Fare-Information.aspx (TAP / mobile)
// https://www.sfmta.com/fares/cable-car-single-ride
// https://www.skystarwheel.com/tickets/ (wheel and Pier 39 carousel)
// https://feverup.com/m/134204 (Blue & Gold Fleet, Pier 41, one hour)
// https://www.caytonmuseum.org/admissions (walk-in and twilight)
export const USD_PRICES = Object.freeze({
  bus: 1.25, cable: 9, wheel: 19, carousel: 9, cruise: 39, cayton: 18, twilight: 12
});

// Quoted in yen. Other Kyoto activities carry their own estimated local prices.
export const KYOTO_PRICES = Object.freeze({
  'yasaka-sanpai': 5, // chosen offering, not an admission charge
  'kiyomizu-stage': 500, // https://www.keihan.co.jp/visiting/spot/detail/055.html
  'kimono-walk': 5280, // standard before promotions, https://www.en-kyoto.yumeyakata.com/kimono-rental-plan/kimono/
  'arashiyama-rickshaw': 4000, // 1 adult, 12 minutes, https://www.ebisuya.com/en/branch/arashiyama/
  'arashiyama-monkey-park': 800, // https://www.kyoto-kankou.or.jp/info_search/3412
  'arashiyama-yoshimura-soba': 2540, // https://yoshimura-gr.com/arashiyama/menu/
  'tenryuji-shoes-off': 800, // garden + buildings, https://www.tenryuji.com/en/visit/index.html
  'kyoto-city-bus': 230 // https://www2.city.kyoto.lg.jp/kotsu/webguide/en/fare/fare_bus.html
});

// Local reference fares for the phone. These are informational, including
// places where the player can explore for free.
// https://www.toureiffel.paris/fr/tarifs-janv-2026-en
export function cityPrices(city) {
  switch (city) {
    case 'paris': return [['Eiffel Tower · stairs to level 2', 14.80], ['Lift to level 2', 23.50], ['Lift to summit', 36.70]];
    case 'kyoto': return [['City bus · flat fare', KYOTO_PRICES['kyoto-city-bus']], ['Kiyomizu-dera', KYOTO_PRICES['kiyomizu-stage']], ['Tenryū-ji · garden & halls', KYOTO_PRICES['tenryuji-shoes-off']]];
    // https://zoo.sandiegozoo.org/tickets and https://zoo.sandiegozoo.org/parking
    case 'zoo': return [['Zoo · one day, any day', 78], ['Online value day', 73], ['Daily parking', 16]];
    // https://www.getty.edu/visit/center/faqs/
    case 'getty': return [['Museum entry', 0], ['Standard parking', 25], ['Parking after 3 pm', 15]];
    // https://www.parks.ca.gov/?page_id=643
    case 'hb': return [['State beach · car', 15], ['Weekends, May–Sep', 20]];
    // https://disneyland.disney.go.com/admission/
    case 'disney': return [['One day · lowest tier', 104], ['One day · highest tier', 224]];
    case 'sf': return [['Cable car', USD_PRICES.cable], ['SkyStar Wheel', USD_PRICES.wheel], ['Pier 39 carousel', USD_PRICES.carousel]];
    case 'sm': return [['Big Blue Bus · TAP', USD_PRICES.bus], ['Cayton · walk-in', USD_PRICES.cayton], ['Cayton · after 4 pm', USD_PRICES.twilight]];
    default: return [];
  }
}

// Café Gustave uses its evening menu on weekends and public holidays.
// https://calendrier.api.gouv.fr/jours-feries/metropole.json
const parisHolidays = new Set([
  '01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25',
  '2026-04-06','2026-05-14','2026-05-25','2027-03-29','2027-05-06','2027-05-17',
  '2028-04-17','2028-05-25','2028-06-05','2029-04-02','2029-05-10','2029-05-21',
  '2030-04-22','2030-05-30','2030-06-10','2031-04-14','2031-05-22','2031-06-02'
]);
export function parisDayMenu(now = new Date(), hourOverride = null) {
  const parts = new Intl.DateTimeFormat('en-US',{ timeZone:'Europe/Paris', year:'numeric', month:'2-digit',
    day:'2-digit', weekday:'short', hour:'2-digit', hourCycle:'h23' }).formatToParts(now);
  const p = Object.fromEntries(parts.map(({type,value}) => [type,value]));
  const md = p.month + '-' + p.day;
  return (hourOverride ?? +p.hour) < 18 && !['Sat','Sun'].includes(p.weekday) &&
    !parisHolidays.has(md) && !parisHolidays.has(p.year + '-' + md);
}

// The fixed price on the card is also the debit and the refundable receipt.
// Catalog prices default to USD. A local menu is already denominated in the
// shop's own currency. Only generic imports require conversion and rounding.
// Santa Monica effective 1 Oct 2026: https://cdtfa.ca.gov/formspubs/L1037.pdf
// Mandatory restaurant charges: https://cdtfa.ca.gov/formspubs/pub115/
export function menuPrice(item, city, hour = 12, parisDay = false) {
  const code = currencyFor(city);
  const base = parisDay && item.day != null ? item.day :
    hour < 15.5 && item.lunch != null ? item.lunch : item.p;
  const source = item.ccy || 'USD', same = source === code;
  const local = same ? base : localAmount(inDollars(base, source), code);
  const listed = same && !!item.listed;
  const cents = Math.round(local * scale[code]);
  const fee = Math.round(cents * (item.fee || 0) / 100);
  const tax = city === 'sm' && listed ? Math.round((cents + fee) * 1125 / 10000) : 0;
  const total = (cents + fee + tax) / scale[code];
  const parts = [formatLocal(local, code)];
  if (fee) parts.push(formatLocal(fee / 100, code) + ' fee');
  if (tax) parts.push(formatLocal(tax / 100, code) + ' tax');
  return {
    usd: inDollars(total, code),
    label: (listed ? '' : '≈') + formatLocal(total, code),
    detail: parts.length > 1 ? parts.join(' + ') : ''
  };
}
