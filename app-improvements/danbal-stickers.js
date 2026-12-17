/* 단발이 스티커 32종 추가 (2026-12-17, 지희 · Claude)
   다이어리 스티커 창 「소품」 탭에 기존 단발이(e41~e52) 뒤로 이어서 들어가요.
   생활 8 · 여행 7 · 음식 6 · 휴대폰 5 · 소품 6. 그림 파일: assets/i/danbal/ */
(function(){'use strict';if(typeof MSK==='undefined')return;
  const add={
    e53:'danbal-cook.png' /* 요리하기 */,
    e54:'danbal-vacuum.png' /* 청소기 돌리기 */,
    e55:'danbal-laundry.png' /* 빨래 널기 */,
    e56:'danbal-water.png' /* 화분에 물 주기 */,
    e57:'danbal-sleep.png' /* 꿀잠 */,
    e58:'danbal-yoga.png' /* 요가 */,
    e59:'danbal-coffee.png' /* 커피 한 잔 */,
    e60:'danbal-read.png' /* 책 읽기 */,
    e61:'danbal-camera.png' /* 사진 찍기 */,
    e62:'danbal-map.png' /* 지도 보기 */,
    e63:'danbal-plane.png' /* 비행기 창가 */,
    e64:'danbal-camping.png' /* 캠핑 */,
    e65:'danbal-beach.png' /* 바닷가 튜브 */,
    e66:'danbal-train.png' /* 기차 여행 */,
    e67:'danbal-suitcase2.png' /* 여권 들고 출발 */,
    e68:'danbal-ramen.png' /* 라면 먹기 */,
    e69:'danbal-cake.png' /* 생일 케이크 */,
    e70:'danbal-icecream.png' /* 아이스크림 */,
    e71:'danbal-kimbap.png' /* 김밥 말기 */,
    e72:'danbal-pizza.png' /* 피자 한 조각 */,
    e73:'danbal-bread.png' /* 빵 굽기 */,
    e74:'danbal-selfie.png' /* 셀카 */,
    e75:'danbal-text.png' /* 하트 메시지 */,
    e76:'danbal-music.png' /* 음악 듣기 */,
    e77:'danbal-videocall.png' /* 영상 통화 */,
    e78:'danbal-phonebed.png' /* 누워서 폰 보기 */,
    e79:'danbal-umbrella.png' /* 우산 쓰기 */,
    e80:'danbal-bouquet.png' /* 꽃다발 */,
    e81:'danbal-gift.png' /* 선물 상자 */,
    e82:'danbal-balloon.png' /* 풍선 */,
    e83:'danbal-letter.png' /* 편지 쓰기 */,
    e84:'danbal-cat.png' /* 고양이 안기 */
  };
  for(const k in add)if(!MSK[k])MSK[k]='assets/i/danbal/'+add[k]+'?v=2';
})();
