# 팜비서 (Farm Secretary)

농업인의 영농일지, 한우 사육, 농자재 사용, 작업 일정, 농산물 판매와 농장 수입·지출을 관리하는 모바일 우선 웹앱입니다.

## 주요 기능
- 홈 대시보드와 오늘 할 일
- 영농일지 및 작물별 재배·수익 기록
- 한우 개체·건강·체중·예방접종·사료·사육비 관리
- 농약·비료 사용 이력
- 농장 수입·지출 및 농산물 판매·미수금 관리
- 작업 일정과 월별 농사 계획
- 경영 보고서 및 로컬 JSON 백업
- 농장 프로필과 규모 관리

## 기술 구성
- Next.js 15 / React 19
- Supabase Auth 및 PostgreSQL
- 사용자별 데이터 접근 제어(Row Level Security)
- 모바일 웹앱 / PWA 기본 설정

## 배포 상태
소스 코드와 자동 빌드 검사는 준비되어 있습니다. 공개 서비스로 사용하려면 운영자가 소유한 Supabase 프로젝트와 Vercel 계정을 연결하고 환경변수를 등록해야 합니다. 실계정 회원가입, 이메일 인증, 다중 사용자 데이터 격리, 갤럭시 실기기 검증은 배포 후 별도로 확인해야 합니다.

## 배포 빠른 시작

### 1. Supabase 데이터베이스
1. Supabase에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/schema.sql` 전체를 실행합니다.
3. Authentication 설정에서 이메일 로그인을 활성화합니다.
4. Authentication의 Site URL과 Redirect URL에 배포 도메인을 등록합니다.

### 2. Vercel 배포
1. Vercel에 GitHub 계정을 연결합니다.
2. `666904lee/-farm-secretary` 저장소를 새 프로젝트로 가져옵니다.
3. Framework Preset은 Next.js를 선택합니다.
4. 아래 환경변수를 등록합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`: Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/publishable key
5. Deploy를 실행합니다.

`.env.example`은 로컬 설정 참고용입니다. 실제 값은 Vercel 프로젝트 환경변수에 직접 입력하고 GitHub에 커밋하지 마세요. `service_role` 키는 브라우저에 노출되는 `NEXT_PUBLIC_*` 변수에 절대 넣지 않습니다.

### 3. 배포 후 점검
- 새 이메일로 가입하고 이메일 인증 및 로그인이 되는지 확인
- 사용자 A가 저장한 농장 기록이 사용자 B에게 보이지 않는지 확인
- 로그아웃 후 농장 데이터가 화면에 남지 않는지 확인
- 갤럭시 브라우저에서 화면 크기, 입력, 저장, 뒤로 가기를 확인

기존 Supabase 프로젝트를 사용하는 경우에는 새로 만든 기능에 해당하는 `supabase/migrations/` 파일을 순서대로 적용하세요. 신규 프로젝트는 최신 `supabase/schema.sql`을 기준으로 시작합니다.

## 로컬 실행

```bash
npm install
npm run dev
```

빌드 검사:

```bash
npm run build
```

## 알려진 제한
- Supabase 환경변수가 없으면 현재 기기의 localStorage 저장 모드로 동작하며, 이 자료는 다른 기기나 계정과 자동 공유되지 않습니다.
- 기존 localStorage 자료를 클라우드 계정으로 자동 이전하지 않습니다. 이전 전 원본 기기 자료를 지우지 마세요.
- 실제 AI 상담 API, 백그라운드 푸시 알림, 자동 농약 처방 기능은 연결되어 있지 않습니다.
- 경영 수익 계산은 사용자가 입력한 자료에 기반한 참고용이며 세무·회계 확정 자료가 아닙니다.
