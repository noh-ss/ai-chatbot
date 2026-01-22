// DOM 요소
const chatbot = document.getElementById('chatbot');
const closeBtn = document.getElementById('closeBtn');
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

// 샘플 대화 시나리오 (1개만)
const scenarios = [
    {
        question: "AI 지누는 어떤 기능을 제공하나요?",
        answer: "안녕하세요! 저는 AI 지누입니다. 자동 타이핑 효과와 실시간 응답으로 사용자와 자연스럽게 대화할 수 있습니다. 언제든 도와드릴 준비가 되어 있어요!"
    }
];

let currentScenarioIndex = 0;
let isTyping = false;

// 페이지 로드 시 자동으로 챗봇 열기 및 시나리오 시작
window.addEventListener('load', () => {
    setTimeout(() => {
        chatbot.classList.add('active');
        setTimeout(() => {
            startAutoScenario();
        }, 1000);
    }, 500);
});

// 채팅창 자체 클릭 시 확대 (축소 상태일 때만)
chatbot.addEventListener('click', () => {
    if (chatbot.classList.contains('minimized')) {
        chatbot.classList.remove('minimized');
        chatbot.classList.add('active');
    }
});

closeBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // 채팅창 클릭 이벤트 전파 방지
    chatbot.classList.remove('active');
    chatbot.classList.add('minimized');
});

// 타이핑 인디케이터 표시
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typing-indicator';

    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'typing-indicator';
    indicatorDiv.innerHTML = '<span></span><span></span><span></span>';

    typingDiv.appendChild(indicatorDiv);
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 타이핑 인디케이터 제거
function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

// 타이핑 효과로 메시지 추가
function typeMessage(content, isUser = false, callback) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;

    // 아바타 추가
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.textContent = isUser ? '😊' : '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    let index = 0;
    const typingSpeed = isUser ? 20 : 5; // AI 답변 속도 1/3로 빠르게 (15 → 5)

    function typeChar() {
        if (index < content.length) {
            contentDiv.textContent += content.charAt(index);
            index++;
            chatMessages.scrollTop = chatMessages.scrollHeight;
            setTimeout(typeChar, typingSpeed);
        } else {
            if (callback) {
                setTimeout(callback, 500);
            }
        }
    }

    typeChar();
}

// 챗봇을 작은 아이콘으로 축소
function minimizeChatbot() {
    chatbot.classList.remove('active');
    chatbot.classList.add('minimized');
    // 채팅창 자체가 아이콘이 되므로 추가 처리 불필요
}

// 자동 시나리오 시작
function startAutoScenario() {
    if (currentScenarioIndex >= scenarios.length) {
        // 시나리오 완료 후 챗봇 축소
        minimizeChatbot();
        return;
    }

    const scenario = scenarios[currentScenarioIndex];
    isTyping = true;

    // 사용자 질문을 입력 필드에 타이핑
    setTimeout(() => {
        typeInInput(scenario.question, () => {
            // 입력 완료 후 메시지를 채팅창에 추가
            addMessage(scenario.question, true);
            userInput.value = '';

            // 봇 응답 준비 (타이핑 인디케이터)
            showTypingIndicator();

            setTimeout(() => {
                removeTypingIndicator();

                // 봇 응답 타이핑
                typeMessage(scenario.answer, false, () => {
                    isTyping = false;
                    currentScenarioIndex++;

                    // 다음 시나리오로 (0.5초 후)
                    setTimeout(() => {
                        startAutoScenario();
                    }, 500);
                });
            }, 1500);
        });
    }, 1000);
}

// 메시지 추가 함수
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;

    // 아바타 추가
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.textContent = isUser ? '😊' : '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;

    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);

    // 스크롤을 최하단으로
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 입력 필드 타이핑 효과
function typeInInput(text, callback) {
    userInput.disabled = true;
    userInput.value = '';
    let index = 0;
    const typingSpeed = 50; // 입력 필드 타이핑 속도

    function typeChar() {
        if (index < text.length) {
            userInput.value += text.charAt(index);
            index++;
            setTimeout(typeChar, typingSpeed);
        } else {
            userInput.disabled = false;
            if (callback) {
                setTimeout(callback, 300);
            }
        }
    }

    typeChar();
}

// 사용자 메시지 전송 (타이핑 효과 포함)
function sendMessageWithTyping(message) {
    typeInInput(message, () => {
        // 타이핑 완료 후 메시지를 채팅창에 추가
        addMessage(message, true);
        userInput.value = '';
    });
}

// 사용자 메시지 전송 (직접 입력)
function sendMessage() {
    const message = userInput.value.trim();
    if (message === '') return;

    // 사용자 메시지 추가
    addMessage(message, true);
    userInput.value = '';
}

// 전송 버튼 클릭
sendBtn.addEventListener('click', sendMessage);

// Enter 키로 전송
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
    }
});

