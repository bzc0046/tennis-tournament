document.addEventListener('DOMContentLoaded', () => {
    const msDrawButton = document.getElementById('ms-draw-button');
    
    msDrawButton.addEventListener('click', () => {
        const playersText = document.getElementById('ms-players').value;
        generateBracket('ms', playersText, 32); // 男单是32人规模
    });
});

function generateBracket(category, playersText, bracketSize) {
    // 1. 解析输入
    const lines = playersText.trim().split('\n');
    let players = [];
    let seeds = [];
    lines.forEach(line => {
        if (line.toLowerCase().includes('(种子)') || line.toLowerCase().includes('(seed)')) {
            const playerName = line.replace(/\s*\(种子\)|\s*\(seed\)/i, '').trim();
            seeds.push({ name: playerName, seed: seeds.length + 1 });
        } else {
            players.push({ name: line.trim() });
        }
    });

    // 按种子排名排序
    seeds.sort((a, b) => a.seed - b.seed);

    // 2. 创建对阵表槽位
    let bracket = new Array(bracketSize).fill(null);

    // 3. 放置种子选手 (简化版放置逻辑)
    // 实际的种子放置算法更复杂，这里为了演示，只放前两个
    if (seeds[0]) bracket[0] = seeds[0];
    if (seeds[1]) bracket[bracketSize - 1] = seeds[1];
    // ... 在此添加更复杂的种子选手位置算法

    // 4. 放置非种子选手 (随机打乱)
    players.sort(() => Math.random() - 0.5);
    for (let i = 0; i < bracket.length; i++) {
        if (bracket[i] === null && players.length > 0) {
            bracket[i] = players.shift();
        }
    }

    // 5. 填充轮空 (Bye)
    for (let i = 0; i < bracket.length; i++) {
        if (bracket[i] === null) {
            bracket[i] = { name: '轮空', isBye: true };
        }
    }

    // 6. 渲染对阵图
    renderBracket(category, bracket);
}

function renderBracket(category, initialPlayers) {
    const container = document.getElementById(`${category}-bracket-container`);
    container.innerHTML = ''; // 清空旧图

    const rounds = Math.log2(initialPlayers.length);
    let currentPlayers = [...initialPlayers];
    let roundNum = 1;

    // 创建每一轮
    for (let i = 0; i < rounds; i++) {
        const roundDiv = document.createElement('div');
        roundDiv.className = 'round';
        roundDiv.id = `${category}-round-${roundNum}`;
        container.appendChild(roundDiv);
        
        const nextRoundPlayers = [];

        // 创建每一轮的比赛
        for (let j = 0; j < currentPlayers.length; j += 2) {
            const matchDiv = document.createElement('div');
            matchDiv.className = 'match';
            
            const player1 = currentPlayers[j];
            const player2 = currentPlayers[j + 1];

            matchDiv.innerHTML = `
                <div class="player" id="${category}-match-${roundNum}-${j/2}-player-0">
                    <span>${player1 ? player1.name : 'TBD'}</span>
                    <input type="text" class="score-input" ${player1 && player1.isBye ? 'disabled' : ''}>
                </div>
                <div class="player" id="${category}-match-${roundNum}-${j/2}-player-1">
                    <span>${player2 ? player2.name : 'TBD'}</span>
                    <input type="text" class="score-input" ${player2 && player2.isBye ? 'disabled' : ''}>
                </div>
            `;
            roundDiv.appendChild(matchDiv);

            // 处理轮空情况，自动晋级
            if (player1 && player1.isBye) {
                nextRoundPlayers.push(player2);
                document.getElementById(`${category}-match-${roundNum}-${j/2}-player-1`).classList.add('winner');
            } else if (player2 && player2.isBye) {
                nextRoundPlayers.push(player1);
                document.getElementById(`${category}-match-${roundNum}-${j/2}-player-0`).classList.add('winner');
            } else {
                nextRoundPlayers.push(null); // 等待比赛结果
            }
        }
        currentPlayers = nextRoundPlayers;
        roundNum++;
    }
    addWinnerSelectionLogic(category);
}

function addWinnerSelectionLogic(category) {
    const playersDivs = document.querySelectorAll(`#${category}-bracket-container .player`);
    playersDivs.forEach(playerDiv => {
        // 如果是轮空，则不添加事件
        if (playerDiv.textContent.includes('轮空') || playerDiv.textContent.includes('TBD')) {
            return;
        }

        playerDiv.addEventListener('click', (event) => {
            // 阻止输入框的点击触发
            if(event.target.tagName.toLowerCase() === 'input') return;

            const matchDiv = playerDiv.parentElement;
            const playersInMatch = matchDiv.querySelectorAll('.player');

            // 如果已有胜者，则不允许更改
            if (matchDiv.querySelector('.winner')) return;

            // 设置胜者样式
            playersInMatch.forEach(p => p.classList.remove('winner'));
            playerDiv.classList.add('winner');

            // 将胜者名字推送到下一轮
            updateNextRound(category, matchDiv, playerDiv.querySelector('span').textContent);
        });
    });
}

function updateNextRound(category, matchDiv, winnerName) {
    // 这是一个复杂的逻辑，需要根据当前比赛的位置确定下一轮比赛的位置
    // 简化逻辑：
    // 1. 获取当前是第几轮 (round) 第几场比赛 (match)
    // 2. 计算出下一轮比赛的 DOM 元素 ID
    // 3. 将胜者名字填入
    console.log(`将胜者 ${winnerName} 推送到下一轮...`);
    // 在这里添加具体的晋级逻辑实现
}