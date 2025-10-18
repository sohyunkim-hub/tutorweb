const API_BASE_URL = 'http://localhost:3000/api';

let currentQuiz = null;
let currentQuestionIndex = 0;
let userAnswers = [];
let currentMode = 'modeSelection';
let currentEditQuizId = null;

// 화면 전환 함수들
function showModeSelection() {
    hideAllScreens();
    document.getElementById('modeSelection').classList.remove('hidden');
    currentMode = 'modeSelection';
}

function showTeacherMode() {
    hideAllScreens();
    document.getElementById('teacherMode').classList.remove('hidden');
    currentMode = 'teacher';
    loadQuizzes();
}

function showStudentMode() {
    hideAllScreens();
    document.getElementById('studentMode').classList.remove('hidden');
    currentMode = 'student';
    loadStudentQuizzes();
}

function hideAllScreens() {
    const screens = ['modeSelection', 'teacherMode', 'studentMode', 'quizPlay', 'finalResult'];
    screens.forEach(screen => {
        document.getElementById(screen).classList.add('hidden');
    });
}

// API 통신 함수들
async function fetchQuizzes() {
    try {
        const response = await fetch(`${API_BASE_URL}/quizzes`);
        if (!response.ok) throw new Error('퀴즈 목록을 가져오는데 실패했습니다.');
        return await response.json();
    } catch (error) {
        console.error('Error fetching quizzes:', error);
        alert('퀴즈 목록을 가져오는데 실패했습니다.');
        return [];
    }
}

async function fetchQuiz(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/quizzes/${id}`);
        if (!response.ok) throw new Error('퀴즈를 가져오는데 실패했습니다.');
        return await response.json();
    } catch (error) {
        console.error('Error fetching quiz:', error);
        alert('퀴즈를 가져오는데 실패했습니다.');
        return null;
    }
}

async function createQuiz(quizData) {
    try {
        const response = await fetch(`${API_BASE_URL}/quizzes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(quizData)
        });
        if (!response.ok) throw new Error('퀴즈 생성에 실패했습니다.');
        return await response.json();
    } catch (error) {
        console.error('Error creating quiz:', error);
        alert('퀴즈 생성에 실패했습니다.');
        return null;
    }
}

async function updateQuiz(id, quizData) {
    try {
        const response = await fetch(`${API_BASE_URL}/quizzes/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(quizData)
        });
        if (!response.ok) throw new Error('퀴즈 수정에 실패했습니다.');
        return await response.json();
    } catch (error) {
        console.error('Error updating quiz:', error);
        alert('퀴즈 수정에 실패했습니다.');
        return null;
    }
}

async function deleteQuiz(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/quizzes/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('퀴즈 삭제에 실패했습니다.');
        return await response.json();
    } catch (error) {
        console.error('Error deleting quiz:', error);
        alert('퀴즈 삭제에 실패했습니다.');
        return null;
    }
}

// 선생님 모드 - 퀴즈 목록 렌더링
async function loadQuizzes() {
    const quizzes = await fetchQuizzes();
    renderQuizList(quizzes);
}

function renderQuizList(quizzes) {
    const quizList = document.getElementById('quizList');
    quizList.innerHTML = '';
    
    if (quizzes.length === 0) {
        quizList.innerHTML = '<p>등록된 퀴즈가 없습니다.</p>';
        return;
    }
    
    quizzes.forEach(quiz => {
        const quizItem = document.createElement('div');
        quizItem.className = 'quiz-item';
        quizItem.innerHTML = `
            <h3>${quiz.title}</h3>
            <p>문제 수: ${quiz.questions.length}개</p>
            <button class="btn btn-primary" onclick="showEditForm(${quiz.id})">편집</button>
            <button class="btn btn-danger" onclick="deleteQuizConfirm(${quiz.id})">삭제</button>
        `;
        quizList.appendChild(quizItem);
    });
}

// 학생 모드 - 퀴즈 목록 렌더링
async function loadStudentQuizzes() {
    const quizzes = await fetchQuizzes();
    renderStudentQuizList(quizzes);
}

function renderStudentQuizList(quizzes) {
    const quizList = document.getElementById('studentQuizList');
    quizList.innerHTML = '';
    
    if (quizzes.length === 0) {
        quizList.innerHTML = '<p>등록된 퀴즈가 없습니다.</p>';
        return;
    }
    
    quizzes.forEach(quiz => {
        const quizItem = document.createElement('div');
        quizItem.className = 'quiz-item';
        quizItem.innerHTML = `
            <h3>${quiz.title}</h3>
            <p>문제 수: ${quiz.questions.length}개</p>
            <button class="btn btn-primary" onclick="startQuiz(${quiz.id})">퀴즈 시작</button>
        `;
        quizList.appendChild(quizItem);
    });
}

// 퀴즈 삭제 확인
async function deleteQuizConfirm(quizId) {
    if (confirm('정말로 이 퀴즈를 삭제하시겠습니까?')) {
        const result = await deleteQuiz(quizId);
        if (result) {
            loadQuizzes();
        }
    }
}

// 퀴즈 편집 폼 표시
async function showEditForm(quizId) {
    const quiz = await fetchQuiz(quizId);
    if (!quiz) return;
    
    currentEditQuizId = quizId;
    document.getElementById('modalTitle').textContent = '퀴즈 편집';
    document.getElementById('editTitle').value = quiz.title;
    
    // 문제들 렌더링
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    
    quiz.questions.forEach((question, index) => {
        addQuestionToEdit(question, index);
    });
    
    document.getElementById('editModal').classList.remove('hidden');
}

// 새 퀴즈 추가 폼 표시
function showAddQuizForm() {
    currentEditQuizId = null;
    document.getElementById('addTitle').value = '';
    
    const container = document.getElementById('addQuestionsContainer');
    container.innerHTML = '';
    
    // 기본 문제 하나 추가
    addQuestionToNew();
    
    document.getElementById('addModal').classList.remove('hidden');
}

// 편집용 문제 추가
function addQuestionToEdit(question = null, index = null) {
    const container = document.getElementById('questionsContainer');
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item';
    questionDiv.innerHTML = `
        <div class="question-header">
            <h4>❓ 문제 ${(index ?? container.children.length) + 1}</h4>
            <button type="button" class="remove-question" onclick="removeQuestion(this)">🗑️ 삭제</button>
        </div>
        <div class="form-group">
            <label>📝 질문 내용:</label>
            <textarea class="question-text" placeholder="예: 다음 중 올바른 답은 무엇인가요?" required>${question?.question || ''}</textarea>
        </div>
        <div class="form-group">
            <label>🎯 선택지 (정답에 체크하세요):</label>
            <div class="options-container">
                ${question?.options?.map((option, optIndex) => `
                    <div class="option-input">
                        <input type="text" class="option-text" value="${option}" placeholder="선택지 ${optIndex + 1}" required>
                        <label class="correct-label">
                            <input type="radio" name="correct-${index ?? container.children.length}" value="${optIndex}" ${question?.answerIndex === optIndex ? 'checked' : ''}>
                            <span class="checkmark">✓</span>
                        </label>
                    </div>
                `).join('') || `
                    <div class="option-input">
                        <input type="text" class="option-text" placeholder="선택지 1" required>
                        <label class="correct-label">
                            <input type="radio" name="correct-${index ?? container.children.length}" value="0">
                            <span class="checkmark">✓</span>
                        </label>
                    </div>
                    <div class="option-input">
                        <input type="text" class="option-text" placeholder="선택지 2" required>
                        <label class="correct-label">
                            <input type="radio" name="correct-${index ?? container.children.length}" value="1">
                            <span class="checkmark">✓</span>
                        </label>
                    </div>
                `}
            </div>
            <button type="button" class="btn btn-warning" onclick="addOption(this)">➕ 선택지 추가</button>
        </div>
        <div class="form-group">
            <label>💡 해설 (정답/오답 설명):</label>
            <textarea class="comment-text" placeholder="예: 정답은 4입니다. 2 + 2 = 4이므로..." required>${question?.comment || ''}</textarea>
        </div>
    `;
    container.appendChild(questionDiv);
}

// 새 퀴즈용 문제 추가
function addQuestionToNew() {
    const container = document.getElementById('addQuestionsContainer');
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item';
    questionDiv.innerHTML = `
        <div class="question-header">
            <h4>❓ 문제 ${container.children.length + 1}</h4>
            <button type="button" class="remove-question" onclick="removeQuestion(this)">🗑️ 삭제</button>
        </div>
        <div class="form-group">
            <label>📝 질문 내용:</label>
            <textarea class="question-text" placeholder="예: 다음 중 올바른 답은 무엇인가요?" required></textarea>
        </div>
        <div class="form-group">
            <label>🎯 선택지 (정답에 체크하세요):</label>
            <div class="options-container">
                <div class="option-input">
                    <input type="text" class="option-text" placeholder="선택지 1" required>
                    <label class="correct-label">
                        <input type="radio" name="correct-new-${container.children.length}" value="0">
                        <span class="checkmark">✓</span>
                    </label>
                </div>
                <div class="option-input">
                    <input type="text" class="option-text" placeholder="선택지 2" required>
                    <label class="correct-label">
                        <input type="radio" name="correct-new-${container.children.length}" value="1">
                        <span class="checkmark">✓</span>
                    </label>
                </div>
            </div>
            <button type="button" class="btn btn-warning" onclick="addOption(this)">➕ 선택지 추가</button>
        </div>
        <div class="form-group">
            <label>💡 해설 (정답/오답 설명):</label>
            <textarea class="comment-text" placeholder="예: 정답은 4입니다. 2 + 2 = 4이므로..." required></textarea>
        </div>
    `;
    container.appendChild(questionDiv);
}

// 문제 추가 (편집 모드)
function addQuestion() {
    addQuestionToEdit();
}

// 선택지 추가
function addOption(button) {
    const container = button.previousElementSibling;
    const optionIndex = container.children.length;
    const radioName = container.querySelector('input[type="radio"]').name;
    
    const optionDiv = document.createElement('div');
    optionDiv.className = 'option-input';
    optionDiv.innerHTML = `
        <input type="text" class="option-text" placeholder="선택지 ${optionIndex + 1}" required>
        <label class="correct-label">
            <input type="radio" name="${radioName}" value="${optionIndex}">
            <span class="checkmark">✓</span>
        </label>
    `;
    container.appendChild(optionDiv);
}

// 문제 삭제
function removeQuestion(button) {
    if (document.querySelectorAll('.question-item').length <= 1) {
        alert('⚠️ 최소 하나의 문제는 있어야 합니다.');
        return;
    }
    if (confirm('정말로 이 문제를 삭제하시겠습니까?')) {
        button.closest('.question-item').remove();
        // 문제 번호 재정렬
        renumberQuestions();
    }
}

// 문제 번호 재정렬
function renumberQuestions() {
    const containers = ['questionsContainer', 'addQuestionsContainer'];
    containers.forEach(containerId => {
        const container = document.getElementById(containerId);
        if (container) {
            const questions = container.querySelectorAll('.question-item');
            questions.forEach((question, index) => {
                const header = question.querySelector('h4');
                if (header) {
                    header.textContent = `❓ 문제 ${index + 1}`;
                }
            });
        }
    });
}

// 모달 닫기
function closeModal() {
    document.getElementById('editModal').classList.add('hidden');
}

function closeAddModal() {
    document.getElementById('addModal').classList.add('hidden');
}

// 퀴즈 편집 폼 제출
document.getElementById('quizEditForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const title = document.getElementById('editTitle').value.trim();
    const questions = extractQuestionsFromForm('questionsContainer');
    
    if (!title) {
        alert('⚠️ 퀴즈 제목을 입력해주세요.');
        return;
    }
    
    if (questions.length === 0) {
        alert('⚠️ 최소 하나의 문제를 입력해주세요.');
        return;
    }
    
    // 유효성 검사
    const invalidQuestions = questions.filter(q => 
        !q.question.trim() || q.options.length < 2 || !q.comment.trim()
    );
    
    if (invalidQuestions.length > 0) {
        alert('⚠️ 모든 문제의 질문, 선택지(2개 이상), 해설을 입력해주세요.');
        return;
    }
    
    const quizData = { title, questions };
    const result = await updateQuiz(currentEditQuizId, quizData);
    
    if (result) {
        alert('✅ 퀴즈가 성공적으로 수정되었습니다!');
        closeModal();
        loadQuizzes();
    }
});

// 새 퀴즈 추가 폼 제출
document.getElementById('quizAddForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const title = document.getElementById('addTitle').value.trim();
    const questions = extractQuestionsFromForm('addQuestionsContainer');
    
    if (!title) {
        alert('⚠️ 퀴즈 제목을 입력해주세요.');
        return;
    }
    
    if (questions.length === 0) {
        alert('⚠️ 최소 하나의 문제를 입력해주세요.');
        return;
    }
    
    // 유효성 검사
    const invalidQuestions = questions.filter(q => 
        !q.question.trim() || q.options.length < 2 || !q.comment.trim()
    );
    
    if (invalidQuestions.length > 0) {
        alert('⚠️ 모든 문제의 질문, 선택지(2개 이상), 해설을 입력해주세요.');
        return;
    }
    
    const quizData = { title, questions };
    const result = await createQuiz(quizData);
    
    if (result) {
        alert('✅ 새 퀴즈가 성공적으로 추가되었습니다!');
        closeAddModal();
        loadQuizzes();
    }
});

// 폼에서 문제 데이터 추출
function extractQuestionsFromForm(containerId) {
    const container = document.getElementById(containerId);
    const questions = [];
    
    container.querySelectorAll('.question-item').forEach((questionItem, index) => {
        const questionText = questionItem.querySelector('.question-text').value;
        const commentText = questionItem.querySelector('.comment-text').value;
        
        const options = [];
        let answerIndex = 0;
        
        questionItem.querySelectorAll('.option-input').forEach((optionInput, optIndex) => {
            const optionText = optionInput.querySelector('.option-text').value;
            const isCorrect = optionInput.querySelector('input[type="radio"]').checked;
            
            if (optionText.trim()) {
                options.push(optionText);
                if (isCorrect) {
                    answerIndex = options.length - 1;
                }
            }
        });
        
        if (questionText.trim() && options.length >= 2) {
            questions.push({
                question: questionText,
                options: options,
                answerIndex: answerIndex,
                comment: commentText
            });
        }
    });
    
    return questions;
}

// 퀴즈 시작
async function startQuiz(quizId) {
    const quiz = await fetchQuiz(quizId);
    if (!quiz) return;
    
    currentQuiz = quiz;
    currentQuestionIndex = 0;
    userAnswers = [];
    
    hideAllScreens();
    document.getElementById('quizPlay').classList.remove('hidden');
    currentMode = 'quiz';
    
    showQuestion();
}

// 문제 표시
function showQuestion() {
    const question = currentQuiz.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100;
    
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('questionNumber').textContent = `문제 ${currentQuestionIndex + 1} / ${currentQuiz.questions.length}`;
    document.getElementById('questionText').textContent = question.question;
    
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.innerHTML = `
            <input type="radio" name="answer" value="${index}" id="option${index}">
            <label for="option${index}">${option}</label>
        `;
        optionsDiv.appendChild(optionDiv);
    });
    
    // 결과 메시지와 코멘트 숨기기
    const existingResult = document.querySelector('.result-message');
    const existingComment = document.querySelector('.comment');
    if (existingResult) existingResult.remove();
    if (existingComment) existingComment.remove();
    
    document.getElementById('submitBtn').textContent = '답안 제출';
    document.getElementById('submitBtn').onclick = submitAnswer;
}

// 답안 제출
function submitAnswer() {
    const selectedAnswer = document.querySelector('input[name="answer"]:checked');
    if (!selectedAnswer) {
        alert('답을 선택해주세요.');
        return;
    }
    
    const userAnswer = parseInt(selectedAnswer.value);
    const correctAnswer = currentQuiz.questions[currentQuestionIndex].answerIndex;
    const isCorrect = userAnswer === correctAnswer;
    
    userAnswers.push({
        questionIndex: currentQuestionIndex,
        userAnswer: userAnswer,
        correctAnswer: correctAnswer,
        isCorrect: isCorrect
    });
    
    // 결과 표시
    showResult(isCorrect);
    
    // 버튼 텍스트 변경
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        document.getElementById('submitBtn').textContent = '다음 문제';
        document.getElementById('submitBtn').onclick = nextQuestion;
    } else {
        document.getElementById('submitBtn').textContent = '결과 보기';
        document.getElementById('submitBtn').onclick = showFinalResult;
    }
}

// 결과 표시
function showResult(isCorrect) {
    const question = currentQuiz.questions[currentQuestionIndex];
    const resultDiv = document.createElement('div');
    resultDiv.className = `result-message ${isCorrect ? 'result-correct' : 'result-incorrect'}`;
    resultDiv.textContent = isCorrect ? '정답입니다! 🎉' : '틀렸습니다. 😔';
    
    const commentDiv = document.createElement('div');
    commentDiv.className = 'comment';
    commentDiv.textContent = question.comment;
    
    const optionsDiv = document.getElementById('options');
    optionsDiv.appendChild(resultDiv);
    optionsDiv.appendChild(commentDiv);
}

// 다음 문제
function nextQuestion() {
    currentQuestionIndex++;
    showQuestion();
}

// 최종 결과 표시
function showFinalResult() {
    const correctCount = userAnswers.filter(answer => answer.isCorrect).length;
    const totalQuestions = currentQuiz.questions.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    
    hideAllScreens();
    document.getElementById('finalResult').classList.remove('hidden');
    
    document.getElementById('finalScore').textContent = `${score}점`;
    document.getElementById('totalQuestions').textContent = totalQuestions;
    document.getElementById('correctAnswers').textContent = correctCount;
}

// 초기 화면 표시
showModeSelection();
