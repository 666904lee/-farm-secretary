# 팜비서 배포 및 서버 연결 안내

현재 저장소는 Next.js 15 기반 모바일 우선 웹앱입니다. Supabase 환경변수를 넣기 전에는 브라우저 기기 저장 모드로 동작하며, 로그인과 계정별 클라우드 저장은 Supabase 설정 후 사용할 수 있습니다.

## 1. Supabase 프로젝트 연결

1. Supabase에서 새 프로젝트를 생성합니다.
2. SQL Editor를 열고 저장소의 `supabase/schema.sql` 전체를 실행합니다.
3. Project Settings의 API 화면에서 Project URL과 anon/publishable key를 확인합니다.
4. 배포 서비스의 환경변수에 다음 두 값만 등록합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. 환경변수 저장 후 새 배포를 실행합니다.

주의: `service_role` 키는 브라우저에 노출되는 `NEXT_PUBLIC_*` 변수에 절대 넣지 않습니다. 비밀번호와 키를 채팅, 공개 이슈, 소스 코드에 올리지 마세요.

## 2. 인증 설정

Supabase Authentication에서 이메일 로그인을 활성화합니다. 이메일 인증을 사용하는 경우 Site URL과 Redirect URL에 실제 배포 도메인을 등록합니다. 테스트 중 인증 메일이 오지 않으면 Supabase의 SMTP/이메일 발송 설정을 확인합니다.

## 3. 한우 관리 기능 업데이트

기존 Supabase 프로젝트를 이미 운영 중이라면 SQL Editor에서 `supabase/migrations/002_cattle_management.sql` 파일의 내용을 실행하세요. 새 프로젝트는 `supabase/schema.sql`을 실행한 뒤 동일한 마이그레이션도 실행하면 됩니다.

추가된 항목은 출생일, 성별, 체중(kg), 백신·질병 메모, 출하 예정일입니다. 출생일은 실제 출생일을 직접 입력하며, 입력하지 않으면 월령을 표시하지 않습니다.

## 4. 한우 건강 이력 기능 업데이트

기존 Supabase 프로젝트를 사용하는 경우 SQL Editor에서 `supabase/migrations/003_cattle_health_records.sql`을 실행하세요. 새 프로젝트는 최신 `supabase/schema.sql`에 해당 테이블과 RLS 정책이 포함되어 있습니다.

한우 개체별로 날짜, 기록 종류(예방접종·구충·진료·질병·치료·기타), 상세 내용을 여러 건 저장할 수 있습니다. 기록은 해당 개체의 소유자만 접근하도록 RLS 정책을 적용합니다. 홈 화면에는 앞으로 30일 이내 출하 예정일이 등록된 개체가 표시됩니다.

## 5. 한우 체중 변화 기록 기능 업데이트

기존 Supabase 프로젝트에서는 SQL Editor에서 `supabase/migrations/004_cattle_weight_records.sql`을 실행하세요. 새 프로젝트는 최신 `supabase/schema.sql`에 포함되어 있습니다.

한우 개체별로 측정일, 체중(kg), 메모를 여러 건 저장합니다. 최근 측정 기록을 최대 5건 표시하고 직전 측정값과의 증감도 계산합니다. 새 체중을 저장하면 개체 카드의 현재 체중도 함께 갱신됩니다. 체중 이력은 개체 소유자만 접근하도록 RLS를 적용합니다.

## 6. 한우 예방접종 예정 알림 업데이트

기존 Supabase 프로젝트에서는 SQL Editor에서 `supabase/migrations/005_cattle_vaccination_reminders.sql`을 실행하세요. 새 프로젝트는 최신 `supabase/schema.sql`에 포함되어 있습니다.

개체별 백신명, 접종 예정일, 메모를 저장하고 접종 후 완료로 표시할 수 있습니다. 홈 화면에는 예정일 전후 30일 범위의 미완료 접종이 표시됩니다. 실제 휴대폰 푸시 알림은 아직 지원하지 않으며, 앱을 열었을 때 확인하는 일정 알림입니다. 데이터는 개체 소유자만 접근하도록 RLS를 적용합니다.

## 7. 한우 사료 급여량·사료비 관리 업데이트

기존 Supabase 프로젝트에서는 SQL Editor에서 `supabase/migrations/006_cattle_feed_records.sql`을 실행하세요. 새 프로젝트는 최신 `supabase/schema.sql`에 포함되어 있습니다.

개체별 급여일, 사료 종류(TMR·배합사료·볏짚·건초·기타), 급여량(kg), kg당 단가, 메모를 저장합니다. 급여량과 단가를 곱해 비용을 계산하며, 홈 화면에 이번 달 등록 사료비 합계를 표시합니다. 기록은 개체 소유자만 접근하도록 RLS를 적용합니다.

## 8. 데이터 접근 보안 확인

`supabase/schema.sql`은 농장 프로필, 영농일지, 한우, 한우 건강·체중·예방접종·사료 급여 이력, 수입·지출 테이블에 RLS를 활성화하고 `auth.uid()`와 소유자 ID가 일치하는 행만 접근하도록 정책을 설정합니다.

배포 후 다음을 확인합니다.
- 사용자 A로 저장한 자료가 사용자 A의 로그인에서 보이는지
- 사용자 B로 로그인하면 사용자 A의 자료가 보이지 않는지
- 로그아웃 후에는 이전 사용자의 클라우드 자료가 노출되지 않는지
- 브라우저 개발자 도구에서 service_role 키가 노출되지 않는지

## 9. 현재 알려진 제한

- 로그인/회원가입 UI와 Supabase 브라우저 클라이언트는 구현되어 있습니다.
- 영농일지, 한우, 한우 건강·체중·예방접종·사료 급여 이력, 수입·지출의 Supabase 읽기/쓰기 코드가 있습니다.
- Supabase 프로젝트 생성, 환경변수 등록, 실계정 인증 및 다중 사용자 보안 테스트는 운영자가 실제 프로젝트에서 완료해야 합니다.
- 기존 기기 localStorage 자료를 클라우드로 자동 이전하는 기능은 아직 없습니다. 이전 전에는 기존 기기 데이터를 지우지 마세요.
- AI 상담 화면은 시제품이며 실제 AI 응답 기능은 연결되지 않았습니다.
- 현재 앱은 모바일 웹앱입니다. PWA 설치와 갤럭시 실기기 검증은 별도 완료가 필요합니다.

## 10. 로컬 개발

```bash
npm install
npm run dev
```

배포 전 `npm run build`로 빌드 오류를 확인합니다.
