# 세상수집가 · Collect the World

나만의 방에서 일기, 글, 음악, 영화·책 기록을 모으는 웹앱이에요. 빌드 과정 없이 HTML·CSS·JavaScript로만 만들었어요.

- 앱 주소: https://hiyasamo.github.io/collect-the-world/ (GitHub Pages를 켠 뒤)
- 원래 만든 곳: Claude 아티팩트 "Collect the World"

## 실행하기

```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/
```

폰에서는 앱 주소를 연 뒤 브라우저 메뉴에서 **홈 화면에 추가**(앱 설치)를 누르면 앱처럼 열려요.

## 폴더 구조

| 경로 | 내용 |
|---|---|
| `index.html` | 앱 본체(아이콘·스티커·속지 그림이 base64로 들어 있어 큰 파일이에요) |
| `app-improvements/` | 다이어리 개선 모듈: 백업, 기분·활동, 달력, 한 달 요약, 스티커 도구, 쓰기/꾸미기 모드(`write-mode.*`), 작은 보완(`extras.js`) |
| `diary-design/` | 다이어리 공통 디자인 |
| `room2/` ~ `room6t/` | 방 스킨 그림(가구, 배경, 창밖 날씨, 썸네일) |
| `guide*/` | 방 사용 설명서 아이콘 |
| `fonts/MyHand.ttf` | 손글씨 폰트 |
| `bgm3.mp3`, `wish.mp3` | 배경음악, 스탠드 오르골 |
| `manifest.webmanifest`, `sw.js`, `icons/` | 폰에 앱으로 설치하기 위한 설정 |

스킨 목록은 `index.html` 안의 `const XS=/*XS*/{...}/*XS*/` 한 줄에 있어요.

## 기록 저장

- 모든 기록은 **각 기기 브라우저 안**에 저장돼요(이 저장소에는 기록이 올라가지 않아요).
  - `localStorage`: `geulmoum.v1`(글 목록), `geulmoum.room.v1`(방과 다이어리 등 나머지 전부)
  - IndexedDB: `geulbodeum`(사진·음악 등), `cw-ufu`(내 그림 가구·배경)
- 방의 체크 하트 → **전체 백업 저장** / **음악 빼고 가볍게 저장** / **백업 불러오기**로 옮기거나 보관해요.
- 이 저장 키와 백업 형식(`app:'geulmoum'`, `v:3`)은 바꾸지 말고, 새 필드만 추가해 주세요.

## 외부 서비스

- Google Fonts(감자꽃, 고운바탕, 나눔명조, Jost): 인터넷 연결 시 자동으로 불러와요.
- open-meteo(날씨, 키 필요 없음): 위치는 코드의 `LAT`, `LON` 상수.
- Claude 전용 기능(`claude.use`)은 `index.html` 맨 앞의 작은 대체 코드(shim)로 처리해요. 백업 저장은 일반 다운로드로 되고, AI 기능(사진 글자 읽기, 운세 문장)은 꺼진 채로 동작해요.
- 비밀번호나 API 키는 필요 없어요. 나중에 Firebase를 붙이면 `FIREBASE_API_KEY` 같은 설정이 생겨요.

## 고칠 때 지켜 주세요

- 기존 기록과 저장 구조를 지우거나 초기화하지 않기.
- 폰 세로 화면(가로 약 390px) 기준으로 확인하기.
- 다른 앱의 그림·캐릭터를 따라 그리지 않기.
