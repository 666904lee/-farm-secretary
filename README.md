# 팜비서 (Farm Secretary)

농업인의 영농일지, 한우 개체, 농장 수입·지출을 관리하는 모바일 우선 웹앱입니다.

## 현재 기능
- 홈 대시보드
- 영농일지 기록
- 한우 개체 등록
- 비료 사용량 계산기
- 농장 수입·지출 기록
- AI 농업 상담 화면(실제 AI 연결 전)

## 개발 진행
- [x] Supabase 브라우저 클라이언트 기본 모듈
- [x] 이메일/비밀번호 로그인 화면
- [x] 이메일/비밀번호 회원가입 화면
- [x] 가입 시 표시 이름을 사용자 메타데이터로 전달
- [ ] Supabase 프로젝트 생성 및 환경변수 연결
- [ ] 로그인 필수 접근 제어
- [ ] localStorage 데이터를 Supabase 계정별 DB 저장으로 이전
- [ ] 다중 사용자 RLS 검증
- [ ] 모바일 설치(PWA) 및 실기기 테스트

## Supabase 설정
1. Supabase에서 프로젝트를 생성합니다.
2. SQL Editor에서 `supabase/schema.sql` 전체를 실행합니다.
3. 프로젝트의 Project URL과 anon/publishable key를 배포 환경변수로 등록합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. 서비스 역할 키(service_role)는 브라우저 환경변수에 절대 넣지 않습니다.

## 로컬 실행
```bash
npm install
npm run dev
```

로그인/회원가입 화면은 Supabase 환경변수가 있어야 실제 인증 요청을 보냅니다. 계정별 데이터 보호는 인증 접근 제어와 DB 연동을 완료한 뒤 검증해야 합니다.
