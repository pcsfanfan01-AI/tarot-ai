// 靈數計算邏輯

export interface NumerologyResult {
  year: number;
  month: number;
  day: number;
  // 數字化工具
  dayNum: number;       // 日
  monthNum: number;     // 月  
  yearDigits: number;   // 年各位數字總和
  totalSum: number;     // 總和
  destiny: number;      // 命運數 (縮減後 1-22)
  // 四大主牌
  subconsciousCard: number;  // 潛意識數
  behaviorCard: number;      // 行為數
  soulCard: number;          // 特質數 (星座)
  fortuneCard: number;       // 流年數
  fortuneYear: number;       // 當前流年
}

function sumStringDigits(str: string): number {
  return str.split('').reduce((acc, d) => acc + parseInt(d), 0);
}

function sumDigits(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((acc, d) => acc + parseInt(d), 0);
}

function reduceToSingleDigit(n: number): number {
  let result = Math.abs(n);
  while (result > 9) {
    result = sumDigits(result);
  }
  return result;
}

function reduceForCard(n: number): number {
  if (n === 0) return 0;
  if (n === 22) return 0;
  
  let result = n;
  while (result > 21) {
    result = sumDigits(result);
    if (result === 22) return 0;
  }
  return result;
}

export function getZodiacCard(zodiac: string): number {
  const map: Record<string, number> = {
    '牡羊座': 4,
    '金牛座': 5,
    '雙子座': 6,
    '巨蟹座': 7,
    '獅子座': 8,
    '處女座': 9,
    '天秤座': 11,
    '天蠍座': 13,
    '射手座': 14,
    '摩羯座': 15,
    '水瓶座': 17,
    '雙魚座': 18
  };
  return map[zodiac] || 0;
}

export function calculateNumerology(year: number, month: number, day: number): NumerologyResult {
  const dayNum = reduceForCard(day);
  const monthNum = month;
  const yearDigits = sumDigits(year);

  const total = day + Math.abs(month) + yearDigits; // Keep destiny calculation intact
  const destiny = reduceForCard(total);

  // 1. 潛意識數 (Subconscious)
  // 將西元生日的每個數字加總，直到加到最後一位數
  // 為了確保 10 月拆解成 1+0，轉成字串較穩定
  const dateStr = `${year}${month < 10 ? '0'+month : month}${day < 10 ? '0'+day : day}`;
  const allDigitsSum = sumStringDigits(dateStr);
  const subconsciousCard = reduceToSingleDigit(allDigitsSum);

  // 2. 行為數 (Behavior)
  // (西元生日各數字總和) - (出生日期)
  let behaviorCard = Math.abs(allDigitsSum - day);
  while (behaviorCard >= 22) {
    behaviorCard -= 22;
  }

  // 3. 特質數 (Soul)
  const zodiac = getZodiac(month, day);
  const soulCard = getZodiacCard(zodiac);

  // 4. 流年數 (Fortune)
  const currentYear = new Date().getFullYear();
  const fortuneStr = `${currentYear}${month < 10 ? '0'+month : month}${day < 10 ? '0'+day : day}`;
  const fortuneSum = sumStringDigits(fortuneStr);
  const fortuneCard = reduceToSingleDigit(fortuneSum);

  return {
    year, month, day,
    dayNum, monthNum, yearDigits,
    totalSum: total,
    destiny,
    subconsciousCard,
    behaviorCard,
    soulCard,
    fortuneCard,
    fortuneYear: currentYear
  };
}

export function getZodiac(month: number, day: number): string {
  const zodiacs = [
    { name: '摩羯座', end: [1, 19] },
    { name: '水瓶座', end: [2, 18] },
    { name: '雙魚座', end: [3, 20] },
    { name: '牡羊座', end: [4, 19] },
    { name: '金牛座', end: [5, 20] },
    { name: '雙子座', end: [6, 20] },
    { name: '巨蟹座', end: [7, 22] },
    { name: '獅子座', end: [8, 22] },
    { name: '處女座', end: [9, 22] },
    { name: '天秤座', end: [10, 22] },
    { name: '天蠍座', end: [11, 21] },
    { name: '射手座', end: [12, 21] },
    { name: '摩羯座', end: [12, 31] },
  ];

  for (const z of zodiacs) {
    const [zm, zd] = z.end;
    if (month < zm || (month === zm && day <= zd)) {
      return z.name;
    }
  }
  return '摩羯座';
}
