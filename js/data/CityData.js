/**
 * CityData - 城市人口历史数据 (1975-2025)
 * 包含全球主要城市过去50年的人口变化数据
 */

// 辅助函数：生成平滑的人口增长数据
function generatePopulationHistory(base2025, growthRate) {
    const history = {};
    let population = base2025;
    
    // 先生成5年间隔的关键年份数据
    for (let year = 2025; year >= 1975; year -= 5) {
        history[year] = Math.round(population);
        // 反向计算过去的人口
        population = population / (1 + growthRate * 5);
    }
    
    // 确保1975年有数据
    if (!history[1975]) {
        history[1975] = Math.round(population);
    }
    
    // 线性插值填充中间年份
    const years = Object.keys(history).map(Number).sort((a, b) => a - b);
    for (let i = 0; i < years.length - 1; i++) {
        const startYear = years[i];
        const endYear = years[i + 1];
        const startPop = history[startYear];
        const endPop = history[endYear];
        
        for (let y = startYear + 1; y < endYear; y++) {
            const progress = (y - startYear) / (endYear - startYear);
            history[y] = Math.round(startPop + (endPop - startPop) * progress);
        }
    }
    
    return history;
}

export const CityData = [
    {
        city: "东京",
        country: "日本",
        countryCode: "JP",
        lat: 35.6762,
        lon: 139.6503,
        population: 3340,
        populationHistory: generatePopulationHistory(3340, 0.008)
    },
    {
        city: "德里",
        country: "印度",
        countryCode: "IN",
        lat: 28.6139,
        lon: 77.2090,
        population: 3290,
        populationHistory: generatePopulationHistory(3290, 0.035)
    },
    {
        city: "上海",
        country: "中国",
        countryCode: "CN",
        lat: 31.2304,
        lon: 121.4737,
        population: 2960,
        populationHistory: generatePopulationHistory(2960, 0.025)
    },
    {
        city: "达卡",
        country: "孟加拉国",
        countryCode: "BD",
        lat: 23.8103,
        lon: 90.4125,
        population: 3660,
        populationHistory: generatePopulationHistory(3660, 0.045)
    },
    {
        city: "圣保罗",
        country: "巴西",
        countryCode: "BR",
        lat: -23.5505,
        lon: -46.6333,
        population: 2299,
        populationHistory: generatePopulationHistory(2299, 0.015)
    },
    {
        city: "墨西哥城",
        country: "墨西哥",
        countryCode: "MX",
        lat: 19.4326,
        lon: -99.1332,
        population: 2275,
        populationHistory: generatePopulationHistory(2275, 0.012)
    },
    {
        city: "开罗",
        country: "埃及",
        countryCode: "EG",
        lat: 30.0444,
        lon: 31.2357,
        population: 2218,
        populationHistory: generatePopulationHistory(2218, 0.022)
    },
    {
        city: "北京",
        country: "中国",
        countryCode: "CN",
        lat: 39.9042,
        lon: 116.4074,
        population: 2260,
        populationHistory: generatePopulationHistory(2260, 0.020)
    },
    {
        city: "孟买",
        country: "印度",
        countryCode: "IN",
        lat: 19.0760,
        lon: 72.8777,
        population: 2300,
        populationHistory: generatePopulationHistory(2300, 0.028)
    },
    {
        city: "大阪",
        country: "日本",
        countryCode: "JP",
        lat: 34.6937,
        lon: 135.5023,
        population: 1892,
        populationHistory: generatePopulationHistory(1892, 0.005)
    },
    {
        city: "重庆",
        country: "中国",
        countryCode: "CN",
        lat: 29.4316,
        lon: 106.9123,
        population: 1817,
        populationHistory: generatePopulationHistory(1817, 0.018)
    },
    {
        city: "卡拉奇",
        country: "巴基斯坦",
        countryCode: "PK",
        lat: 24.8607,
        lon: 67.0011,
        population: 1780,
        populationHistory: generatePopulationHistory(1780, 0.032)
    },
    {
        city: "金沙萨",
        country: "刚果民主共和国",
        countryCode: "CD",
        lat: -4.4419,
        lon: 15.2663,
        population: 1560,
        populationHistory: generatePopulationHistory(1560, 0.040)
    },
    {
        city: "拉各斯",
        country: "尼日利亚",
        countryCode: "NG",
        lat: 6.5244,
        lon: 3.3792,
        population: 1540,
        populationHistory: generatePopulationHistory(1540, 0.038)
    },
    {
        city: "伊斯坦布尔",
        country: "土耳其",
        countryCode: "TR",
        lat: 41.0082,
        lon: 28.9784,
        population: 1600,
        populationHistory: generatePopulationHistory(1600, 0.016)
    },
    {
        city: "布宜诺斯艾利斯",
        country: "阿根廷",
        countryCode: "AR",
        lat: -34.6037,
        lon: -58.3816,
        population: 1530,
        populationHistory: generatePopulationHistory(1530, 0.008)
    },
    {
        city: "加尔各答",
        country: "印度",
        countryCode: "IN",
        lat: 22.5726,
        lon: 88.3639,
        population: 1510,
        populationHistory: generatePopulationHistory(1510, 0.012)
    },
    {
        city: "马尼拉",
        country: "菲律宾",
        countryCode: "PH",
        lat: 14.5995,
        lon: 120.9842,
        population: 1470,
        populationHistory: generatePopulationHistory(1470, 0.022)
    },
    {
        city: "广州",
        country: "中国",
        countryCode: "CN",
        lat: 23.1291,
        lon: 113.2644,
        population: 1450,
        populationHistory: generatePopulationHistory(1450, 0.025)
    },
    {
        city: "天津",
        country: "中国",
        countryCode: "CN",
        lat: 39.0842,
        lon: 117.2009,
        population: 1420,
        populationHistory: generatePopulationHistory(1420, 0.020)
    },
    {
        city: "里约热内卢",
        country: "巴西",
        countryCode: "BR",
        lat: -22.9068,
        lon: -43.1729,
        population: 1380,
        populationHistory: generatePopulationHistory(1380, 0.010)
    },
    {
        city: "深圳",
        country: "中国",
        countryCode: "CN",
        lat: 22.5431,
        lon: 114.0579,
        population: 1350,
        populationHistory: generatePopulationHistory(1350, 0.050)
    },
    {
        city: "雅加达",
        country: "印度尼西亚",
        countryCode: "ID",
        lat: -6.2088,
        lon: 106.8456,
        population: 1320,
        populationHistory: generatePopulationHistory(1320, 0.025)
    },
    {
        city: "拉合尔",
        country: "巴基斯坦",
        countryCode: "PK",
        lat: 31.5204,
        lon: 74.3587,
        population: 1420,
        populationHistory: generatePopulationHistory(1420, 0.035)
    },
    {
        city: "首尔",
        country: "韩国",
        countryCode: "KR",
        lat: 37.5665,
        lon: 126.9780,
        population: 1010,
        populationHistory: generatePopulationHistory(1010, 0.008)
    },
    {
        city: "班加罗尔",
        country: "印度",
        countryCode: "IN",
        lat: 12.9716,
        lon: 77.5946,
        population: 1280,
        populationHistory: generatePopulationHistory(1280, 0.040)
    },
    {
        city: "纽约",
        country: "美国",
        countryCode: "US",
        lat: 40.7128,
        lon: -74.0060,
        population: 850,
        populationHistory: generatePopulationHistory(850, 0.003)
    },
    {
        city: "伦敦",
        country: "英国",
        countryCode: "GB",
        lat: 51.5074,
        lon: -0.1278,
        population: 960,
        populationHistory: generatePopulationHistory(960, 0.004)
    },
    {
        city: "巴黎",
        country: "法国",
        countryCode: "FR",
        lat: 48.8566,
        lon: 2.3522,
        population: 1120,
        populationHistory: generatePopulationHistory(1120, 0.003)
    },
    {
        city: "莫斯科",
        country: "俄罗斯",
        countryCode: "RU",
        lat: 55.7558,
        lon: 37.6173,
        population: 1250,
        populationHistory: generatePopulationHistory(1250, 0.002)
    }
];

// 国家数据聚合
export const CountryData = {
    CN: {
        name: "中国",
        countryCode: "CN",
        cities: CityData.filter(c => c.countryCode === "CN")
    },
    IN: {
        name: "印度",
        countryCode: "IN",
        cities: CityData.filter(c => c.countryCode === "IN")
    },
    JP: {
        name: "日本",
        countryCode: "JP",
        cities: CityData.filter(c => c.countryCode === "JP")
    },
    BR: {
        name: "巴西",
        countryCode: "BR",
        cities: CityData.filter(c => c.countryCode === "BR")
    },
    US: {
        name: "美国",
        countryCode: "US",
        cities: CityData.filter(c => c.countryCode === "US")
    }
};

export default CityData;
