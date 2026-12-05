// 대표 국면은 사람이 손으로 정한 것. DB 결과가 아님
// (2026-12-06) 진단 탭 카드의 체스판 그림용. 카드에 어떤 계열이 나올지는 results.js(Q6 결과)가 정하고,
// 페이지는 그 계열 이름으로 아래 목록을 찾아 판을 그린다. 목록에 없는 계열이면 판을 그리지 않는다.
//   fen       : 국면 (FEN의 말 배치 부분만. 8번 줄부터 1번 줄까지, 숫자 = 빈 칸 수, 대문자 = 백, 소문자 = 흑)
//   highlight : 골드로 칠할 두 칸 (마지막 수가 출발한 칸, 도착한 칸)
//   moves     : 판 아래에 적는 수순
window.POSITIONS = {
  "Pirc Defense": {
    fen: "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR",
    highlight: ["g7", "g6"],
    moves: "1.e4 d6 2.d4 Nf6 3.Nc3 g6"
  },
  "Ruy Lopez": {
    fen: "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R",
    highlight: ["f1", "b5"],
    moves: "1.e4 e5 2.Nf3 Nc6 3.Bb5"
  },
  "Italian Game": {
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R",
    highlight: ["f1", "c4"],
    moves: "1.e4 e5 2.Nf3 Nc6 3.Bc4"
  }
};
