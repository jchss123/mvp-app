# 커뮤니티 앱 (React Native + Firebase)

Expo 기반 React Native로 구현한 커뮤니티 앱 MVP입니다. Firebase Authentication, Firestore, Storage를 통해 회원 가입/로그인, 게시글 목록/작성/상세, 이미지 업로드, 댓글 작성을 지원합니다.

## 주요 기능

- **회원관리**: 이메일/비밀번호 기반 회원가입, 로그인, 로그아웃
- **게시글 피드**: Firestore 실시간 구독을 통한 게시글 목록 조회
- **게시글 작성**: 제목/내용 입력과 사진 첨부, Firebase Storage 업로드
- **게시글 상세**: 게시글 정보와 첨부 이미지, 댓글 목록 표시
- **댓글 작성**: 실시간 댓글 작성과 게시글별 댓글 수 반영

## 기술 스택

- React Native (Expo SDK 51)
- React Navigation (Native Stack + Bottom Tabs)
- Firebase (Auth, Firestore, Storage)
- TypeScript

## 시작하기

1. 패키지 설치

   ```bash
   npm install
   ```

2. Firebase 설정

   **중요: Firebase Authentication 활성화 필수**
   
   Firebase 콘솔(https://console.firebase.google.com)에서 다음 설정을 확인하세요:
   
   a. **Authentication 활성화**
   - Firebase 콘솔 → Authentication → Sign-in method
   - "이메일/비밀번호" 제공업체를 **활성화**해야 합니다
   - 활성화하지 않으면 로그인/회원가입 시 404 에러가 발생할 수 있습니다
   
   b. **Firestore Database 설정**
   - Firebase 콘솔 → Firestore Database → 데이터베이스 만들기
   - 테스트 모드로 시작하거나 프로덕션 모드에서 보안 규칙 설정
   
   c. **Storage 설정**
   - Firebase 콘솔 → Storage → 시작하기
   - 보안 규칙 설정 (테스트 모드 또는 프로덕션 모드)
   
   d. **설정 확인**
   - `src/services/firebase.native.ts` 또는 `src/services/firebase.web.ts`의 `firebaseConfig` 값이 Firebase 콘솔의 프로젝트 설정과 일치하는지 확인합니다.

   e. **보안 규칙 배포(필수)**
   - 이 저장소에는 규칙 파일이 포함되어 있습니다:
     - Firestore: `firestore.rules`
     - Storage: `storage.rules`
   - Firebase CLI 설치 및 로그인 후 규칙을 배포하세요:
     ```bash
     npm run fb:login
     npm run fb:deploy:rules
     ```
   - 기본 프로젝트는 `.firebaserc`에서 `community-app-b0f7d`로 지정되어 있습니다.

3. 앱 실행

   ```bash
    npm run start
   ```

   - Android: `npm run android`
   - iOS: `npm run ios`
   - 웹: `npm run web`

## Firebase 구조

- `posts` 컬렉션
  - 필드: `title`, `content`, `imageUrl`, `authorId`, `authorEmail`, `createdAt`, `commentCount`
  - 서브컬렉션: `comments`
    - 필드: `content`, `authorId`, `authorEmail`, `createdAt`

## 환경 변수

Firebase Config가 코드에 직접 포함되어 있습니다. 필요 시 `.env`를 이용해서 보안을 강화하거나 빌드 환경별 설정을 나눌 수 있습니다.

## 문제 해결

### 로그인/회원가입 시 404 에러 발생
- **원인**: Firebase Authentication의 "이메일/비밀번호" 제공업체가 활성화되지 않음
- **해결**: Firebase 콘솔 → Authentication → Sign-in method → "이메일/비밀번호" 활성화

### "operation-not-allowed" 에러
- **원인**: Firebase Authentication에서 이메일/비밀번호 로그인이 비활성화됨
- **해결**: 위와 동일하게 Firebase 콘솔에서 활성화

### 네트워크 에러
- 인터넷 연결 확인
- Firebase API 키가 올바른지 확인
- Firebase 프로젝트가 활성화되어 있는지 확인

## 인증 방식 설명

Firebase Authentication은 **자동으로 토큰을 관리**합니다:
- 로그인 성공 시 Firebase가 자동으로 인증 토큰을 생성하고 저장합니다
- React Native에서는 AsyncStorage에, 웹에서는 브라우저 로컬 스토리지에 자동 저장됩니다
- 별도의 쿠키나 토큰 관리 코드가 필요 없습니다
- `onAuthStateChanged`를 통해 인증 상태가 자동으로 감지됩니다

## 향후 개선 아이디어

- 비밀번호 재설정 및 소셜 로그인 추가
- 게시글 좋아요, 북마크 기능
- Firestore 보안 규칙 고도화 및 관리자 페이지 구축
- 오프라인 캐싱 최적화 및 무한 스크롤 도입

