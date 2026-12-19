/* Languages, currencies and regional formats for Dwers. */
window.Loc = (() => {
  const LANGS = [
    ['en', 'English'], ['ar', 'العربية'], ['ur', 'اردو'], ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['es', 'Español'], ['fr', 'Français'],
    ['pt', 'Português'], ['de', 'Deutsch'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['zh', '中文'], ['fa', 'فارسی']
  ];
  const SUPPORTED = new Set(LANGS.map(l => l[0]));
  const RTL = new Set(['ar', 'ur', 'fa', 'he']);
  const RC = {};
  ('AD:EUR AE:AED AF:AFN AL:ALL AM:AMD AO:AOA AR:ARS AT:EUR AU:AUD AZ:AZN BA:BAM BD:BDT BE:EUR BG:BGN BH:BHD BI:BIF BJ:XOF BN:BND BO:BOB BR:BRL BS:BSD BT:BTN BW:BWP BY:BYN BZ:BZD ' +
   'CA:CAD CD:CDF CF:XAF CG:XAF CH:CHF CI:XOF CL:CLP CM:XAF CN:CNY CO:COP CR:CRC CU:CUP CV:CVE CY:EUR CZ:CZK DE:EUR DJ:DJF DK:DKK DO:DOP DZ:DZD EC:USD EE:EUR EG:EGP ER:ERN ES:EUR ET:ETB ' +
   'FI:EUR FJ:FJD FR:EUR GA:XAF GB:GBP GE:GEL GH:GHS GM:GMD GN:GNF GR:EUR GT:GTQ GY:GYD HK:HKD HN:HNL HR:EUR HT:HTG HU:HUF ID:IDR IE:EUR IL:ILS IN:INR IQ:IQD IR:IRR IS:ISK IT:EUR ' +
   'JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KR:KRW KW:KWD KZ:KZT LA:LAK LB:LBP LK:LKR LR:LRD LS:LSL LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MD:MDL ME:EUR MG:MGA MK:MKD ML:XOF MM:MMK ' +
   'MN:MNT MO:MOP MR:MRU MT:EUR MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD NE:XOF NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NZ:NZD OM:OMR PA:PAB PE:PEN PG:PGK PH:PHP PK:PKR PL:PLN ' +
   'PR:USD PS:ILS PT:EUR PY:PYG QA:QAR RO:RON RS:RSD RU:RUB RW:RWF SA:SAR SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SI:EUR SK:EUR SL:SLE SN:XOF SO:SOS SR:SRD SS:SSP SV:USD SY:SYP SZ:SZL ' +
   'TD:XAF TG:XOF TH:THB TJ:TJS TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TW:TWD TZ:TZS UA:UAH UG:UGX US:USD UY:UYU UZ:UZS VE:VES VN:VND YE:YER ZA:ZAR ZM:ZMW ZW:USD')
    .split(' ').forEach(p => { const [r, c] = p.split(':'); RC[r] = c; });
  const TZ = { 'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM',
    'Europe/London': 'GB', 'Europe/Istanbul': 'TR', 'Asia/Jakarta': 'ID', 'Asia/Kathmandu': 'NP', 'Asia/Colombo': 'LK', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Cairo': 'EG', 'Africa/Johannesburg': 'ZA',
    'Asia/Manila': 'PH', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Singapore': 'SG', 'Asia/Tokyo': 'JP', 'Asia/Shanghai': 'CN', 'Asia/Tehran': 'IR', 'Asia/Kabul': 'AF', 'Europe/Moscow': 'RU', 'America/Sao_Paulo': 'BR',
    'America/Mexico_City': 'MX', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'Pacific/Auckland': 'NZ', 'Asia/Baghdad': 'IQ', 'Asia/Amman': 'JO', 'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ',
    'Asia/Ho_Chi_Minh': 'VN', 'Asia/Bangkok': 'TH', 'Asia/Seoul': 'KR', 'Asia/Hong_Kong': 'HK', 'Asia/Taipei': 'TW', 'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA', 'Africa/Accra': 'GH', 'Africa/Addis_Ababa': 'ET' };
  const FALLBACK_CUR = [...new Set(Object.values(RC))].sort();

  const deviceLangs = () => (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
  function pickLang() { for (const l of deviceLangs()) { const b = String(l).toLowerCase().split('-')[0]; if (SUPPORTED.has(b)) return b; } return 'en'; }
  function region() {
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (TZ[tz]) return TZ[tz]; if (/^Australia\//.test(tz)) return 'AU';
    for (const l of deviceLangs()) { try { const r = new Intl.Locale(l).maximize().region; if (r) return r; } catch (e) {} }
    return 'US';
  }
  const defaultCurrency = () => RC[region()] || 'USD';
  function currencies() { try { const l = Intl.supportedValuesOf('currency'); if (l?.length) return l; } catch (e) {} return FALLBACK_CUR; }
  /* the locale used for numbers and dates: the phone's own when it speaks the app language */
  function locale(lang) {
    const dev = deviceLangs()[0] || 'en', base = String(dev).toLowerCase().split('-')[0];
    const l = !lang || lang === 'auto' ? dev : base === lang ? dev : lang;
    try { return Intl.getCanonicalLocales(l)[0]; } catch (e) { return 'en'; }
  }
  const cache = new Map();
  function money(n, cur, loc, sign) {
    const k = cur + '|' + loc + '|' + (sign ? 1 : 0); let f = cache.get(k);
    const sd = sign ? { signDisplay: 'exceptZero' } : {};
    if (!f) { try { f = new Intl.NumberFormat(loc, { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', ...sd }); } catch (e) { try { f = new Intl.NumberFormat(loc, { style: 'currency', currency: cur, ...sd }); } catch (e2) { f = { format: x => (sign && x > 0 ? '+' : '') + cur + ' ' + x.toFixed(2) }; } } cache.set(k, f); }
    /* Use a true minus sign where the locale writes a plain hyphen, and keep the locale's own order so right-to-left languages read correctly. */
    return f.format(n === 0 ? 0 : n).replace(/-/g, '\u2212');
  }
  function number(n, loc) { const k = 'n|' + loc; let f = cache.get(k); if (!f) { try { f = new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }); } catch (e) { f = new Intl.NumberFormat('en'); } cache.set(k, f); } return f.format(n); }
  function currencyName(code, loc) { try { return new Intl.DisplayNames([loc], { type: 'currency' }).of(code) || code; } catch (e) { return code; } }
  function symbol(code, loc) { try { return new Intl.NumberFormat(loc, { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find(p => p.type === 'currency')?.value || code; } catch (e) { return code; } }
  function weekStart(loc) { try { const L = new Intl.Locale(loc); const w = (L.getWeekInfo ? L.getWeekInfo() : L.weekInfo); if (w?.firstDay) return w.firstDay % 7; } catch (e) {} return 1; }
  return { LANGS, SUPPORTED, RTL, pickLang, region, defaultCurrency, currencies, locale, money, number, currencyName, symbol, weekStart };
})();
