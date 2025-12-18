// ========================================
// 전역 변수
// ========================================
let appState = {
    originalScript: '',
    topics: ['', '', ''],
    scripts: ['', '', '']
};

// ========================================
// LocalStorage 관리
// ========================================
const STORAGE_KEY = 'scriptAnalyzerState';

function saveToLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        updateStatus('저장됨');
    } catch (e) {
        console.error('저장 실패:', e);
        updateStatus('저장 실패', 'error');
    }
}

function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            appState = JSON.parse(saved);
            restoreUI();
            updateStatus('이전 데이터 복원됨');
        }
    } catch (e) {
        console.error('복원 실패:', e);
    }
}

function restoreUI() {
    // 원본 대본 복원
    document.getElementById('originalScript').value = appState.originalScript;
    
    // 주제 복원
    appState.topics.forEach((topic, index) => {
        if (topic) {
            const topicCard = document.getElementById(`topic${index + 1}`);
            topicCard.querySelector('.topic-content').textContent = topic;
        }
    });
    
    // 대본 복원
    appState.scripts.forEach((script, index) => {
        if (script) {
            const scriptCard = document.getElementById(`script${index + 1}`);
            scriptCard.querySelector('.script-content').value = script;
        }
    });
    
    // 생성 버튼 활성화 체크
    if (appState.topics.some(t => t)) {
        document.getElementById('generateBtn').disabled = false;
    }
}

// ========================================
// UI 업데이트
// ========================================
function updateStatus(message, type = 'info') {
    const statusText = document.getElementById('statusText');
    statusText.textContent = message;
    
    // 3초 후 기본 상태로
    setTimeout(() => {
        statusText.textContent = '준비';
    }, 3000);
}

// ========================================
// 대본 분석 & 주제 추천
// ========================================
function analyzeScript() {
    const scriptText = document.getElementById('originalScript').value.trim();
    
    if (!scriptText) {
        alert('원본 대본을 입력해주세요.');
        return;
    }
    
    updateStatus('분석 중...');
    
    // 상태 저장
    appState.originalScript = scriptText;
    
    // 주제 추천 (여기서는 간단한 로직으로 구현, 실제로는 AI API 연동)
    appState.topics = generateTopics(scriptText);
    
    // UI 업데이트
    appState.topics.forEach((topic, index) => {
        const topicCard = document.getElementById(`topic${index + 1}`);
        topicCard.querySelector('.topic-content').textContent = topic;
    });
    
    // 생성 버튼 활성화
    document.getElementById('generateBtn').disabled = false;
    
    // 저장
    saveToLocalStorage();
    updateStatus('주제 추천 완료!');
}

function generateTopics(scriptText) {
    // 실제로는 AI API를 호출하여 주제를 생성
    // 여기서는 간단한 로직으로 데모 구현
    
    const keywords = extractKeywords(scriptText);
    
    return [
        `"${keywords[0] || '주요 주제'}"에 대한 심층 분석 - ${scriptText.substring(0, 30)}을 바탕으로`,
        `${keywords[1] || '핵심 내용'}의 실용적 가이드 - 초보자도 이해하기 쉽게`,
        `${keywords[2] || '흥미로운 측면'}과 관련된 트렌드 탐색 - 최신 사례 중심`
    ];
}

function extractKeywords(text) {
    // 간단한 키워드 추출 (실제로는 더 정교한 로직 필요)
    const words = text.split(/\s+/).filter(w => w.length > 2);
    const uniqueWords = [...new Set(words)];
    return uniqueWords.slice(0, 3);
}

// ========================================
// 대본 생성
// ========================================
function generateScripts() {
    updateStatus('대본 생성 중...');
    
    // 각 주제에 대해 대본 생성
    appState.topics.forEach((topic, index) => {
        const script = createScriptFromTopic(topic, appState.originalScript);
        appState.scripts[index] = script;
        
        // UI 업데이트
        const scriptCard = document.getElementById(`script${index + 1}`);
        scriptCard.querySelector('.script-content').value = script;
    });
    
    // 저장
    saveToLocalStorage();
    updateStatus('대본 생성 완료!');
}

function createScriptFromTopic(topic, originalScript) {
    // 실제로는 AI API를 호출하여 대본 생성
    // 여기서는 간단한 템플릿으로 데모 구현
    
    return `[제목: ${topic}]

[인트로]
안녕하세요! 오늘은 "${topic}"에 대해 이야기해보려고 합니다.

[본론]
${originalScript.substring(0, 200)}...을 바탕으로,
이 주제에 대해 더 깊이 들어가보겠습니다.

핵심 포인트:
1. 첫 번째 주요 내용
2. 두 번째 중요한 부분
3. 세 번째 실용적인 팁

[마무리]
오늘 다룬 내용이 도움이 되었기를 바랍니다.
다음에 또 만나요!

---
생성 시간: ${new Date().toLocaleString('ko-KR')}
`;
}

// ========================================
// 복사 & 다운로드
// ========================================
function copyTopic(index) {
    const topic = appState.topics[index - 1];
    if (!topic) {
        alert('주제가 아직 생성되지 않았습니다.');
        return;
    }
    
    navigator.clipboard.writeText(topic).then(() => {
        updateStatus(`주제 ${index} 복사됨!`);
    }).catch(err => {
        console.error('복사 실패:', err);
        alert('복사에 실패했습니다.');
    });
}

function copyScript(index) {
    const script = appState.scripts[index - 1];
    if (!script) {
        alert('대본이 아직 생성되지 않았습니다.');
        return;
    }
    
    navigator.clipboard.writeText(script).then(() => {
        updateStatus(`대본 ${index} 복사됨!`);
    }).catch(err => {
        console.error('복사 실패:', err);
        alert('복사에 실패했습니다.');
    });
}

function downloadScript(index) {
    const script = appState.scripts[index - 1];
    if (!script) {
        alert('대본이 아직 생성되지 않았습니다.');
        return;
    }
    
    // 텍스트 파일로 다운로드
    const blob = new Blob([script], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `대본_${index}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    updateStatus(`대본 ${index} 다운로드됨!`);
}

// ========================================
// 초기화
// ========================================
function clearAll() {
    if (!confirm('모든 데이터를 초기화하시겠습니까?')) {
        return;
    }
    
    // 상태 초기화
    appState = {
        originalScript: '',
        topics: ['', '', ''],
        scripts: ['', '', '']
    };
    
    // UI 초기화
    document.getElementById('originalScript').value = '';
    
    for (let i = 1; i <= 3; i++) {
        document.getElementById(`topic${i}`).querySelector('.topic-content').textContent = '주제 분석 중...';
        document.getElementById(`script${i}`).querySelector('.script-content').value = '대본 생성 대기 중...';
    }
    
    document.getElementById('generateBtn').disabled = true;
    
    // LocalStorage 초기화
    localStorage.removeItem(STORAGE_KEY);
    
    updateStatus('초기화 완료');
}

// ========================================
// 이벤트 리스너
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // 페이지 로드 시 이전 데이터 복원
    loadFromLocalStorage();
    
    // 원본 대본 입력 시 자동 저장
    document.getElementById('originalScript').addEventListener('input', (e) => {
        appState.originalScript = e.target.value;
        saveToLocalStorage();
    });
    
    // 분석 버튼
    document.getElementById('analyzeBtn').addEventListener('click', analyzeScript);
    
    // 생성 버튼
    document.getElementById('generateBtn').addEventListener('click', generateScripts);
    
    // 초기화 버튼
    document.getElementById('clearBtn').addEventListener('click', clearAll);
});

// ========================================
// 추가 기능: 자동 저장 타이머
// ========================================
setInterval(() => {
    if (appState.originalScript) {
        saveToLocalStorage();
    }
}, 30000); // 30초마다 자동 저장
