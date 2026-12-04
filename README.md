# 은혜로운 기도원 기독교절기달력

달력, 유튜브 영상, 기도원 소개와 Supabase 기반 주보를 제공하는 Vercel 웹앱입니다.

## 주보 권한

- 일반 사용자는 로그인 없이 공개된 주보를 조회합니다.
- 관리자는 Supabase 이메일·비밀번호로 로그인해 주보를 등록, 수정, 삭제합니다.
- 쓰기 권한은 브라우저 코드가 아니라 Supabase RLS에서 관리자 UID로 제한합니다.
- Service Role 또는 Secret key는 클라이언트와 저장소에서 사용하지 않습니다.

## Vercel 환경변수

Production, Preview, Development 환경에 다음 값을 설정합니다.

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `YOUTUBE_API_KEY`

`/api/config`는 브라우저용 Supabase URL과 Publishable key만 전달합니다. Publishable key는 반드시 RLS와 함께 사용해야 합니다.

## 로컬 확인

정적 화면만 확인할 때는 다음 명령을 사용합니다.

```sh
python3 -m http.server 8000 --directory public
```

Supabase 연동까지 확인하려면 Vercel CLI 또는 동일한 환경변수를 제공하는 로컬 서버가 필요합니다.

음력 공휴일, 대체공휴일, 예약 푸시 알림과 약도는 아직 포함하지 않습니다. 감사주일 설정은 기기별로 저장됩니다.
