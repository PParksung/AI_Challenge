# 감정 기반 챌린지 서비스

AI를 활용한 감정 분석과 챌린지 추천을 통해 사용자의 정서 건강을 관리하는 웹 서비스입니다.

## 🚀 주요 기능

### 1. 감정 챗봇

- GPT-4 Turbo를 활용한 감정 분석
- 대화를 통한 감정 상태 파악
- 실시간 감정 로그 기록

### 2. 맞춤형 챌린지

- 감정 상태에 따른 개인화된 챌린지 추천
- 챌린지 진행 상황 추적
- 성취감과 동기부여 제공

### 3. 정서 매칭 그룹

- 유사한 감정 상태의 사용자들과 그룹 형성
- 공감과 지지를 통한 정서적 지원
- 그룹 활동과 소통

### 4. 감정 리포트

- 주간/월간 감정 상태 분석
- 감정 변화 추이 시각화
- AI 기반 감정 요약 및 인사이트

## 👥 팀 구성 및 담당

충남대학교 생성형 AI 챌린지 팀 프로젝트 — 🏆 **장려상 수상** (2025.08)

**박성민 담당 파트**
- GPT API 연동 및 프롬프트 엔지니어링 (감정 분석 + CBT 인지행동치료 피드백)
- PANAS 정서 척도와 챗봇 응답을 결합한 정서 케어 로직 설계
- 유사 감정 상태 사용자 그룹 매칭 기능
- 감정 리포트 (주간/월간 감정 변화 시각화)
- 백엔드 전반: Node.js + Express, MySQL, JWT 인증

## 🛠️ 기술 스택

### Backend

- **Node.js** + **Express.js**
- **MySQL** 데이터베이스
- **JWT** 인증
- **OpenAI API** (GPT-4 Turbo)

### Frontend

- **React** + **TypeScript**
- **Styled Components**
- **Vite** 빌드 도구
- **Axios** HTTP 클라이언트

## 📋 사전 요구사항

### 필수 소프트웨어

- Node.js (v18 이상)
- MySQL (v8.0 이상)
- npm 또는 yarn

### API 키

- OpenAI API 키 (GPT-4 Turbo 사용 시)

## 🚀 설치 및 실행

### 1. 프로젝트 클론

```bash
git clone [프로젝트_URL]
cd 생성형AI챌린지
```

### 2. 백엔드 설정

#### 환경 변수 설정

```bash
cd backend
cp .env.example .env
```

`.env` 파일을 다음과 같이 수정:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=AI_Challenge
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_super_secret_jwt_key_here
PORT=3000
```

#### 의존성 설치

```bash
npm install
```

#### 데이터베이스 설정

MySQL에서 다음 명령어 실행:

```sql
CREATE DATABASE IF NOT EXISTS AI_Challenge;
USE AI_Challenge;
```

#### 서버 실행

```bash
npm start
# 또는 개발 모드
npm run dev
```

### 3. 프론트엔드 설정

#### 의존성 설치

```bash
cd frontend
npm install
```

#### 개발 서버 실행

```bash
npm run dev
```

## 🗄️ 데이터베이스 구조

### 주요 테이블

- `users`: 사용자 기본 정보
- `user_profiles`: 사용자 프로필
- `user_auth`: 인증 정보
- `conversations`: 챗봇 대화 세션
- `messages`: 대화 메시지
- `emotion_logs`: 감정 로그
- `challenges`: 챌린지 정보
- `user_challenges`: 사용자별 챌린지 진행 상황
- `groups`: 그룹 정보
- `group_members`: 그룹 멤버
- `emotion_reports`: 감정 리포트

## 🔐 인증 시스템

### 회원가입

- 이메일/비밀번호 기반 회원가입
- 비밀번호 암호화 (bcrypt)
- 프로필 정보 설정

### 로그인

- JWT 토큰 기반 인증
- 자동 로그인 유지
- 보안된 API 엔드포인트

## 📱 사용 방법

### 1. 회원가입 및 로그인

1. 홈페이지에서 "회원가입" 클릭
2. 이메일과 비밀번호 입력
3. 프로필 정보 설정
4. 로그인하여 서비스 이용

### 2. 감정 챗봇 사용

1. "감정 챗봇" 메뉴 클릭
2. 현재 감정 상태나 고민을 자유롭게 입력
3. AI가 감정을 분석하고 적절한 응답 제공
4. 감정 로그 자동 기록

### 3. 챌린지 참여

1. "챌린지" 메뉴 클릭
2. AI가 추천한 맞춤형 챌린지 확인
3. 챌린지 시작 및 진행 상황 업데이트
4. 완료 시 새로운 챌린지 요청

### 4. 그룹 활동

1. "그룹" 메뉴 클릭
2. 관심 있는 그룹 찾기 또는 새 그룹 생성
3. 그룹에 참여하여 소통
4. 공통 관심사나 감정 상태 공유

### 5. 감정 리포트 확인

1. "리포트" 메뉴 클릭
2. 주간 리포트 생성
3. 감정 변화 추이 및 인사이트 확인

## 🔧 개발자 가이드

### API 엔드포인트

#### 인증

- `POST /api/users/register` - 회원가입
- `POST /api/users/login` - 로그인
- `GET /api/users/profile` - 프로필 조회

#### 챗봇

- `POST /api/chat/start` - 대화 시작
- `POST /api/chat/message` - 메시지 전송
- `GET /api/chat/history` - 대화 기록

#### 챌린지

- `GET /api/challenges/user` - 사용자 챌린지 목록
- `POST /api/challenges/update-status` - 챌린지 상태 업데이트
- `POST /api/challenges/generate` - 새 챌린지 생성

#### 그룹

- `GET /api/groups` - 그룹 목록
- `POST /api/groups` - 그룹 생성
- `POST /api/groups/:id/join` - 그룹 참여
- `DELETE /api/groups/:id/leave` - 그룹 탈퇴

#### 리포트

- `GET /api/reports/user` - 사용자 리포트 목록
- `POST /api/reports/weekly` - 주간 리포트 생성
- `GET /api/reports/:id` - 리포트 상세 조회

### 환경 변수

#### 필수 환경 변수

- `DB_HOST`: MySQL 호스트
- `DB_USER`: MySQL 사용자명
- `DB_PASSWORD`: MySQL 비밀번호
- `DB_NAME`: 데이터베이스명
- `JWT_SECRET`: JWT 시크릿 키

#### 선택 환경 변수

- `OPENAI_API_KEY`: OpenAI API 키 (AI 기능 사용 시)
- `PORT`: 서버 포트 (기본값: 3000)

## 🐛 문제 해결

### 일반적인 문제들

#### 1. 데이터베이스 연결 오류

```bash
# MySQL 서비스 상태 확인
brew services list | grep mysql

# MySQL 연결 테스트
mysql -u root -p
```

#### 2. 포트 충돌

```bash
# 포트 사용 중인 프로세스 확인
lsof -i :3000

# 프로세스 종료
kill -9 [PID]
```

#### 3. 의존성 문제

```bash
# node_modules 삭제 후 재설치
rm -rf node_modules
npm install
```

#### 4. 환경 변수 문제

```bash
# .env 파일 존재 확인
ls -la .env

# 환경 변수 로드 확인
node -e "console.log(require('dotenv').config())"
```

### 로그 확인

#### 백엔드 로그

```bash
cd backend
npm start
# 콘솔에서 오류 메시지 확인
```

#### 프론트엔드 로그

```bash
cd frontend
npm run dev
# 브라우저 개발자 도구 콘솔에서 오류 확인
```

## 📈 성능 최적화

### 데이터베이스

- 인덱스 설정
- 쿼리 최적화
- 연결 풀 관리

### 프론트엔드

- 코드 스플리팅
- 이미지 최적화
- 캐싱 전략

## 🔒 보안 고려사항

### 인증 및 권한

- JWT 토큰 만료 시간 설정
- API 엔드포인트 보호
- 사용자 권한 검증

### 데이터 보호

- 비밀번호 암호화
- SQL 인젝션 방지
- XSS 공격 방지

## 🚀 배포

### 프로덕션 환경

- 환경 변수 설정
- 데이터베이스 백업
- 로그 모니터링
- SSL 인증서 설정

### Docker 지원

```bash
# Docker 이미지 빌드
docker build -t emotion-challenge .

# 컨테이너 실행
docker run -p 3000:3000 emotion-challenge
```

## 📞 지원 및 문의

### 개발팀

- 이메일: [개발팀_이메일]
- GitHub Issues: [프로젝트_이슈_페이지]

### 문서

- API 문서: `/api/docs`
- 사용자 가이드: `/docs/user-guide`
- 개발자 가이드: `/docs/developer-guide`

## 📄 라이선스

이 프로젝트는 [라이선스명] 라이선스 하에 배포됩니다.

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

**감정 기반 챌린지 서비스**로 더 건강한 정서 생활을 시작하세요! 🎯✨
