# 팜비서 (Farm Secretary) v0.3

농업인 여러 명이 각자 계정을 만들어 사용하는 모바일 우선 농장 관리 서비스의 MVP입니다.

## 현재 화면 기능
- 홈 대시보드
- 영농일지 등록
- 한우 개체 등록
- 비료량 계산기
- 농장 수입·지출 기록
- AI 상담 화면(실제 AI 연결 전 단계)

## 멀티유저 기반 추가
- Supabase용 개인 프로필·영농일지·한우·수입지출 테이블
- 모든 농장 데이터 테이블에 Row Level Security(RLS) 적용
- 각 데이터는 로그인 사용자 본인(user_id)만 읽고 쓰도록 정책 설정
- 신규 가입 시 개인 프로필 자동 생성 트리거

## Supabase 연결 준비
1. Supabase에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/schema.sql` 전체를 실행합니다.
3. 프로젝트의 Project URL과 anon/publishable key를 환경변수로 설정합니다.
4. `.env.example`을 참고해 로컬 환경에 `.env.local` 파일을 만들고 값을 입력합니다.

필요한 환경변수:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 실행
`npm install` 후 `npm run dev`를 실행합니다.

## 현재 한계
현재 앱 화면의 영농일지·한우·수입지출 저장은 아직 브라우저 localStorage 기반입니다. Supabase 테이블과 보안 정책은 준비했지만, 회원가입/로그인 화면 및 실제 클라우드 저장 연결은 다음 단계에서 구현해야 합니다. 따라서 아직 다른 회원이 실제로 가입해 함께 사용하는 서비스로 공개할 단계는 아닙니다.
