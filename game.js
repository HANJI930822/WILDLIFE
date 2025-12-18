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
        hunting: { level: 1, exp: 0},
        crafting: { level: 1, exp: 0},
        gathering: { level: 1, exp: 0},
        survival: { level: 1, exp: 0}
    },
    character: null,
    maxCapacity: 20 
};
// ==================== 身分系統 ====================
const characterClasses = {
    hunter: {
        id: 'hunter',
        name: '獵人',
        icon: '🏹',
        description: '精通狩獵技巧的野外生存專家',
        bonuses: {
            hunting: 2,
            survival: 1,
            huntingSuccessRate: 0.3,
            meatBonus: 0.5
        },
        startingItems: {
            bow: 1,
            rope: 2,
            jerky: 2
        },
        startingEquipment: {
            weapon: 'bow'
        }
    },
    gatherer: {
        id: 'gatherer',
        name: '採集者',
        icon: '🌿',
        description: '熟知各種植物和草藥的自然行家',
        bonuses: {
            gathering: 2,
            survival: 1,
            gatheringBonus: 0.5,
            herbEffect: 0.3
        },
        startingItems: {
            herb: 3,
            berry: 3,
            rope: 2
        }
    },
    craftsman: {
        id: 'craftsman',
        name: '工匠',
        icon: '🔨',
        description: '擅長製作各種工具和裝備的巧手匠人',
        bonuses: {
            crafting: 2,
            gathering: 1,
            craftingCostReduction: 0.3,
            durabilityBonus: 0.5
        },
        startingItems: {
            wood: 3,
            stone: 3,
            rope: 1
        },
        startingEquipment: {
            weapon: 'axe'
        }
    },
    explorer: {
        id: 'explorer',
        name: '探險家',
        icon: '🗺️',
        description: '經驗豐富的旅行者，適應力極強',
        bonuses: {
            survival: 2,
            hunting: 1,
            gathering: 1,
            crafting: 1,
            capacityBonus: 5,
            movementCostReduction: 0.2
        },
        startingItems: {
            fish: 2,
            water: 2,
            rope: 1
        },
        startingEquipment: {
            accessory: 'waterBottle'
        }
    },
    warrior: {
        id: 'warrior',
        name: '戰士',
        icon: '⚔️',
        description: '強壯勇敢的戰鬥專家，生命力頑強',
        bonuses: {
            hunting: 1,
            survival: 1,
            maxHealthBonus: 20,
            combatDamageBonus: 0.25
        },
        startingItems: {
            meat: 2,
            water: 1
        },
        startingEquipment: {
            weapon: 'spear',
            armor: 'leatherArmor'
        }
    },
    healer: {
        id: 'healer',
        name: '醫者',
        icon: '💊',
        description: '精通醫術的治療師，善於照顧傷患',
        bonuses: {
            gathering: 1,
            crafting: 1,
            healingBonus: 0.5,
            diseaseResistance: 0.3
        },
        startingItems: {
            herb: 5,
            rope: 2,
            water: 2
        }
    }
};

let selectedCharacter = null;

// 選擇身分
function selectCharacter(characterId) {
    selectedCharacter = characterId;
    
    // 移除所有選中狀態
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // 添加選中狀態
    const selectedCard = document.querySelector(`[data-character="${characterId}"]`);
    selectedCard.classList.add('selected');
    
    // 啟用確認按鈕
    document.getElementById('confirmCharacterBtn').disabled = false;
}

// 確認身分選擇
function confirmCharacter() {
    if (!selectedCharacter) return;
    
    const characterScreen = document.getElementById('characterScreen');
    characterScreen.style.animation = 'fadeOut 0.5s ease-out forwards';
    
    setTimeout(() => {
        characterScreen.classList.add('hidden');
        initializeWithCharacter(selectedCharacter);
    }, 500);
}

// 根據身分初始化遊戲
function initializeWithCharacter(characterId) {
    const character = characterClasses[characterId];
    
    // 保存選擇的身分
    gameState.character = characterId;
    
    // 應用技能加成
    if (character.bonuses.hunting) {
        gameState.skills.hunting.level += character.bonuses.hunting;
    }
    if (character.bonuses.gathering) {
        gameState.skills.gathering.level += character.bonuses.gathering;
    }
    if (character.bonuses.crafting) {
        gameState.skills.crafting.level += character.bonuses.crafting;
    }
    if (character.bonuses.survival) {
        gameState.skills.survival.level += character.bonuses.survival;
    }
    
    // 應用最大生命值加成
    if (character.bonuses.maxHealthBonus) {
        gameState.health += character.bonuses.maxHealthBonus;
    }
    
    // 應用背包容量加成
    if (character.bonuses.capacityBonus) {
        gameState.maxCapacity += character.bonuses.capacityBonus;
    }
    
    // 添加起始物品
    for (let itemId in character.startingItems) {
        const quantity = character.startingItems[itemId];
        gameState.inventory[itemId] = (gameState.inventory[itemId] || 0) + quantity;
    }
    
    // 裝備起始裝備
    if (character.startingEquipment) {
        for (let slot in character.startingEquipment) {
            const equipId = character.startingEquipment[slot];
            if (equipmentTypes[equipId]) {
                currentEquipment[slot] = {
                    id: equipId,
                    durability: equipmentTypes[equipId].durability
                };
            }
        }
    }
    
    // 初始化遊戲
    changeWeather();
    updateSkillUI();
    updateEquipmentUI();
    updateStatusEffectsUI();
    updateUI();
    updateInventory();
    showNode(gameState.currentNode);
    updateAchievementUI();
    startGameLoop();
    
    // 顯示歡迎訊息
    const storyText = document.getElementById('storyText');
    storyText.innerHTML = `<h2>🎭 ${character.icon} ${character.name}</h2><p>${character.description}</p><p>你的荒野求生之旅開始了...</p>`;
}

// 獲取身分加成
function getCharacterBonus(bonusType) {
    if (!gameState.character) return 0;
    const character = characterClasses[gameState.character];
    return character.bonuses[bonusType] || 0;
}
function hasCharacterBonus(bonusType) {
    return getCharacterBonus(bonusType) > 0;
}

// 修改 startGame 函數
function startGame() {
    const tutorialScreen = document.getElementById('tutorialScreen');
    tutorialScreen.style.animation = 'fadeOut 0.5s ease-out forwards';
    
    setTimeout(() => {
        tutorialScreen.classList.add('hidden');
        
        // 檢查是否有自動存檔
        const hasAutoSave = localStorage.getItem('wildernessGame_auto');
        if (hasAutoSave && confirm('發現自動存檔，是否繼續上次的遊戲？')) {
            loadGame('auto');
        } else {
            // 顯示身分選擇畫面
            document.getElementById('characterScreen').classList.remove('hidden');
        }
    }, 500);
}


// ==================== 成就系統 ====================
const achievements = {
    firstHunt: {
        id: 'firstHunt',
        icon: '🏹',
        title: '首次狩獵',
        description: '成功獵殺第一個動物',
        reward: '狩獵經驗 +50',
        unlocked: false,
        progress: 0,
        maxProgress: 1
    },
    firstCraft: {
        id: 'firstCraft',
        icon: '🔨',
        title: '工匠學徒',
        description: '製作第一個工具',
        reward: '製作經驗 +50',
        unlocked: false,
        progress: 0,
        maxProgress: 1
    },
    survivor7Days: {
        id: 'survivor7Days',
        icon: '📅',
        title: '生存者',
        description: '在荒野中生存7天',
        reward: '生存經驗 +100',
        unlocked: false,
        progress: 0,
        maxProgress: 7
    },
    survivor30Days: {
        id: 'survivor30Days',
        icon: '🏆',
        title: '荒野大師',
        description: '在荒野中生存30天',
        reward: '所有技能經驗 +200',
        unlocked: false,
        progress: 0,
        maxProgress: 30
    },
    hunter10: {
        id: 'hunter10',
        icon: '🎯',
        title: '經驗獵手',
        description: '成功獵殺10個動物',
        reward: '狩獵技能 +1級',
        unlocked: false,
        progress: 0,
        maxProgress: 10
    },
    exploreAll: {
        id: 'exploreAll',
        icon: '🗺️',
        title: '探險家',
        description: '探索所有地點',
        reward: '探索經驗 +150',
        unlocked: false,
        progress: 0,
        maxProgress: 5,
        checkProgress: () => {
            let count = 0;
            if (gameState.hasVisitedMountain) count++;
            if (gameState.hasVisitedSwamp) count++;
            if (gameState.hasVisitedRuins) count++;
            if (gameState.hasBuiltShelter) count++;
            count++; // 森林和河邊算已探索
            return count;
        }
    },
    skillMaster: {
        id: 'skillMaster',
        icon: '⭐',
        title: '技能大師',
        description: '將任意技能提升到10級',
        reward: '經驗獲取 +20%',
        unlocked: false,
        progress: 0,
        maxProgress: 10
    },
    craftAll: {
        id: 'craftAll',
        icon: '🛠️',
        title: '全能工匠',
        description: '製作所有類型的工具',
        reward: '製作技能 +2級',
        unlocked: false,
        progress: 0,
        maxProgress: 5
    },
    richCollector: {
        id: 'richCollector',
        icon: '💰',
        title: '收藏家',
        description: '同時擁有10種不同物品',
        reward: '背包容量 +5',
        unlocked: false,
        progress: 0,
        maxProgress: 10
    },
    healthMaster: {
        id: 'healthMaster',
        icon: '❤️',
        title: '完美狀態',
        description: '維持滿血、滿飽食、滿水分度過一整天',
        reward: '最大生命值 +10',
        unlocked: false,
        progress: 0,
        maxProgress: 1
    },
    buildHome: {
        id: 'buildHome',
        icon: '🏠',
        title: '安家立業',
        description: '建造庇護所並生起火堆',
        reward: '建築經驗 +100',
        unlocked: false,
        progress: 0,
        maxProgress: 2
    },
    weatherSurvivor: {
        id: 'weatherSurvivor',
        icon: '⛈️',
        title: '風暴倖存者',
        description: '在暴風雨中生存下來',
        reward: '生存經驗 +75',
        unlocked: false,
        progress: 0,
        maxProgress: 1
    },
    treasureHunter: {
        id: 'treasureHunter',
        icon: '🗿',
        title: '尋寶獵人',
        description: '找到5個古代遺物',
        reward: '稀有物品發現率 +10%',
        unlocked: false,
        progress: 0,
        maxProgress: 5
    },
    masterCrafter: {
        id: 'masterCrafter',
        icon: '👑',
        title: '傳奇工匠',
        description: '製作弓箭、斧頭、長矛',
        reward: '製作速度 +30%',
        unlocked: false,
        progress: 0,
        maxProgress: 3
    },
    deathDefy: {
        id: 'deathDefy',
        icon: '💀',
        title: '死裡逃生',
        description: '在生命值低於10時恢復到滿血',
        reward: '額外生命 +20',
        unlocked: false,
        progress: 0,
        maxProgress: 1
    }
};

// 檢查成就
function checkAchievement(achievementId, increment = 1) {
    const achievement = achievements[achievementId];
    if (!achievement || achievement.unlocked) return;
    
    // 特殊檢查函數
    if (achievement.checkProgress) {
        achievement.progress = achievement.checkProgress();
    } else {
        achievement.progress += increment;
    }
    
    // 檢查是否解鎖
    if (achievement.progress >= achievement.maxProgress) {
        unlockAchievement(achievementId);
    }
    
    updateAchievementUI();
}

// 解鎖成就
function unlockAchievement(achievementId) {
    const achievement = achievements[achievementId];
    if (!achievement || achievement.unlocked) return;
    
    achievement.unlocked = true;
    showAchievementNotification(achievement);
    giveAchievementReward(achievement);
    saveGame('auto'); // 自動保存
}

// 顯示成就通知
function showAchievementNotification(achievement) {
    const notification = document.getElementById('achievementNotification');
    notification.innerHTML = `
        <h3>${achievement.icon} 成就解鎖！</h3>
        <p><strong>${achievement.title}</strong></p>
        <p>${achievement.description}</p>
        <p class="reward-text">🎁 獎勵：${achievement.reward}</p>
    `;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// 給予成就獎勵
function giveAchievementReward(achievement) {
    switch(achievement.id) {
        case 'firstHunt':
            gainExp('hunting', 50);
            break;
        case 'firstCraft':
            gainExp('crafting', 50);
            break;
        case 'survivor7Days':
            gainExp('survival', 100);
            break;
        case 'survivor30Days':
            gainExp('hunting', 200);
            gainExp('crafting', 200);
            gainExp('gathering', 200);
            gainExp('survival', 200);
            break;
        case 'hunter10':
            if (gameState.skills.hunting) {
                gameState.skills.hunting.level++;
                updateSkillUI();
            }
            break;
        case 'exploreAll':
            gainExp('survival', 150);
            break;
        case 'craftAll':
            if (gameState.skills.crafting) {
                gameState.skills.crafting.level += 2;
                updateSkillUI();
            }
            break;
        case 'buildHome':
            gainExp('crafting', 100);
            break;
        case 'weatherSurvivor':
            gainExp('survival', 75);
            break;
        case 'treasureHunter':
            // 稀有物品發現率提升（可以在後續實現）
            break;
        case 'masterCrafter':
            // 製作速度提升（可以在後續實現）
            break;
        case 'deathDefy':
            gameState.health = Math.min(120, gameState.health + 20);
            updateUI();
            break;
    }
}

// 更新成就UI
function updateAchievementUI() {
    const unlockedCount = Object.values(achievements).filter(a => a.unlocked).length;
    const totalCount = Object.keys(achievements).length;
    
    document.getElementById('achievementCount').textContent = unlockedCount;
    document.getElementById('totalAchievements').textContent = totalCount;
}

// 切換成就窗口
function toggleAchievements() {
    const modal = document.getElementById('achievementModal');
    modal.classList.toggle('show');
    
    if (modal.classList.contains('show')) {
        renderAchievements();
    }
}

// 渲染成就列表
function renderAchievements() {
    const list = document.getElementById('achievementList');
    list.innerHTML = '';
    
    for (let key in achievements) {
        const achievement = achievements[key];
        const div = document.createElement('div');
        div.className = `achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}`;
        
        let progressText = '';
        if (!achievement.unlocked && achievement.maxProgress > 1) {
            progressText = `<div class="achievement-progress">進度：${achievement.progress}/${achievement.maxProgress}</div>`;
        }
        
        div.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-info">
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-desc">${achievement.description}</div>
                ${achievement.unlocked ? `<div class="achievement-reward">✅ 已解鎖</div>` : progressText}
                ${!achievement.unlocked ? `<div class="achievement-reward">🎁 ${achievement.reward}</div>` : ''}
            </div>
        `;
        list.appendChild(div);
    }
}

// ==================== 存檔系統 ====================

// 快速存檔
function quickSave() {
    saveGame('quick');
    showSaveNotification('快速存檔成功！');
}

// 保存遊戲
function saveGame(slotName) {
    const saveData = {
        gameState: JSON.parse(JSON.stringify(gameState)),
        achievements: JSON.parse(JSON.stringify(achievements)),
        timestamp: Date.now(),
        version: '1.0'
    };
    
    try {
        localStorage.setItem(`wildernessGame_${slotName}`, JSON.stringify(saveData));
        return true;
    } catch (e) {
        console.error('存檔失敗:', e);
        alert('存檔失敗！可能是瀏覽器儲存空間不足。');
        return false;
    }
}

// 載入遊戲
function loadGame(slotName) {
    try {
        const saveData = localStorage.getItem(`wildernessGame_${slotName}`);
        if (!saveData) return false;
        
        const data = JSON.parse(saveData);
        
        // 恢復遊戲狀態
        Object.assign(gameState, data.gameState);
        Object.assign(achievements, data.achievements);
        
        // 確保身分資訊被載入
        if (!gameState.character && data.gameState.character) {
            gameState.character = data.gameState.character;
        }
        
        // 更新UI
        changeWeather();
        updateUI();
        updateSkillUI();
        updateWeatherUI();
        updateInventory();
        updateAchievementUI();
        updateEquipmentUI();
        updateStatusEffectsUI();
        showNode(gameState.currentNode);
        startGameLoop();
        
        showSaveNotification('讀取存檔成功！');
        
        // 隱藏身分選擇和教學畫面
        document.getElementById('characterScreen').classList.add('hidden');
        document.getElementById('tutorialScreen').classList.add('hidden');
        
        return true;
    } catch (e) {
        console.error('讀檔失敗:', e);
        alert('讀檔失敗！存檔可能已損壞。');
        return false;
    }
}

// 刪除存檔
function deleteSave(slotName) {
    if (confirm('確定要刪除這個存檔嗎？此操作無法撤銷！')) {
        localStorage.removeItem(`wildernessGame_${slotName}`);
        renderSaveSlots();
        showSaveNotification('存檔已刪除');
    }
}

// 獲取存檔信息
function getSaveInfo(slotName) {
    try {
        const saveData = localStorage.getItem(`wildernessGame_${slotName}`);
        if (!saveData) return null;
        
        const data = JSON.parse(saveData);
        return {
            day: data.gameState.day,
            health: Math.floor(data.gameState.health),
            location: data.gameState.currentNode,
            timestamp: data.timestamp
        };
    } catch (e) {
        return null;
    }
}

// 切換存檔菜單
function toggleSaveMenu() {
    const modal = document.getElementById('saveModal');
    modal.classList.toggle('show');
    
    if (modal.classList.contains('show')) {
        renderSaveSlots();
    }
}

// 渲染存檔槽
function renderSaveSlots() {
    const container = document.getElementById('saveSlots');
    container.innerHTML = '';
    
    const slots = ['slot1', 'slot2', 'slot3', 'auto', 'quick'];
    const slotNames = {
        slot1: '存檔位置 1',
        slot2: '存檔位置 2',
        slot3: '存檔位置 3',
        auto: '自動存檔',
        quick: '快速存檔'
    };
    
    slots.forEach(slotName => {
        const saveInfo = getSaveInfo(slotName);
        const div = document.createElement('div');
        div.className = `save-slot ${saveInfo ? 'has-data' : 'empty'}`;
        
        if (saveInfo) {
            const date = new Date(saveInfo.timestamp);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            div.innerHTML = `
                <div class="slot-header">
                    <div class="slot-title">${slotNames[slotName]}</div>
                    <div class="slot-actions">
                        ${slotName !== 'auto' ? `<button class="slot-btn save" onclick="saveGame('${slotName}'); renderSaveSlots(); showSaveNotification('存檔成功！')">保存</button>` : ''}
                        <button class="slot-btn load" onclick="loadGame('${slotName}'); toggleSaveMenu()">載入</button>
                        ${slotName !== 'auto' ? `<button class="slot-btn delete" onclick="deleteSave('${slotName}')">刪除</button>` : ''}
                    </div>
                </div>
                <div class="slot-info">
                    <div class="info-item">
                        <span class="info-label">📅 天數：</span>
                        <span>第 ${saveInfo.day} 天</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">❤️ 健康：</span>
                        <span>${saveInfo.health}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">🕐 時間：</span>
                        <span>${dateStr}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">📍 位置：</span>
                        <span>${gameNodes[saveInfo.location]?.location || '未知'}</span>
                    </div>
                </div>
            `;
        } else {
            div.innerHTML = `
                <div class="slot-header">
                    <div class="slot-title">${slotNames[slotName]}</div>
                    <div class="slot-actions">
                        ${slotName !== 'auto' && slotName !== 'quick' ? `<button class="slot-btn save" onclick="saveGame('${slotName}'); renderSaveSlots(); showSaveNotification('存檔成功！')">保存到此位置</button>` : ''}
                    </div>
                </div>
                <div class="slot-empty-text">空存檔位置</div>
            `;
        }
        
        container.appendChild(div);
    });
}

// 顯示存檔通知
function showSaveNotification(message) {
    const notification = document.getElementById('achievementNotification');
    notification.innerHTML = `
        <h3>💾 ${message}</h3>
    `;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// 自動存檔（每次做選擇時觸發）
function autoSave() {
    saveGame('auto');
}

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
    mushroom: { name: '蘑菇', icon: '🍄' },
    jerky: { name: '肉乾', icon: '🥩' },
    bread: { name: '麵包', icon: '🍞' },
    bandage: { name: '繃帶', icon: '🩹' },
};
// 裝備系統繁體中文
const equipmentTypes = {
    spear: {
        name: '長矛',
        description: '簡單的木製長矛，適合近距離狩獵'
    },
    bow: {
        name: '弓箭',
        description: '遠程武器，大幅提高狩獵成功率'
    },
    axe: {
        name: '斧頭',
        description: '不僅可以戰鬥，還能提高木材採集效率'
    },
    leatherArmor: {
        name: '獸皮衣',
        description: '用獸皮製成的衣服，提供基礎防護和保暖'
    },
    reinforcedArmor: {
        name: '強化護甲',
        description: '用獸皮和石頭加固的護甲，提供更好的防護'
    },
    smallBag: {
        name: '小背包',
        description: '增加5格背包容量'
    },
    largeBag: {
        name: '大背包',
        description: '增加10格背包容量'
    },
    waterBottle: {
        name: '水袋',
        description: '可攜帶5份水，降低口渴速度20%'
    },
    compass: {
        name: '指南針',
        description: '移動速度提升30%，永不損壞'
    }
};

// 当前装备
const currentEquipment = {
    weapon: null,
    armor: null,
    bag: null,
    accessory: null
};

// 装备物品
function equipItem(itemId) {
    const equipment = equipmentTypes[itemId];
    if (!equipment) return false;
    
    // 检查是否有这个物品
    if (!hasItem(itemId)) {
        alert('你没有这个装备！');
        return false;
    }
    
    // 卸下当前装备
    if (currentEquipment[equipment.type]) {
        unequipItem(equipment.type);
    }
    
    // 装备新物品
    currentEquipment[equipment.type] = {
        id: itemId,
        durability: equipment.durability
    };
    
    // 从背包移除
    removeItem(itemId, 1);
    
    updateEquipmentUI();
    return true;
}

// 卸下装备
function unequipItem(slotType) {
    const equipped = currentEquipment[slotType];
    if (!equipped) return false;
    
    // 放回背包
    addItem(equipped.id, 1);
    
    // 清空装备槽
    currentEquipment[slotType] = null;
    
    updateEquipmentUI();
    return true;
}

// 更新装备UI
function updateEquipmentUI() {
    const slots = ['weapon', 'armor', 'bag', 'accessory'];
    
    slots.forEach(slotType => {
        const slotElement = document.getElementById(`${slotType}Slot`);
        const equipped = currentEquipment[slotType];
        const slotDiv = document.querySelector(`[data-slot="${slotType}"]`);
        
        if (equipped) {
            const equipData = equipmentTypes[equipped.id];
            slotElement.textContent = equipData.name;
            slotDiv.classList.add('equipped');
            
            // 显示耐久度
            let durabilityHTML = slotDiv.querySelector('.equipment-durability');
            if (!durabilityHTML) {
                durabilityHTML = document.createElement('div');
                durabilityHTML.className = 'equipment-durability';
                durabilityHTML.innerHTML = '<div class="durability-bar"></div>';
                slotDiv.appendChild(durabilityHTML);
            }
            
            const durabilityPercent = (equipped.durability / equipData.maxDurability) * 100;
            const durabilityBar = durabilityHTML.querySelector('.durability-bar');
            durabilityBar.style.width = durabilityPercent + '%';
            
            if (durabilityPercent < 30) {
                durabilityBar.classList.add('low');
            } else if (durabilityPercent < 60) {
                durabilityBar.classList.add('medium');
            } else {
                durabilityBar.classList.remove('low', 'medium');
            }
        } else {
            slotElement.textContent = '空';
            slotDiv.classList.remove('equipped');
            const durabilityHTML = slotDiv.querySelector('.equipment-durability');
            if (durabilityHTML) durabilityHTML.remove();
        }
    });
}

// 装备磨损
function damageEquipment(slotType, damage = 1) {
    const equipped = currentEquipment[slotType];
    if (!equipped) return;
    
    equipped.durability -= damage;
    
    if (equipped.durability <= 0) {
        alert(`你的${equipmentTypes[equipped.id].name}已损坏！`);
        currentEquipment[slotType] = null;
    }
    
    updateEquipmentUI();
}

// 获取装备加成
function getEquipmentBonus(statName) {
    let bonus = 0;
    
    for (let slotType in currentEquipment) {
        const equipped = currentEquipment[slotType];
        if (equipped) {
            const equipData = equipmentTypes[equipped.id];
            if (equipData.stats[statName]) {
                bonus += equipData.stats[statName];
            }
        }
    }
    
    return bonus;
}

// 疾病系統繁體中文
const diseaseTypes = {
    cold: {
        name: '感冒',
        description: '你感冒了，體力下降',
        cure: '休息並使用藥草',
        causes: ['雨天未庇護', '夜晚溫度過低']
    },
    poisoned: {
        name: '中毒',
        description: '你中毒了，持續失血',
        cure: '使用藥草',
        causes: ['食用有毒蘑菇', '被毒蛇咬傷']
    },
    broken: {
        name: '骨折',
        description: '你的骨頭斷了，行動困難',
        cure: '長時間休息',
        causes: ['從高處跌落', '被熊攻擊']
    },
    exhausted: {
        name: '疲勞',
        description: '你太累了，所有行動效率降低',
        cure: '睡覺休息',
        causes: ['長時間不休息']
    },
    overheated: {
        name: '中暑',
        description: '天氣太熱，你中暑了',
        cure: '喝水並找陰涼處',
        causes: ['晴天長時間曝曬']
    },
    freezing: {
        name: '失溫',
        description: '你的體溫過低',
        cure: '生火取暖或穿上護甲',
        causes: ['暴風雨中無護甲', '夜晚無火堆']
    },
    wellFed: {
        name: '飽食',
        description: '你吃得很好，體力充沛',
        isPositive: true,
        causes: ['進食優質食物']
    },
    blessed: {
        name: '祝福',
        description: '古代遺物的神秘力量保護著你',
        isPositive: true,
        causes: ['攜帶古代遺物']
    }
};

// 当前状态效果
const activeEffects = {};

// 添加状态效果
function addStatusEffect(effectId, duration = 24) {
    const effect = diseaseTypes[effectId];
    if (!effect) return;
    
    // 如果已存在，延长时间
    if (activeEffects[effectId]) {
        activeEffects[effectId].duration += duration;
    } else {
        activeEffects[effectId] = {
            ...effect,
            duration: duration,
            startTime: Date.now()
        };
        
        // 显示通知（负面效果）
        if (!effect.isPositive) {
            showStatusNotification(effect, true);
        }
    }
    
    updateStatusEffectsUI();
}

// 移除状态效果
function removeStatusEffect(effectId) {
    const effect = activeEffects[effectId];
    if (!effect) return;
    
    delete activeEffects[effectId];
    
    // 显示治愈通知
    if (!effect.isPositive) {
        showStatusNotification(effect, false);
    }
    
    updateStatusEffectsUI();
}

// 更新状态效果（每小时调用）
function updateStatusEffects(hours = 1) {
    for (let effectId in activeEffects) {
        const effect = activeEffects[effectId];
        effect.duration -= hours;
        
        // 应用持续伤害
        if (effect.effects.healthLoss) {
            changeHealth(-effect.effects.healthLoss * hours);
        }
        
        // 持续时间结束
        if (effect.duration <= 0) {
            removeStatusEffect(effectId);
        }
    }
    
    updateStatusEffectsUI();
}

// 显示状态通知
function showStatusNotification(effect, isAdded) {
    const notification = document.getElementById('achievementNotification');
    notification.innerHTML = `
        <h3>${effect.icon} ${isAdded ? '获得状态' : '状态解除'}</h3>
        <p><strong>${effect.name}</strong></p>
        <p>${effect.description}</p>
        ${isAdded && effect.cure ? `<p class="reward-text">💊 治疗方法：${effect.cure}</p>` : ''}
    `;
    notification.style.background = isAdded && !effect.isPositive ? 
        'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)' : 
        'linear-gradient(135deg, #27ae60 0%, #229954 100%)';
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
        notification.style.background = '';
    }, 3000);
}

// 更新状态效果UI
function updateStatusEffectsUI() {
    const container = document.getElementById('statusEffectsList');
    container.innerHTML = '';
    
    const effectCount = Object.keys(activeEffects).length;
    
    if (effectCount === 0) {
        container.innerHTML = '<div class="no-effects">无异常状态</div>';
        return;
    }
    
    for (let effectId in activeEffects) {
        const effect = activeEffects[effectId];
        const div = document.createElement('div');
        div.className = `status-effect-item ${effect.isPositive ? 'positive' : 'negative'}`;
        
        const durationText = effect.duration > 24 ? 
            `${Math.floor(effect.duration / 24)}天` : 
            `${Math.floor(effect.duration)}小时`;
        
        div.innerHTML = `
            <div class="effect-icon">${effect.icon}</div>
            <div class="effect-info">
                <div class="effect-name">${effect.name} (${durationText})</div>
                <div class="effect-desc">${effect.description}</div>
                ${effect.cure ? `<div class="effect-cure">💊 ${effect.cure}</div>` : ''}
            </div>
        `;
        container.appendChild(div);
    }
}

// 获取状态效果影响
function getStatusEffectModifier(type) {
    let modifier = 1.0;
    let addition = 0;
    
    for (let effectId in activeEffects) {
        const effect = activeEffects[effectId];
        
        if (effect.effects[type]) {
            if (type.includes('Rate') || type.includes('Speed') || type === 'allSkills') {
                modifier *= (1 + effect.effects[type]);
            } else {
                addition += effect.effects[type];
            }
        }
    }
    
    return { modifier, addition };
}

// 尝试治疗疾病
function tryHealDisease(diseaseId) {
    const effect = activeEffects[diseaseId];
    if (!effect) return false;
    
    switch(diseaseId) {
        case 'cold':
            if (hasItem('herb', 2)) {
                removeItem('herb', 2);
                removeStatusEffect('cold');
                return true;
            }
            break;
        case 'poisoned':
            if (hasItem('herb', 1)) {
                removeItem('herb', 1);
                removeStatusEffect('poisoned');
                return true;
            }
            break;
        case 'broken':
            // 需要长时间休息
            return false;
        case 'exhausted':
            // 需要睡觉
            return false;
        case 'overheated':
            if (hasItem('water', 2)) {
                removeItem('water', 2);
                removeStatusEffect('overheated');
                return true;
            }
            break;
        case 'freezing':
            if (gameState.hasFire || currentEquipment.armor) {
                removeStatusEffect('freezing');
                return true;
            }
            break;
    }
    
    return false;
}

// 检查环境疾病触发
function checkEnvironmentalDiseases() {
    const weather = weatherTypes[gameState.weather];
    
    // 雨天或暴风雨未庇护 -> 感冒
    if ((gameState.weather === 'rainy' || gameState.weather === 'storm') && 
        !gameState.hasBuiltShelter && 
        !currentEquipment.armor && 
        Math.random() < 0.3) {
        addStatusEffect('cold', 48);
    }
    
    // 暴风雨未庇护 -> 失温
    if (gameState.weather === 'storm' && 
        !gameState.hasBuiltShelter && 
        !getEquipmentBonus('coldResist') &&
        Math.random() < 0.4) {
        addStatusEffect('freezing', 24);
    }
    
    // 晴天长时间暴晒 -> 中暑
    if (gameState.weather === 'sunny' && 
        gameState.timeOfDay === 'afternoon' &&
        !getEquipmentBonus('heatResist') &&
        Math.random() < 0.2) {
        addStatusEffect('overheated', 12);
    }
    
    // 长时间不休息 -> 疲劳
    if (timeCounter >= 20 && Math.random() < 0.3) {
        addStatusEffect('exhausted', 24);
    }
}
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

// 时间推进（修改版）
function passTime(hours) {
    const weather = weatherTypes[gameState.weather] || weatherTypes.sunny;
    const survivalBonus = getSkillBonus('survival');
    
    // 状态效果影响
    const speedModifier = getStatusEffectModifier('moveSpeed');
    const effectiveSpeed = weather.moveSpeed * speedModifier.modifier;
    
    // 装备影响移动速度
    const travelSpeedBonus = getEquipmentBonus('travelSpeed');
    const actualHours = hours * effectiveSpeed / (1 + travelSpeedBonus);
    
    timeCounter += actualHours;
    
    // 每4小时换一个时段
    if (timeCounter >= 4) {
        timeCounter = 0;
        const times = ['morning', 'afternoon', 'evening', 'night'];
        const currentIndex = times.indexOf(gameState.timeOfDay);
        gameState.timeOfDay = times[(currentIndex + 1) % times.length];
        
        // 更新状态效果
        updateStatusEffects(4);
        
        // 检查环境疾病
        checkEnvironmentalDiseases();
        
        if (gameState.timeOfDay === 'morning') {
            gameState.day++;
            
            gameState.weatherDuration--;
            if (gameState.weatherDuration <= 0) {
                changeWeather();
            }
            
            // 检查生存成就
            checkAchievement('survivor7Days', gameState.day >= 7 ? 1 : 0);
            checkAchievement('survivor30Days', gameState.day >= 30 ? 1 : 0);
        }
        
        gainExp('survival', 5);
    }
    
    // 状态效果影响消耗速率
    const hungerRateModifier = getStatusEffectModifier('hungerRate');
    const thirstRateModifier = getStatusEffectModifier('thirstRate');
    const thirstReduction = getEquipmentBonus('thirstReduction');
    
    const hungerLoss = 5 * actualHours * weather.hungerRate * hungerRateModifier.modifier / survivalBonus;
    const thirstLoss = 7 * actualHours * weather.thirstRate * thirstRateModifier.modifier * (1 - thirstReduction) / survivalBonus;
    
    changeHunger(-hungerLoss);
    changeThirst(-thirstLoss);
    
    applyWeatherEffects();
    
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
        
        // 應用採集者身分的採集加成
        const characterGatherBonus = hasCharacterBonus('gatheringBonus') ? 
            (1 + getCharacterBonus('gatheringBonus')) : 1.0;
        
        const totalBonus = gatheringBonus * (weather.gatherBonus || 1.0) * characterGatherBonus;
        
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
    location: '🏕️ 你的营地',
    text: () => {
        let healAmount = 30;
        
        // 應用醫者身分的治療加成
        if (hasCharacterBonus('healingBonus')) {
            healAmount = Math.floor(healAmount * (1 + getCharacterBonus('healingBonus')));
        }
        
        changeHealth(healAmount);
        changeHunger(-15);
        changeThirst(-15);
        
        // 休息可以缓解某些状态
        if (activeEffects.exhausted) {
            removeStatusEffect('exhausted');
        }
        if (activeEffects.broken) {
            activeEffects.broken.duration -= 12;
            if (activeEffects.broken.duration <= 0) {
                removeStatusEffect('broken');
            }
        }
        
        return `你休息了一会儿，恢复了 ${healAmount} 点健康值。但你感到更饿更渴了。`;
    },
    choices: [
        { text: '💊 使用药草治疗', nextNode: 'healWithHerb', condition: () => hasItem('herb') },
        { text: '🔙 返回营地', nextNode: 'buildShelter' }
    ]
},

healWithHerb: {
    location: '🏕️ 你的营地',
    text: () => {
        let healed = [];
        
        // 尝试治疗所有可治疗的疾病
        if (activeEffects.cold && hasItem('herb', 2)) {
            tryHealDisease('cold');
            healed.push('感冒');
        } else if (activeEffects.poisoned && hasItem('herb', 1)) {
            tryHealDisease('poisoned');
            healed.push('中毒');
        }
        
        if (healed.length > 0) {
            return `你使用药草治疗了：${healed.join('、')}。感觉好多了！`;
        } else {
            return '你当前的状态无法用药草治疗，或者药草不足。';
        }
    },
    choices: [
        { text: '🔙 返回', nextNode: 'rest' }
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
            { text: '🦌 製作獸皮衣（5獸皮 + 2繩索）', nextNode: 'craftLeatherArmor', requires: { pelt: 5, rope: 2 } },
            { text: '💧 制作（4兽皮 + 2绳索）', nextNode: 'craftWaterBottle', requires: { pelt: 4, rope: 2 } },
            { text: '🎒 制作小背包（3兽皮 + 2绳索）', nextNode: 'craftSmallBag', requires: { pelt: 3, rope: 2 } },
            { text: '🔙 返回營地', nextNode: 'buildShelter' },
    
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
    craftLeatherArmor: {
    location: '🏕️ 你的营地',
    text: () => {
        removeItem('pelt', 5);
        removeItem('rope', 2);
        addItem('leatherArmor', 1);
        passTime(3);
        gainExp('crafting', 30);
        checkAchievement('craftAll');
        return '你制作了兽皮衣！这将为你提供防护和保暖。（制作经验 +30）';
    },
    choices: [
        { text: '⚔️ 装备兽皮衣', nextNode: 'craft', action: () => equipItem('leatherArmor') },
        { text: '🔙 返回', nextNode: 'craft' }
    ]
},

    craftWaterBottle: {
        location: '🏕️ 你的营地',
        text: () => {
            removeItem('pelt', 4);
            removeItem('rope', 2);
            addItem('waterBottle', 1);
            passTime(2);
            gainExp('crafting', 25);
            return '你制作了水袋！现在可以携带更多水，口渴速度也会降低。（制作经验 +25）';
        },
        choices: [
            { text: '💧 装备水袋', nextNode: 'craft', action: () => equipItem('waterBottle') },
            { text: '🔙 返回', nextNode: 'craft' }
        ]
    },

    craftSmallBag: {
        location: '🏕️ 你的营地',
        text: () => {
            removeItem('pelt', 3);
            removeItem('rope', 2);
            addItem('smallBag', 1);
            passTime(2);
            gainExp('crafting', 20);
            return '你制作了小背包！背包容量增加了。（制作经验 +20）';
        },
        choices: [
            { text: '🎒 装备背包', nextNode: 'craft', action: () => equipItem('smallBag') },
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
            
            // 應用獵人身分的狩獵成功率加成
            const characterBonus = getCharacterBonus('huntingSuccessRate');
            const finalChance = Math.min(0.95, (baseChance + characterBonus) * huntingBonus);
            
            const success = Math.random() < finalChance;
            
            if (success) {
                let meatAmount = Math.floor(4 * huntingBonus);
                let peltAmount = Math.floor(2 * huntingBonus);
                
                // 應用獵人身分的肉類加成
                if (hasCharacterBonus('meatBonus')) {
                    meatAmount = Math.floor(meatAmount * (1 + getCharacterBonus('meatBonus')));
                }
                
                addItem('meat', meatAmount);
                addItem('pelt', peltAmount);
                gainExp('hunting', 20);
                checkAchievement('hunter10', 1);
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
// ==================== 面板折疊功能 ====================
const panelStates = {
    skills: true,
    inventory: true
};

function togglePanel(panelId) {
    const content = document.getElementById(`${panelId}Content`);
    const toggle = document.getElementById(`${panelId}Toggle`);
    
    panelStates[panelId] = !panelStates[panelId];
    
    if (panelStates[panelId]) {
        content.classList.remove('collapsed');
        toggle.classList.remove('collapsed');
    } else {
        content.classList.add('collapsed');
        toggle.classList.add('collapsed');
    }
    
    // 保存狀態
    localStorage.setItem('panelStates', JSON.stringify(panelStates));
}

// 初始化面板狀態
function initPanelStates() {
    const saved = localStorage.getItem('panelStates');
    if (saved) {
        Object.assign(panelStates, JSON.parse(saved));
    }
    
    // 應用保存的狀態
    for (let panelId in panelStates) {
        if (!panelStates[panelId]) {
            const content = document.getElementById(`${panelId}Content`);
            const toggle = document.getElementById(`${panelId}Toggle`);
            if (content) content.classList.add('collapsed');
            if (toggle) toggle.classList.add('collapsed');
        }
    }
}

// ==================== 裝備選單功能 ====================
let currentEquipmentSlot = null;

function showEquipmentMenu(slotType) {
    currentEquipmentSlot = slotType;
    const modal = document.getElementById('equipmentSelectModal');
    const list = document.getElementById('equipmentSelectList');
    
    // 設置標題
    const slotNames = {
        weapon: '武器',
        armor: '護甲',
        bag: '背包',
        accessory: '飾品'
    };
    document.getElementById('equipmentModalTitle').textContent = `選擇${slotNames[slotType]}`;
    
    // 清空列表
    list.innerHTML = '';
    
    // 當前裝備的物品
    const currentEquipped = currentEquipment[slotType];
    
    // 顯示當前裝備（如果有）
    if (currentEquipped) {
        const equipData = equipmentTypes[currentEquipped.id];
        const div = createEquipmentOption(equipData, currentEquipped, true);
        list.appendChild(div);
    }
    
    // 顯示背包中可裝備的物品
    let hasAvailableItems = false;
    for (let itemId in gameState.inventory) {
        const equipData = equipmentTypes[itemId];
        if (equipData && equipData.type === slotType) {
            hasAvailableItems = true;
            const div = createEquipmentOption(equipData, null, false);
            list.appendChild(div);
        }
    }
    
    // 如果沒有可用物品
    if (!currentEquipped && !hasAvailableItems) {
        list.innerHTML = '<div style="text-align: center; color: #7f8c8d; padding: 30px;">沒有可裝備的物品</div>';
    }
    
    modal.classList.add('show');
}

function createEquipmentOption(equipData, currentData, isEquipped) {
    const div = document.createElement('div');
    div.className = `equipment-option ${isEquipped ? 'equipped-item' : ''}`;
    
    // 構建屬性顯示
    let statsHTML = '';
    for (let stat in equipData.stats) {
        const value = equipData.stats[stat];
        const statNames = {
            attack: '攻擊',
            defense: '防禦',
            huntingBonus: '狩獵加成',
            gatheringBonus: '採集加成',
            capacity: '容量',
            coldResist: '抗寒',
            heatResist: '抗熱',
            waterCapacity: '水容量',
            thirstReduction: '口渴減緩',
            travelSpeed: '移動速度',
            range: '遠程'
        };
        
        const statName = statNames[stat] || stat;
        const statValue = typeof value === 'boolean' ? '✓' : 
                         (value > 0 && value < 1 ? `+${Math.round(value * 100)}%` : `+${value}`);
        statsHTML += `<span class="equipment-option-stat stat-positive">${statName}: ${statValue}</span>`;
    }
    
    // 耐久度顯示
    let durabilityHTML = '';
    if (currentData) {
        const durabilityPercent = (currentData.durability / equipData.maxDurability) * 100;
        durabilityHTML = `<span class="equipment-option-durability">耐久: ${Math.floor(currentData.durability)}/${equipData.maxDurability}</span>`;
    } else if (isEquipped) {
        durabilityHTML = `<span class="equipment-option-durability">耐久: ${equipData.durability}/${equipData.maxDurability}</span>`;
    }
    
    div.innerHTML = `
        <div class="equipment-option-header">
            <div class="equipment-option-name">${equipData.icon} ${equipData.name}</div>
            ${durabilityHTML}
        </div>
        <div class="equipment-option-stats">${statsHTML}</div>
        <div style="font-size: 0.8em; color: #95a5a6; margin-top: 5px;">${equipData.description}</div>
    `;
    
    if (isEquipped) {
        div.onclick = () => {
            if (unequipItem(currentEquipmentSlot)) {
                closeEquipmentMenu();
            }
        };
    } else {
        div.onclick = () => {
            if (equipItem(equipData.id)) {
                closeEquipmentMenu();
            }
        };
    }
    
    return div;
}

function closeEquipmentMenu() {
    document.getElementById('equipmentSelectModal').classList.remove('show');
    currentEquipmentSlot = null;
}

// ==================== 更新裝備UI（緊湊版）====================
function updateEquipmentUI() {
    const slots = ['weapon', 'armor', 'bag', 'accessory'];
    
    slots.forEach(slotType => {
        const slotElement = document.getElementById(`${slotType}SlotCompact`);
        const equipped = currentEquipment[slotType];
        const slotDiv = document.querySelector(`[data-slot="${slotType}"]`);
        
        if (equipped) {
            const equipData = equipmentTypes[equipped.id];
            slotElement.textContent = equipData.name;
            slotDiv.classList.add('equipped');
            
            // 顯示耐久度
            let durabilityHTML = slotDiv.querySelector('.durability-bar-compact');
            if (!durabilityHTML) {
                durabilityHTML = document.createElement('div');
                durabilityHTML.className = 'durability-bar-compact';
                durabilityHTML.innerHTML = '<div class="durability-fill-compact"></div>';
                slotDiv.appendChild(durabilityHTML);
            }
            
            const durabilityPercent = (equipped.durability / equipData.maxDurability) * 100;
            const durabilityBar = durabilityHTML.querySelector('.durability-fill-compact');
            durabilityBar.style.width = durabilityPercent + '%';
            
            if (durabilityPercent < 30) {
                durabilityBar.classList.add('low');
                durabilityBar.classList.remove('medium');
            } else if (durabilityPercent < 60) {
                durabilityBar.classList.add('medium');
                durabilityBar.classList.remove('low');
            } else {
                durabilityBar.classList.remove('low', 'medium');
            }
        } else {
            slotElement.textContent = '空';
            slotDiv.classList.remove('equipped');
            const durabilityHTML = slotDiv.querySelector('.durability-bar-compact');
            if (durabilityHTML) durabilityHTML.remove();
        }
    });
}
// ==================== 漢堡選單功能 ====================

// 切換選單顯示/隱藏
function toggleMobileMenu() {
    const panelTabs = document.getElementById('panelTabs');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    
    panelTabs.classList.toggle('show');
    hamburgerBtn.classList.toggle('active');
}

// 切換面板（修改版）
function switchPanel(panelName) {
    // 隱藏所有面板
    document.querySelectorAll('.panel-content').forEach(panel => {
        panel.classList.remove('active');
    });
    
    // 移除所有標籤的激活狀態
    document.querySelectorAll('.panel-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // 顯示選中的面板
    const selectedPanel = document.getElementById(`${panelName}Panel`);
    if (selectedPanel) {
        selectedPanel.classList.add('active');
    }
    
    // 激活選中的標籤
    event.target.closest('.panel-tab').classList.add('active');
    
    // 自動關閉選單
    const panelTabs = document.getElementById('panelTabs');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    
    setTimeout(() => {
        panelTabs.classList.remove('show');
        hamburgerBtn.classList.remove('active');
    }, 300); // 延遲關閉，讓用戶看到選中效果
    
    // 保存當前面板到本地存儲
    localStorage.setItem('currentPanel', panelName);
}

// 初始化面板狀態（在 init() 函數中調用）
function initPanelStates() {
    // 從本地存儲恢復上次打開的面板
    const savedPanel = localStorage.getItem('currentPanel') || 'status';
    
    // 隱藏所有面板
    document.querySelectorAll('.panel-content').forEach(panel => {
        panel.classList.remove('active');
    });
    
    // 顯示保存的面板
    const panel = document.getElementById(`${savedPanel}Panel`);
    if (panel) {
        panel.classList.add('active');
    }
    
    // 更新標籤狀態
    document.querySelectorAll('.panel-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    const activeTab = document.querySelector(`[onclick*="${savedPanel}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
}

// 點擊外部關閉選單（可選功能）
document.addEventListener('click', function(event) {
    const panelTabs = document.getElementById('panelTabs');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    
    // 如果點擊的不是選單或按鈕，則關閉選單
    if (panelTabs && panelTabs.classList.contains('show')) {
        if (!event.target.closest('.panel-tabs-container') && 
            !event.target.closest('.hamburger-menu')) {
            panelTabs.classList.remove('show');
            hamburgerBtn.classList.remove('active');
        }
    }
});
// 如果你想添加音效
function toggleMobileMenu() {
    const panelTabs = document.getElementById('panelTabs');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    
    const isOpening = !panelTabs.classList.contains('show');
    
    panelTabs.classList.toggle('show');
    hamburgerBtn.classList.toggle('active');
    
    // 可選：添加觸覺反饋（支援的設備）
    if (navigator.vibrate && isOpening) {
        navigator.vibrate(10); // 震動10毫秒
    }
}

// 初始化遊戲
function init() {
    // 初始化面板狀態
    initPanelStates();
    
    // 其他初始化
    updateAchievementUI();
}
// 啟動遊戲
init();
