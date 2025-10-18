const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const QUIZZES_FILE = 'quizzes.json';

// 미들웨어
app.use(cors());
app.use(express.json());

// 퀴즈 파일 초기화 함수
async function initializeQuizzesFile() {
    try {
        await fs.access(QUIZZES_FILE);
    } catch (error) {
        // 파일이 없으면 기본 퀴즈 데이터로 생성
        const defaultQuizzes = [
            {
                id: 1,
                title: "수학 기초 문제",
                questions: [
                    {
                        question: "2 + 2는 얼마인가요?",
                        options: ["3", "4", "5", "6"],
                        answerIndex: 1,
                        comment: "2 + 2 = 4 입니다. 기본적인 덧셈 문제였습니다."
                    },
                    {
                        question: "10 - 3은 얼마인가요?",
                        options: ["6", "7", "8", "9"],
                        answerIndex: 1,
                        comment: "10 - 3 = 7 입니다. 뺄셈을 정확히 계산했습니다."
                    },
                    {
                        question: "5 × 3은 얼마인가요?",
                        options: ["12", "15", "18", "20"],
                        answerIndex: 1,
                        comment: "5 × 3 = 15 입니다. 곱셈을 잘 계산했습니다."
                    }
                ]
            },
            {
                id: 2,
                title: "한국사 문제",
                questions: [
                    {
                        question: "조선왕조의 첫 번째 왕은 누구인가요?",
                        options: ["태조", "정종", "태종", "세종"],
                        answerIndex: 0,
                        comment: "조선왕조의 첫 번째 왕은 태조 이성계입니다."
                    },
                    {
                        question: "세종대왕이 만든 문자는 무엇인가요?",
                        options: ["한글", "한자", "가나", "라틴문자"],
                        answerIndex: 0,
                        comment: "세종대왕이 만든 문자는 한글(훈민정음)입니다."
                    }
                ]
            }
        ];
        await fs.writeFile(QUIZZES_FILE, JSON.stringify(defaultQuizzes, null, 2));
    }
}

// 퀴즈 데이터 읽기 함수
async function readQuizzes() {
    try {
        const data = await fs.readFile(QUIZZES_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('퀴즈 파일 읽기 오류:', error);
        return [];
    }
}

// 퀴즈 데이터 저장 함수
async function writeQuizzes(quizzes) {
    try {
        await fs.writeFile(QUIZZES_FILE, JSON.stringify(quizzes, null, 2));
        return true;
    } catch (error) {
        console.error('퀴즈 파일 저장 오류:', error);
        return false;
    }
}

// GET /api/quizzes - 모든 퀴즈 목록 반환
app.get('/api/quizzes', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ error: '퀴즈 목록을 가져오는데 실패했습니다.' });
    }
});

// GET /api/quizzes/:id - 특정 퀴즈 반환
app.get('/api/quizzes/:id', async (req, res) => {
    try {
        const quizzes = await readQuizzes();
        const quizId = parseInt(req.params.id);
        const quiz = quizzes.find(q => q.id === quizId);
        
        if (!quiz) {
            return res.status(404).json({ error: '퀴즈를 찾을 수 없습니다.' });
        }
        
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ error: '퀴즈를 가져오는데 실패했습니다.' });
    }
});

// POST /api/quizzes - 새로운 퀴즈 생성
app.post('/api/quizzes', async (req, res) => {
    try {
        const { title, questions } = req.body;
        
        if (!title || !questions || !Array.isArray(questions)) {
            return res.status(400).json({ error: '제목과 문제 배열이 필요합니다.' });
        }
        
        const quizzes = await readQuizzes();
        const newId = quizzes.length > 0 ? Math.max(...quizzes.map(q => q.id)) + 1 : 1;
        
        const newQuiz = {
            id: newId,
            title,
            questions
        };
        
        quizzes.push(newQuiz);
        
        const success = await writeQuizzes(quizzes);
        if (!success) {
            return res.status(500).json({ error: '퀴즈 저장에 실패했습니다.' });
        }
        
        res.status(201).json(newQuiz);
    } catch (error) {
        res.status(500).json({ error: '퀴즈 생성에 실패했습니다.' });
    }
});

// PUT /api/quizzes/:id - 퀴즈 수정
app.put('/api/quizzes/:id', async (req, res) => {
    try {
        const quizId = parseInt(req.params.id);
        const { title, questions } = req.body;
        
        if (!title || !questions || !Array.isArray(questions)) {
            return res.status(400).json({ error: '제목과 문제 배열이 필요합니다.' });
        }
        
        const quizzes = await readQuizzes();
        const quizIndex = quizzes.findIndex(q => q.id === quizId);
        
        if (quizIndex === -1) {
            return res.status(404).json({ error: '퀴즈를 찾을 수 없습니다.' });
        }
        
        quizzes[quizIndex] = {
            id: quizId,
            title,
            questions
        };
        
        const success = await writeQuizzes(quizzes);
        if (!success) {
            return res.status(500).json({ error: '퀴즈 저장에 실패했습니다.' });
        }
        
        res.json(quizzes[quizIndex]);
    } catch (error) {
        res.status(500).json({ error: '퀴즈 수정에 실패했습니다.' });
    }
});

// DELETE /api/quizzes/:id - 퀴즈 삭제
app.delete('/api/quizzes/:id', async (req, res) => {
    try {
        const quizId = parseInt(req.params.id);
        const quizzes = await readQuizzes();
        const quizIndex = quizzes.findIndex(q => q.id === quizId);
        
        if (quizIndex === -1) {
            return res.status(404).json({ error: '퀴즈를 찾을 수 없습니다.' });
        }
        
        const deletedQuiz = quizzes.splice(quizIndex, 1)[0];
        
        const success = await writeQuizzes(quizzes);
        if (!success) {
            return res.status(500).json({ error: '퀴즈 삭제에 실패했습니다.' });
        }
        
        res.json(deletedQuiz);
    } catch (error) {
        res.status(500).json({ error: '퀴즈 삭제에 실패했습니다.' });
    }
});

// 서버 시작
async function startServer() {
    await initializeQuizzesFile();
    app.listen(PORT, () => {
        console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
        console.log(`API 엔드포인트: http://localhost:${PORT}/api/quizzes`);
    });
}

startServer();
