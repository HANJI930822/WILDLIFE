// 遊戲狀態
let gameState = {
    hunger: 100,
    thirst: 100,
    health: 100,
    day: 1,
    timeOfDay: 'morning',
    location: 'forest',
    inventory: {},
    currentNode: 'start',
    hasBuiltShelter: false,
    hasFire: false,
    hasVisitedMountain: false,
    hasVisitedSwamp: false,
    hasVisitedRuins: false,
    trapSet: false,
    poisoned: false,
    // 天氣系統
    weather: 'sunny',
    weatherDuration: 3,
    // 技能系統
    skills: {
        hunting: { level: 1, exp: 0, maxExp: 100 },
        crafting: { level: 1, exp: 0, maxExp: 100 },
        gathering: { level: 1, exp: 0, maxExp: 100 },
        survival: { level: 1, exp: 0, maxExp: 100 }
    }
};

// ==================== 物品定義 ====================
const items = {
    wood: { name: '木材', icon: '🪵' },
    stone: { name: '石頭', icon: '🪨' },
    berry: { name: '漿果', icon: '🫐' },
    water: { name: '水', icon: '💧' },
    meat: { name: '肉', icon: '🍖' },
    axe: { name: '斧頭', icon: '🪓' },
    spear: { name: '長矛', icon: '🗡️' },
    fish: { name: '魚', icon: '🐟' },
    pelt: { name: '獸皮', icon: '🦌' },
    herb: { name: '藥草', icon: '🌿' },
    rope: { name: '繩索', icon: '🪢' },
    bow: { name: '弓箭', icon: '🏹' },
    trap: { name: '陷阱', icon: '🪤' },
    artifact: { name: '古代遺物', icon: '🗿' },
    mushroom: { name: '蘑菇', icon: '🍄' }
};

// ==================== 天氣系統 ====================
const weatherTypes = {
    sunny: {
        name: '☀️ 晴朗',
        effect: '陽光明媚，適合探索和狩獵。',
        hungerRate: 1.0,
        thirstRate: 1.2,
        gatherBonus: 1.1,
        moveSpeed: 1.0
    },
    cloudy: {
        name: '☁️ 多雲',
        effect: '雲層密布，氣溫舒適。',
        hungerRate: 1.0,
        thirstRate: 1.0,
        gatherBonus: 1.0,
        moveSpeed: 1.0
    },
    rainy: {
        name: '🌧️ 下雨',
        effect: '雨水落下，可以收集水源，但移動變慢。',
        hungerRate: 1.1,
        thirstRate: 0.8,
        gatherBonus: 0.8,
        moveSpeed: 1.5,
        healthLoss: 2
    },
    storm: {
        name: '⛈️ 暴風雨',
        effect: '狂風暴雨！待在庇護所最安全。',
        hungerRate: 1.2,
        thirstRate: 0.6,
        gatherBonus: 0.5,
        moveSpeed: 2.0,
        healthLoss: 5
    },
    fog: {
        name: '🌫️ 大霧',
        effect: '濃霧瀰漫，能見度極低，容易迷路。',
        hungerRate: 1.0,
        thirstRate: 1.0,
        gatherBonus: 0.7,
        moveSpeed: 1.8,
        healthLoss: 1
    }
};

// ==================== 技能系統函數 ====================
// 獲取技能加成
function getSkillBonus(skillName) {
    if (!gameState.skills || !gameState.skills[skillName]) {
        return 1.0; // 如果技能不存在，返回默認值
    }
    const skill = gameState.skills[skillName];
    return 1 + (skill.level - 1) * 0.15; // 每級增加15%效果
}

// 技能經驗獲取
function gainExp(skillName, amount) {
    if (!gameState.skills || !gameState.skills[skillName]) {
        return; // 如果技能系統未初始化，直接返回
    }
    
    const skill = gameState.skills[skillName];
    skill.exp += amount;
    
    // 檢查升級
    while (skill.exp >= skill.maxExp) {
        skill.exp -= skill.maxExp;
        skill.level++;
        skill.maxExp = Math.floor(skill.maxExp * 1.5);
        showLevelUp(skillName, skill.level);
    }
    
    updateSkillUI();
}

// 顯示升級通知
function showLevelUp(skillName, level) {
    const skillNames = {
        hunting: '狩獵',
        crafting: '製作',
        gathering: '採集',
        survival: '生存'
    };
    
    const notification = document.createElement('div');
    notification.className = 'level-up-notification';
    notification.innerHTML = `
        <h2>🎉 升級！</h2>
        <p>${skillNames[skillName]} 等級提升至 Lv.${level}</p>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 500);
    }, 2000);
}

// 更新技能UI
function updateSkillUI() {
    if (!gameState.skills) return;
    
    for (let skillName in gameState.skills) {
        const skill = gameState.skills[skillName];
        const progress = (skill.exp / skill.maxExp) * 100;
        
        const progressBar = document.getElementById(`${skillName}Progress`);
        const levelText = document.getElementById(`${skillName}Level`);
        
        if (progressBar) progressBar.style.width = progress + '%';
        if (levelText) levelText.textContent = skill.level;
    }
}

// ==================== 天氣系統函數 ====================
// 天氣變化
function changeWeather() {
    const weathers = ['sunny', 'sunny', 'cloudy', 'cloudy', 'rainy', 'storm', 'fog'];
    const newWeather = weathers[Math.floor(Math.random() * weathers.length)];
    gameState.weather = newWeather;
    gameState.weatherDuration = Math.floor(Math.random() * 3) + 2;
    updateWeatherUI();
}

// 更新天氣UI
function updateWeatherUI() {
    const weather = weatherTypes[gameState.weather];
    const weatherStatus = document.getElementById('weatherStatus');
    const weatherEffect = document.getElementById('weatherEffect');
    
    if (weatherStatus) weatherStatus.textContent = weather.name;
    if (weatherEffect) weatherEffect.textContent = weather.effect;
}

// 天氣影響
function applyWeatherEffects() {
    const weather = weatherTypes[gameState.weather];
    
    // 如果在惡劣天氣中且沒有庇護所
    if ((gameState.weather === 'storm' || gameState.weather === 'rainy' || gameState.weather === 'fog') 
        && gameState.currentNode !== 'buildShelter' 
        && gameState.currentNode !== 'rest'
        && weather.healthLoss) {
        changeHealth(-weather.healthLoss);
    }
}

// ==================== 時間系統 ====================
let timeCounter = 0;
const timeLabels = {
    morning: '☀️ 早晨',
    afternoon: '🌤️ 下午',
    evening: '🌅 傍晚',
    night: '🌙 夜晚'
};

// 時間推進
function passTime(hours) {
    const weather = weatherTypes[gameState.weather] || weatherTypes.sunny;
    const survivalBonus = getSkillBonus('survival');
    
    // 天氣影響移動時間
    const actualHours = hours * (weather.moveSpeed || 1.0);
    timeCounter += actualHours;
    
    // 每4小時換一個時段
    if (timeCounter >= 4) {
        timeCounter = 0;
        const times = ['morning', 'afternoon', 'evening', 'night'];
        const currentIndex = times.indexOf(gameState.timeOfDay);
        gameState.timeOfDay = times[(currentIndex + 1) % times.length];
        
        // 如果回到早晨，天數+1
        if (gameState.timeOfDay === 'morning') {
            gameState.day++;
            
            // 天氣變化
            gameState.weatherDuration--;
            if (gameState.weatherDuration <= 0) {
                changeWeather();
            }
        }
        
        // 生存技能經驗
        gainExp('survival', 5);
    }
    
    // 隨時間降低數值（生存技能減少消耗）
    const hungerLoss = 5 * actualHours * (weather.hungerRate || 1.0) / survivalBonus;
    const thirstLoss = 7 * actualHours * (weather.thirstRate || 1.0) / survivalBonus;
    
    changeHunger(-hungerLoss);
    changeThirst(-thirstLoss);
    
    // 天氣影響
    applyWeatherEffects();
    
    // 如果飢餓或口渴太低，扣血
    if (gameState.hunger < 20) changeHealth(-3 * actualHours);
    if (gameState.thirst < 20) changeHealth(-5 * actualHours);
    
    updateUI();
}
// 遊戲節點
const gameNodes = {
    start: {
        location: '🌲 森林中央',
        text: '你在荒野中醒來，周圍是茂密的森林。遠處傳來溪水聲，你感到飢餓和口渴。你需要盡快找到食物和水源。',
        choices: [
            { text: '🔍 探索周圍尋找資源', nextNode: 'explore', action: () => passTime(1) },
            { text: '💧 前往河邊尋找水源', nextNode: 'river', action: () => passTime(2) },
            { text: '🪵 收集木材和石頭', nextNode: 'gather', action: () => passTime(1) },
            { text: '🏕️ 建造庇護所', nextNode: 'buildShelter', requires: { wood: 5, stone: 3 } },
            { text: '⛰️ 前往山脈', nextNode: 'mountain', action: () => passTime(3) },
            { text: '🌾 前往沼澤', nextNode: 'swamp', action: () => passTime(3) },
            { text: '🏛️ 探索廢墟', nextNode: 'ruins', action: () => passTime(4) },

        ]
    },
    
    explore: {
        location: '🌲 森林深處',
        text: () => {
            const events = [
                { text: '你發現了一些野生漿果叢！收集了一些漿果。', action: () => addItem('berry', 3) },
                { text: '你找到了一棵倒下的樹，收集了一些木材。', action: () => addItem('wood', 2) },
                { text: '你在地上發現了幾塊石頭。', action: () => addItem('stone', 2) },
                { text: '你遇到了一隻兔子，但牠逃跑了。你什麼也沒得到。', action: () => {} },
                { text: '你發現了一個山洞入口！', action: () => {}, nextNodeOverride: 'cave' }
            ];
            const event = events[Math.floor(Math.random() * events.length)];
            if (event.action) event.action();
            gameState.exploreEvent = event;
            return event.text;
        },
        choices: [
            { text: '🔙 返回森林中央', nextNode: 'start' },
            { text: '🔍 繼續探索', nextNode: 'explore', action: () => passTime(1) },
            { text: '🕳️ 進入山洞', nextNode: 'cave', condition: () => gameState.exploreEvent?.nextNodeOverride === 'cave' }
        ]
    },
    
    river: {
        location: '🏞️ 河邊',
        text: '你來到了一條清澈的小河。河水看起來很乾淨，可以直接飲用。你還看到河裡有一些魚游來游去。',
        choices: [
            { text: '💧 喝水（恢復口渴）', nextNode: 'river', action: () => { changeThirst(40); passTime(1); } },
            { text: '💦 裝滿水袋', nextNode: 'river', action: () => { addItem('water', 2); passTime(1); } },
            { text: '🎣 嘗試捕魚', nextNode: 'fishing', action: () => passTime(2) },
            { text: '🔙 返回森林', nextNode: 'start' }
        ]
    },
    
    fishing: {
        location: '🏞️ 河邊',
        text: () => {
            if (hasItem('spear')) {
                addItem('fish', 2);
                return '你用長矛成功捕獲了兩條魚！';
            } else {
                const success = Math.random() > 0.6;
                if (success) {
                    addItem('fish', 1);
                    return '你用手抓到了一條魚！';
                } else {
                    return '魚太快了，你沒能抓到任何東西...';
                }
            }
        },
        choices: [
            { text: '🎣 再試一次', nextNode: 'fishing', action: () => passTime(2) },
            { text: '🔙 返回河邊', nextNode: 'river' }
        ]
    },
    
    gather: {
    location: '🌲 森林中央',
    text: () => {
        const gatheringBonus = getSkillBonus('gathering');
        const weather = weatherTypes[gameState.weather];
        const totalBonus = gatheringBonus * (weather.gatherBonus || 1.0);
        
        const woodAmount = Math.floor((Math.random() * 3 + 2) * totalBonus);
        const stoneAmount = Math.floor((Math.random() * 2 + 1) * totalBonus);
        addItem('wood', woodAmount);
        addItem('stone', stoneAmount);
        gainExp('gathering', 10);
        
        return `你收集了 ${woodAmount} 個木材和 ${stoneAmount} 個石頭。（採集經驗 +10）`;
    },
    choices: [
        { text: '🪵 繼續收集', nextNode: 'gather', action: () => passTime(1) },
        { text: '🔙 返回', nextNode: 'start' }
    ]
},
    
    buildShelter: {
        location: '🏕️ 你的營地',
        text: () => {
            if (!gameState.hasBuiltShelter) {
                removeItem('wood', 5);
                removeItem('stone', 3);
                gameState.hasBuiltShelter = true;
                passTime(3);
                return '你花了一些時間建造了一個簡單的庇護所！現在你有地方可以休息了。';
            }
            return '你的庇護所為你提供了保護。在這裡你可以休息和製作工具。';
        },
        choices: [
            { text: '😴 休息（恢復健康）', nextNode: 'rest', action: () => passTime(4) },
            { text: '🔥 生火', nextNode: 'makeFire', requires: { wood: 3 } },
            { text: '🛠️ 製作工具', nextNode: 'craft' },
            { text: '🔙 離開營地', nextNode: 'start' }
        ]
    },
    
    rest: {
        location: '🏕️ 你的營地',
        text: () => {
            const healAmount = 30;
            changeHealth(healAmount);
            changeHunger(-15);
            changeThirst(-15);
            return `你休息了一會兒，恢復了 ${healAmount} 點健康值。但你感到更餓更渴了。`;
        },
        choices: [
            { text: '🔙 返回營地', nextNode: 'buildShelter' }
        ]
    },
    
    makeFire: {
        location: '🏕️ 你的營地',
        text: () => {
            if (!gameState.hasFire) {
                removeItem('wood', 3);
                gameState.hasFire = true;
                passTime(1);
                return '你成功生起了火！現在你可以烹飪食物了。';
            }
            return '火堆正溫暖地燃燒著。';
        },
        choices: [
            { text: '🍖 烹飪食物', nextNode: 'cook' },
            { text: '🔙 返回營地', nextNode: 'buildShelter' }
        ]
    },
    
    cook: {
        location: '🏕️ 你的營地',
        text: () => {
            if (hasItem('meat')) {
                removeItem('meat', 1);
                changeHunger(50);
                passTime(1);
                return '你烹飪了肉並吃掉了。感覺好多了！';
            } else if (hasItem('fish')) {
                removeItem('fish', 1);
                changeHunger(40);
                passTime(1);
                return '你烤了魚並吃掉了。很美味！';
            } else if (hasItem('berry')) {
                removeItem('berry', 2);
                changeHunger(20);
                return '你吃了一些漿果。雖然不多，但總比沒有好。';
            } else {
                return '你沒有任何食物可以烹飪...';
            }
        },
        choices: [
            { text: '🍖 繼續烹飪', nextNode: 'cook' },
            { text: '🔙 返回', nextNode: 'makeFire' }
        ]
    },
    
    craft: {
        location: '🏕️ 你的營地',
        text: '你可以用收集到的資源製作工具。工具可以讓你更有效率地生存。',
        choices: [
            { text: '🪓 製作斧頭（需要：3木材 + 2石頭）', nextNode: 'craftAxe', requires: { wood: 3, stone: 2 } },
            { text: '🗡️ 製作長矛（需要：2木材 + 1石頭）', nextNode: 'craftSpear', requires: { wood: 2, stone: 1 } },
            { text: '🔙 返回營地', nextNode: 'buildShelter' }
        ]
    },
    
    craftAxe: {
        location: '🏕️ 你的營地',
        text: () => {
            removeItem('wood', 3);
            removeItem('stone', 2);
            addItem('axe', 1);
            passTime(2);
            gainExp('crafting', 25);
            return '你製作了一把斧頭！現在你可以更快地收集木材了。（製作經驗 +25）';
        },
        choices: [
            { text: '🔙 返回', nextNode: 'craft' }
        ]
    },
    craftBow: {
    location: '🏕️ 你的營地',
    text: () => {
        removeItem('wood', 3);
        removeItem('rope', 1);
        addItem('bow', 1);
        passTime(3);
        return '你製作了一把弓箭！這是最強大的狩獵武器，可以遠距離獵殺大型動物。';
    },
    choices: [
        { text: '🔙 返回', nextNode: 'craft' }
    ]
},

craftRope: {
    location: '🏕️ 你的營地',
    text: () => {
        removeItem('wood', 5);
        addItem('rope', 2);
        passTime(2);
        gainExp('crafting', 10);
        return '你用樹皮編織了繩索。繩索有很多用途。（製作經驗 +10）';
    },
    choices: [
        { text: '🔙 返回', nextNode: 'craft' }
    ]
},

craftTrapItem: {
    location: '🏕️ 你的營地',
    text: () => {
        removeItem('wood', 2);
        removeItem('rope', 1);
        addItem('trap', 1);
        passTime(2);
        return '你製作了一個陷阱。可以在沼澤地使用。';
    },
    choices: [
        { text: '🔙 返回', nextNode: 'craft' }
    ]
},
    craftSpear: {
        location: '🏕️ 你的營地',
        text: () => {
            removeItem('wood', 2);
            removeItem('stone', 1);
            addItem('spear', 1);
            passTime(2);
            return '你製作了一支長矛！這將讓捕魚變得容易多了。';
        },
        choices: [
            { text: '🔙 返回', nextNode: 'craft' }
        ]
    },
    
    cave: {
        location: '🕳️ 神秘山洞',
        text: '山洞裡很黑，但你隱約能看到一些東西。這裡似乎曾經有人來過...',
        choices: [
            { text: '🔦 深入探索', nextNode: 'caveDeep', action: () => passTime(2) },
            { text: '🔙 離開山洞', nextNode: 'start' }
        ]
    },
    
    caveDeep: {
        location: '🕳️ 山洞深處',
        text: () => {
            const events = [
                { text: '你發現了一些遺留的補給！獲得了水和食物。', action: () => { addItem('water', 2); addItem('meat', 2); } },
                { text: '你發現了一個舊工具箱，裡面有一把斧頭！', action: () => addItem('axe', 1) },
                { text: '山洞裡有一隻熊！你迅速逃跑，但受了傷。', action: () => changeHealth(-30) },
                { text: '你發現了大量的石頭。', action: () => addItem('stone', 5) }
            ];
            const event = events[Math.floor(Math.random() * events.length)];
            event.action();
            return event.text;
        },
        choices: [
            { text: '🔙 離開山洞', nextNode: 'start' }
        ]
    },
     // ========== 山脈區域 ==========
    mountain: {
        location: '⛰️ 高山地帶',
        text: () => {
            if (!gameState.hasVisitedMountain) {
                gameState.hasVisitedMountain = true;
                return '你爬上了陡峭的山坡。空氣稀薄，但視野極佳。你可以看到整個荒野的全貌。這裡有許多野生動物的足跡。';
            }
            return '你站在山腰上，冷風吹拂著。這裡是狩獵的好地方，但也要小心危險的掠食者。';
        },
        choices: [
            { text: '🦌 狩獵鹿群', nextNode: 'huntDeer', action: () => passTime(2) },
            { text: '🐻 追蹤熊的足跡', nextNode: 'huntBear', action: () => passTime(3) },
            { text: '🪨 收集高品質石頭', nextNode: 'mountainGather', action: () => passTime(1) },
            { text: '🏔️ 攀登山頂', nextNode: 'mountainPeak', action: () => passTime(4) },
            { text: '🔙 返回森林', nextNode: 'start' }
        ]
    },
    
   huntDeer: {
    location: '⛰️ 高山地帶',
    text: () => {
        const hasWeapon = hasItem('spear') || hasItem('bow');
        if (hasWeapon) {
            const huntingBonus = getSkillBonus('hunting');
            const baseChance = hasItem('bow') ? 0.7 : 0.5;
            const finalChance = Math.min(0.95, baseChance * huntingBonus);
            const success = Math.random() < finalChance;
            
            if (success) {
                const meatAmount = Math.floor(4 * huntingBonus);
                const peltAmount = Math.floor(2 * huntingBonus);
                addItem('meat', meatAmount);
                addItem('pelt', peltAmount);
                gainExp('hunting', 20);
                return `你成功獵殺了一頭鹿！獲得了 ${meatAmount} 個肉和 ${peltAmount} 個獸皮。（狩獵經驗 +20）`;
            } else {
                gainExp('hunting', 5);
                return '鹿群聽到了你的腳步聲，逃跑了。你空手而歸。（狩獵經驗 +5）';
            }
        } else {
            return '沒有武器，你無法獵殺鹿。你需要長矛或弓箭。';
        }
    },
    choices: [
        { text: '🔙 返回山腰', nextNode: 'mountain' }
    ]
},
    
    huntBear: {
        location: '⛰️ 高山地帶',
        text: () => {
            const hasBow = hasItem('bow');
            if (hasBow) {
                const success = Math.random() > 0.5;
                if (success) {
                    addItem('meat', 8);
                    addItem('pelt', 4);
                    gainExp('hunting', 30);
                    return '經過一番激烈的戰鬥，你成功獵殺了一頭大熊！這是巨大的收穫！（狩獵經驗 +30）';
                } else {
                    changeHealth(-40);
                    gainExp('hunting', 5);
                    return '熊反擊了！你受了重傷，勉強逃脫。下次需要更好的準備。（狩獵經驗 +5）';
                }
            } else if (hasItem('spear')) {
                changeHealth(-25);
                addItem('meat', 3);
                addItem('pelt', 1);
                gainExp('hunting', 10);
                return '用長矛對付熊太冒險了！雖然你成功了，但也受了傷。（狩獵經驗 +10）';
            } else {
                changeHealth(-50);
                gainExp('hunting', 5);
                return '你赤手空拳面對熊！幸好你跑得快，但還是受了重傷。（狩獵經驗 +5)';
            }
        },
        choices: [
            { text: '🔙 返回山腰', nextNode: 'mountain' }
        ]
    },
    
    mountainGather: {
        location: '⛰️ 高山地帶',
        text: () => {
            addItem('stone', 5);
            if (Math.random() > 0.7) {
                addItem('herb', 2);
                gainExp('gathering', 10);
                return '你找到了大量優質石頭，還意外發現了一些藥草！';
            }
            return '你收集了一些高品質的石頭，可以用來製作更好的工具。';
        },
        choices: [
            { text: '🔙 返回山腰', nextNode: 'mountain' }
        ]
    },
    
    mountainPeak: {
        location: '🏔️ 山頂',
        text: '你站在山頂，俯瞰整個荒野。這裡的景色令人驚嘆。你看到遠處有一片沼澤，還有一些廢墟的輪廓。你感到充滿希望。',
        choices: [
            { text: '😌 欣賞風景（恢復精神）', nextNode: 'mountainPeak', action: () => { changeHealth(10); passTime(1); } },
            { text: '🔙 下山', nextNode: 'mountain' }
        ]
    },
    
    // ========== 沼澤區域 ==========
    swamp: {
        location: '🌾 危險沼澤',
        text: () => {
            if (!gameState.hasVisitedSwamp) {
                gameState.hasVisitedSwamp = true;
                return '你進入了一片陰暗潮濕的沼澤。空氣中瀰漫著腐爛的氣味。這裡充滿了危險，但也有獨特的資源。';
            }
            return '沼澤地泥濘不堪，每一步都要小心。蚊蟲嗡嗡作響，不時傳來奇怪的聲音。';
        },
        choices: [
            { text: '🍄 採集蘑菇和藥草', nextNode: 'swampGather', action: () => passTime(2) },
            { text: '🐊 小心翼翼地穿越', nextNode: 'swampCross', action: () => passTime(3) },
            { text: '🪤 設置陷阱', nextNode: 'setTrap', requires: { rope: 1, wood: 2 } },
            { text: '🪤 檢查陷阱', nextNode: 'checkTrap', condition: () => gameState.trapSet },
            { text: '🔙 返回森林', nextNode: 'start' }
        ]
    },
    
    swampGather: {
        location: '🌾 危險沼澤',
        text: () => {
            const isPoisoned = Math.random() > 0.6;
            if (isPoisoned) {
                addItem('mushroom', 1);
                changeHealth(-15);
                gainExp('gathering', 5);
                gameState.poisoned = true;
                return '你採集了一些蘑菇，但不小心碰到了有毒的植物！你感到頭暈。[採集經驗+5]';
            } else {
                addItem('mushroom', 3);
                addItem('herb', 2);
                gainExp('gathering', 10);
                return '你小心地採集了蘑菇和藥草。這些在沼澤中很常見。[採集經驗+10]';
            }
        },
        choices: [
            { text: '🌿 使用藥草治療', nextNode: 'useHerb', condition: () => gameState.poisoned && hasItem('herb') },
            { text: '🔙 返回', nextNode: 'swamp' }
        ]
    },
    
    swampCross: {
        location: '🌾 危險沼澤',
        text: () => {
            const encounter = Math.random();
            if (encounter > 0.7) {
                changeHealth(-20);
                return '一條鱷魚突然襲擊你！幸好你反應及時，但還是受了傷。';
            } else if (encounter > 0.4) {
                addItem('fish', 2);
                return '你在沼澤水域發現了一些魚，順手抓了幾條。';
            } else {
                return '你安全地穿過了沼澤的這片區域，沒有遇到危險。';
            }
        },
        choices: [
            { text: '🔙 返回', nextNode: 'swamp' }
        ]
    },
    
    setTrap: {
        location: '🌾 危險沼澤',
        text: () => {
            removeItem('rope', 1);
            removeItem('wood', 2);
            gameState.trapSet = true;
            passTime(1);
            return '你設置了一個陷阱。過段時間再來檢查，也許能抓到什麼。';
        },
        choices: [
            { text: '🔙 返回', nextNode: 'swamp' }
        ]
    },
    
    checkTrap: {
        location: '🌾 危險沼澤',
        text: () => {
            gameState.trapSet = false;
            const success = Math.random() > 0.4;
            if (success) {
                const catches = [
                    { text: '你的陷阱抓到了一隻野兔！', items: { meat: 2, pelt: 1 } },
                    { text: '陷阱裡有一隻狐狸！', items: { meat: 3, pelt: 2 } },
                    { text: '你抓到了一隻大型沼澤鳥！', items: { meat: 2 } }
                ];
                const result = catches[Math.floor(Math.random() * catches.length)];
                for (let item in result.items) {
                    addItem(item, result.items[item]);
                }
                return result.text;
            } else {
                return '陷阱被觸發了，但裡面什麼也沒有。也許獵物逃脫了。';
            }
        },
        choices: [
            { text: '🔙 返回', nextNode: 'swamp' }
        ]
    },
    
    useHerb: {
        location: '🌾 危險沼澤',
        text: () => {
            removeItem('herb', 1);
            changeHealth(20);
            gameState.poisoned = false;
            return '你用藥草製作了解毒劑，感覺好多了！';
        },
        choices: [
            { text: '🔙 返回', nextNode: 'swamp' }
        ]
    },
    
    // ========== 廢墟區域 ==========
    ruins: {
        location: '🏛️ 古代廢墟',
        text: () => {
            if (!gameState.hasVisitedRuins) {
                gameState.hasVisitedRuins = true;
                return '你發現了一片古老的廢墟。石柱倒塌，藤蔓纏繞。這裡曾經是一座宏偉的建築，但現在只剩下殘垣斷壁。空氣中似乎還殘留著古老的魔力。';
            }
            return '廢墟靜靜地矗立著，訴說著過去的輝煌。這裡可能隱藏著珍貴的寶藏，但也充滿了未知的危險。';
        },
        choices: [
            { text: '🔍 搜尋寶藏', nextNode: 'ruinsSearch', action: () => passTime(2) },
            { text: '📚 研究古代文字', nextNode: 'ruinsStudy', action: () => passTime(3) },
            { text: '⚔️ 探索地下室', nextNode: 'ruinsBasement', action: () => passTime(2) },
            { text: '🔙 返回森林', nextNode: 'start' }
        ]
    },
    
    ruinsSearch: {
        location: '🏛️ 古代廢墟',
        text: () => {
            const findings = [
                { text: '你在廢墟中找到了一些古代遺物！這些可能很有價值。', items: { artifact: 1 } },
                { text: '你發現了一個隱藏的儲藏室，裡面有繩索和工具！', items: { rope: 2, wood: 3 } },
                { text: '你翻開一塊石板，下面有一些保存完好的物資。', items: { water: 2, meat: 2 } },
                { text: '你搜尋了很久，但只找到了一些無用的碎片。', items: {} },
                { text: '地板突然塌陷！你掉進了一個坑裡，受了傷。', damage: 25 }
            ];
            const result = findings[Math.floor(Math.random() * findings.length)];
            
            if (result.damage) {
                changeHealth(-result.damage);
            } else if (result.items) {
                for (let item in result.items) {
                    addItem(item, result.items[item]);
                }
            }
            return result.text;
        },
        choices: [
            { text: '🔙 返回', nextNode: 'ruins' }
        ]
    },
    
    ruinsStudy: {
        location: '🏛️ 古代廢墟',
        text: () => {
            addItem('artifact', 1);
            return '你仔細研究了牆上的古代文字。雖然你無法完全理解，但你發現了一些有趣的圖案，並拓印了下來。這些知識可能在未來有用。';
        },
        choices: [
            { text: '🔙 返回', nextNode: 'ruins' }
        ]
    },
    
    ruinsBasement: {
        location: '🏛️ 廢墟地下室',
        text: () => {
            const hasLight = gameState.hasFire || hasItem('wood', 3);
            if (!hasLight) {
                return '地下室一片漆黑，你看不清任何東西。你需要火把或者其他光源。';
            }
            
            const encounters = [
                { text: '地下室裡有一個寶箱！你打開後發現了弓箭和一些補給。', items: { bow: 1, water: 3, meat: 3 } },
                { text: '你發現了一個古代武器庫，但大部分武器都已經鏽蝕了。你只能拿走一些還能用的。', items: { spear: 1, rope: 2 } },
                { text: '地下室裡有一群蝙蝠！牠們受到驚嚇，襲擊了你。', damage: 15 },
                { text: '你在地下室的角落發現了大量的藥草和蘑菇。', items: { herb: 5, mushroom: 3 } }
            ];
            const result = encounters[Math.floor(Math.random() * encounters.length)];
            
            if (result.damage) {
                changeHealth(-result.damage);
            } else if (result.items) {
                for (let item in result.items) {
                    addItem(item, result.items[item]);
                }
            }
            return result.text;
        },
        choices: [
            { text: '🔙 返回廢墟', nextNode: 'ruins' }
        ]
    }
};

// 顯示節點
function showNode(nodeId) {
    const node = gameNodes[nodeId];
    gameState.currentNode = nodeId;
    
    // 更新位置
    document.getElementById('locationName').textContent = node.location;
    
    // 更新文字
    const text = typeof node.text === 'function' ? node.text() : node.text;
    document.getElementById('storyText').textContent = text;
    
    // 檢查遊戲結束
    if (gameState.health <= 0 || gameState.hunger <= 0 || gameState.thirst <= 0) {
        gameOver();
        return;
    }
    
    // 顯示選項
    const choicesContainer = document.getElementById('choicesContainer');
    choicesContainer.innerHTML = '';
    
    node.choices.forEach(choice => {
        // 檢查條件
        if (choice.condition && !choice.condition()) return;
        
        const button = document.createElement('button');
        button.className = 'choice-btn';
        button.textContent = choice.text;
        
        // 檢查需求
        const meetsRequirements = checkRequirements(choice.requires);
        if (!meetsRequirements) {
            button.disabled = true;
            button.textContent += ' (缺少資源)';
        }
        
        button.onclick = () => {
            if (choice.action) choice.action();
            showNode(choice.nextNode);
        };
        
        choicesContainer.appendChild(button);
    });
}

// 檢查需求
function checkRequirements(requires) {
    if (!requires) return true;
    for (let item in requires) {
        if (!hasItem(item, requires[item])) return false;
    }
    return true;
}

// 背包管理
function addItem(itemId, amount = 1) {
    if (!gameState.inventory[itemId]) {
        gameState.inventory[itemId] = 0;
    }
    gameState.inventory[itemId] += amount;
    updateInventory();
}

function removeItem(itemId, amount = 1) {
    if (gameState.inventory[itemId]) {
        gameState.inventory[itemId] -= amount;
        if (gameState.inventory[itemId] <= 0) {
            delete gameState.inventory[itemId];
        }
    }
    updateInventory();
}

function hasItem(itemId, amount = 1) {
    return gameState.inventory[itemId] >= amount;
}

// 數值改變
function changeHunger(amount) {
    gameState.hunger = Math.max(0, Math.min(100, gameState.hunger + amount));
    updateUI();
}

function changeThirst(amount) {
    gameState.thirst = Math.max(0, Math.min(100, gameState.thirst + amount));
    updateUI();
}

function changeHealth(amount) {
    gameState.health = Math.max(0, Math.min(100, gameState.health + amount));
    updateUI();
}

// 時間推進（修改版）
function passTime(hours) {
    const weather = weatherTypes[gameState.weather];
    const survivalBonus = getSkillBonus('survival');
    
    // 天氣影響移動時間
    const actualHours = hours * (weather.moveSpeed || 1.0);
    timeCounter += actualHours;
    
    // 每4小時換一個時段
    if (timeCounter >= 4) {
        timeCounter = 0;
        const times = ['morning', 'afternoon', 'evening', 'night'];
        const currentIndex = times.indexOf(gameState.timeOfDay);
        gameState.timeOfDay = times[(currentIndex + 1) % times.length];
        
        // 如果回到早晨，天數+1
        if (gameState.timeOfDay === 'morning') {
            gameState.day++;
            
            // 天氣變化
            gameState.weatherDuration--;
            if (gameState.weatherDuration <= 0) {
                changeWeather();
            }
        }
        
        // 生存技能經驗
        gainExp('survival', 5);
    }
    
    // 隨時間降低數值（生存技能減少消耗）
    const hungerLoss = 5 * actualHours * (weather.hungerRate || 1.0) / survivalBonus;
    const thirstLoss = 7 * actualHours * (weather.thirstRate || 1.0) / survivalBonus;
    
    changeHunger(-hungerLoss);
    changeThirst(-thirstLoss);
    
    // 天氣影響
    applyWeatherEffects();
    
    // 如果飢餓或口渴太低，扣血
    if (gameState.hunger < 20) changeHealth(-3 * actualHours);
    if (gameState.thirst < 20) changeHealth(-5 * actualHours);
    
    updateUI();
}

// 更新UI
function updateUI() {
    // 更新數值條
    document.getElementById('hungerBar').style.width = gameState.hunger + '%';
    document.getElementById('hungerValue').textContent = Math.floor(gameState.hunger);
    
    document.getElementById('thirstBar').style.width = gameState.thirst + '%';
    document.getElementById('thirstValue').textContent = Math.floor(gameState.thirst);
    
    document.getElementById('healthBar').style.width = gameState.health + '%';
    document.getElementById('healthValue').textContent = Math.floor(gameState.health);
    
    // 更新時間
    document.getElementById('dayCounter').textContent = `第 ${gameState.day} 天`;
    document.getElementById('timeOfDay').textContent = timeLabels[gameState.timeOfDay];
}

function updateInventory() {
    const inventoryList = document.getElementById('inventoryList');
    inventoryList.innerHTML = '';
    
    for (let itemId in gameState.inventory) {
        const item = items[itemId];
        const amount = gameState.inventory[itemId];
        const div = document.createElement('div');
        div.className = 'item';
        div.textContent = `${item.icon} ${item.name} ×${amount}`;
        inventoryList.appendChild(div);
    }
    
    if (Object.keys(gameState.inventory).length === 0) {
        inventoryList.textContent = '空空如也...';
    }
}

// 遊戲循環
function startGameLoop() {
    setInterval(() => {
        passTime(0.5);
    }, 10000); // 每10秒推進0.5小時
}

// 遊戲結束
function gameOver() {
    const storyText = document.getElementById('storyText');
    storyText.className = 'story-text game-over';
    
    let reason = '';
    if (gameState.health <= 0) reason = '你因受傷過重而死亡...';
    else if (gameState.hunger <= 0) reason = '你因飢餓而死亡...';
    else if (gameState.thirst <= 0) reason = '你因脫水而死亡...';
    
    storyText.innerHTML = `
        <h2>遊戲結束</h2>
        <p>${reason}</p>
        <p>你在荒野中生存了 ${gameState.day} 天。</p>
        <button class="choice-btn" onclick="location.reload()">重新開始</button>
    `;
    
    document.getElementById('choicesContainer').innerHTML = '';
}

// 初始化遊戲
function init() {
    changeWeather();
    updateSkillUI(); 
    updateUI();
    showNode(gameState.currentNode);
    startGameLoop();
}
// 啟動遊戲
init();
