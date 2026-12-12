# 고양이카페 · Cat Café · 猫カフェ

세로 방 배경은 900×2000px이며 위 120px, 아래 130px을 배치 여백으로 잡았다. `big.jpg`는 모든 소품을 배치한 합성 그림, `default.jpg`는 첫 배치 그림, `set.jpg`는 첫 배치의 스킨 목록용 썸네일이다.

## 조립

- `placements.json`의 boxes 배열은 배경 기준 왼쪽, 위, 너비, 높이의 백분율이다. layer_order는 뒤에서 앞으로 그리는 순서이고 default는 처음 방에 놓는 소품이다.
- 창문은 선반 위 가로 메뉴판 자리의 `window.png`다. `wx_sun.jpg`, `wx_cloud.jpg`, `wx_rain.jpg`, `wx_snow.jpg`, `wx_night.jpg`를 behind_window 좌표에 배치하고 창틀을 앞에 덮는다. 좌표는 해당 PNG 너비·높이 기준의 0–1 비율이다. TV도 behind_tv 영역에 영상이나 사진을 넣고 틀을 앞에 덮는다. clock은 시계 바탕이며 합성 시안에 표시한 시곗바늘은 앱에서 따로 그릴 수 있다.
- 점등 느낌은 합성 시안에서 추가했다. 실제 적용 때는 벽과 해당 조명 사이에 은은한 빛을 얹을 수 있다.
- `g/`에는 기능 안내용 소형 이미지가 있다. 실제 기능과 연결하거나 기존 배치에 적용하는 작업은 앱 쪽에서 별도로 확인한다.

| 파일 | 한국어 | English | 日本語 |
| --- | --- | --- | --- |
| window | 날씨 창문 | Weather window | 天気の窓 |
| diary | 일기장 | Diary | 日記帳 |
| memo | 메모지 | Memo pad | メモ帳 |
| cd | 벽걸이 CD 플레이어 | Wall CD player | 壁掛けCDプレーヤー |
| doll | 천사 인형 | Angel doll | 天使の人形 |
| clock | 벽시계 | Wall clock | 掛け時計 |
| tv | 텔레비전 | Television | テレビ |
| game | 게임기 | Game console | ゲーム機 |
| novel | 소설책 | Novel books | 小説本 |
| bookwall | 펼친 책 | Open book | 開いた本 |
| essay | 노란 공책 | Yellow notebook | 黄色いノート |
| catframe | 작은 액자 | Small framed picture | 小さな額絵 |
| fairy | 꽃 액자 | Floral picture | 花の額絵 |
| rabbit | 풍경 액자 | Landscape picture | 風景の額絵 |
| fish | 어항 | Fishbowl | 金魚鉢 |
| pot | 화분 | Potted plant | 鉢植え |
| rock | 링크 태그 | Link tag | リンクタグ |
| medal | 메달 | Medal | メダル |
| counter | 흰 타일 카운터 | White tile counter | 白タイルのカウンター |
| dresser | 검은 선반장 | Black shelving unit | 黒い棚 |
| xshelf | 벽선반 | Wall shelf | 壁棚 |
| xtable | 나무 테이블 | Wooden table | 木のテーブル |
| chair | 나무 의자 | Wooden chair | 木の椅子 |
| xrug | 크림색 러그 | Cream rug | クリーム色のラグ |
| pendant | 천장 펜던트 조명 | Pendant light | ペンダントライト |
| lamp | 황동 벽등 | Brass wall lamp | 真鍮の壁灯 |
| xcat | 주황 고양이 | Orange cat | 茶トラ猫 |
| xcata | 갈색 고양이 | Brown cat | 茶色い猫 |
| yarn | 청록 털실 | Teal yarn | 青緑の毛糸 |
| bluebag | 파란 원두 봉투 | Blue coffee bags | 青いコーヒー袋 |
| coffeebag | 원두 봉투 | Coffee bag | コーヒー袋 |
| bottle | 갈색 병 | Brown bottle | 茶色い瓶 |
| brewer | 드리퍼 | Coffee dripper | コーヒードリッパー |
| cup | 커피잔 | Coffee cup | コーヒーカップ |
| cups | 종이컵 더미 | Paper cup stacks | 紙カップの束 |
| mugs | 걸어 둔 머그잔 | Hanging mugs | フックに掛けたマグ |
| bell | 황동 종 | Brass bell | 真鍮のベル |
| bookb | 책 더미 | Book stack | 本の束 |
| vase | 꽃병 | Flower vase | 花瓶 |
| plaque | 작은 장식판 | Small plaque | 小さな飾り板 |
| bheart | 하트 장식 | Heart ornament | ハートの飾り |

## 앱 적용 (클로드)

- 스킨 이름은 `cafe`예요 (`XS.cafe`). 처음 놓이는 물건은 `placements.json`의 default와 같아요.
- 교체 그림: 벽걸이 오디오(`cd.png`, 누르면 음악 플레이어), 네모 어항(`fish.png`, 검은 선반장 넷째 칸 판 위, 누르면 어항 운세), 다섯 칸 선반장(`dresser.png`), 얇은 벽선반(`xshelf.png`, 컵은 아래·원두 봉투는 위).
- 러그는 테이블·의자보다 뒤에 그려져요. 겹치는 순서는 `layer_order` 그대로 앱에서도 지켜요 (`zb`).
- 꽃병 그림은 장식 `xvase.png`로 써요. 별 모빌·별·곰 쿠키·초록 하트는 이 방에 그림이 없어서 빼요 (`no`).
- 창문은 유리(투명한 부분)를 눌러도 창밖 날씨가 열려요.
