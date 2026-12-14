/* 빗길 우편배달 · 친구가 보내는 편지 100통 (3판마다 한 통: 3·6·9…300판)
   - 2026-12-14 지희가 고른 좋은 말 300개 중 100개를 반말 편지로 다시 썼어요(검토 문서: 「빗길 우편배달 편지 100통」).
   - 한 통 = [한국어, English, 日本語]. 받는 사람(「○○에게」)은 게임에서 물어본 이름, 보내는 사람은 판의 날씨(장)마다 두 가지가 번갈아요.
   - 예전 좋은 말 카드(rain-cards.js)는 「예전 카드」로만 보여요. */
(function(){
'use strict';
const L=[
[
"남들 속도에 휩쓸려서 네 호흡을 잃어버리지 않았으면 좋겠어. 네 페이스대로 가도 결국 도착할 거야.",
"I hope you don't lose your own breath trying to keep up with everyone else. Go at your own pace—you'll still get there.",
"人のペースに流されて、自分の呼吸を見失わないでほしいな。きみのペースで行っても、ちゃんとたどり着けるよ。"
],
[
"늦게 피는 꽃이 향기를 더 오래 머금는대. 네 계절도 가장 예쁠 때 꼭 찾아올 거야.",
"They say late-blooming flowers keep their scent the longest. Your season will come too, right when it's loveliest.",
"遅く咲く花ほど香りが長く続くんだって。きみの季節も、いちばんきれいな時にきっと来るよ。"
],
[
"남들이랑 똑같은 모양으로 살지 않아도 괜찮아. 세상에 똑같은 꽃은 하나도 없잖아.",
"You don't have to live in the same shape as everyone else. No two flowers in the world are alike.",
"みんなと同じ形で生きなくても大丈夫。世界に同じ花はひとつもないでしょ。"
],
[
"네 걸음이 느리다고 네가 덜 소중해지는 건 아니야. 천천히 와도 돼.",
"Walking slowly doesn't make you any less precious. Take your time.",
"歩くのがゆっくりでも、きみの大切さは少しも減らないよ。ゆっくりおいで。"
],
[
"조금 서툴러도 괜찮아. 처음 해보는 거잖아. 처음은 원래 다 그래.",
"It's okay to be a little clumsy. It's your first time. First times are always like that.",
"少しぎこちなくても大丈夫。はじめてなんだもの。はじめてはみんなそうだよ。"
],
[
"어제보다 딱 1밀리미터만 나아졌어도 충분히 대견한 거야. 오늘의 너, 잘했어.",
"Even one millimeter better than yesterday is something to be proud of. You did well today.",
"昨日より1ミリだけ進めたなら、それだけで十分えらいよ。今日のきみ、よくがんばったね。"
],
[
"남이 해주는 백 마디 칭찬보다 네가 너한테 건네는 다정한 말 한마디가 더 힘이 세. 오늘은 너한테 먼저 말 걸어줘.",
"One kind word you give yourself is stronger than a hundred compliments from others. Talk to yourself first today.",
"人からの百のほめ言葉より、自分にかけるやさしい一言のほうが強いんだ。今日は自分に先に話しかけてあげて。"
],
[
"완벽하게 준비될 때까지 기다리지 않아도 돼. 조금 모자란 채로 시작해서 걸으면서 채우면 되니까.",
"You don't have to wait until you're perfectly ready. Start a little unready and fill in the gaps as you go.",
"完璧に準備できるまで待たなくていいよ。少し足りないまま始めて、歩きながら満たしていけばいいから。"
],
[
"깜깜해서 아무것도 안 보여도 한 걸음만 내디디면 다음 한 걸음이 보일 거야. 작은 걸음이 모여서 큰길이 되더라.",
"Even when it's too dark to see, one step will show you the next. Small steps add up to a wide road.",
"真っ暗で何も見えなくても、一歩ふみ出せば次の一歩が見えてくるよ。小さな一歩が集まって大きな道になるんだ。"
],
[
"작은 일을 해낸 날에도 너를 아낌없이 칭찬해 줘. 그 기쁨이 내일을 살아갈 힘이 돼.",
"Praise yourself generously even for small wins. That joy is what carries you into tomorrow.",
"小さなことをやりとげた日も、思いきり自分をほめてあげて。その喜びが明日を生きる力になるから。"
],
[
"삐뚤빼뚤해도 네가 직접 그린 그림이 남이 대신 그려준 완벽한 그림보다 훨씬 값져. 네 인생도 그래.",
"A wobbly picture you drew yourself is worth far more than a perfect one someone drew for you. So is your life.",
"がたがたでも、自分で描いた絵は人が代わりに描いた完璧な絵よりずっと価値があるよ。きみの人生もそう。"
],
[
"이불 개기, 물 한 잔 마시기. 그런 작은 일부터 하나씩 해내다 보면 하루가 조금씩 네 편이 될 거야.",
"Make the bed, drink a glass of water. Do the little things one by one, and the day will slowly come over to your side.",
"布団をたたむ、水を一杯飲む。そんな小さなことからひとつずつやっていけば、一日が少しずつきみの味方になるよ。"
],
[
"부족하면 부족한 대로, 서툴면 서툰 대로 지금의 너를 그대로 안아줬으면 좋겠어.",
"Not enough as you are, clumsy as you are—I hope you'll hug the you of right now, just as you are.",
"足りないなら足りないまま、不器用なら不器用なまま、今のきみをそのまま抱きしめてほしいな。"
],
[
"계획대로 안 되는 날도 있지만, 그 덕분에 생각지도 못한 행운을 만나기도 해. 오늘 길이 좀 돌아가도 괜찮아.",
"Some days don't go as planned, and that's how we stumble onto unexpected luck. It's okay if today's road takes a detour.",
"計画どおりにいかない日もあるけど、そのおかげで思いがけない幸運に出会うこともある。今日は少し遠回りでも大丈夫。"
],
[
"잠깐 멈춰서 하늘 한번 올려다봐. 봄비 그치고 나면 하늘이 참 맑거든.",
"Stop for a moment and look up at the sky. It's so clear after the spring rain.",
"ちょっと立ち止まって空を見上げてみて。春雨のあとの空はとても澄んでいるから。"
],
[
"지금 헤매는 건 길을 잃은 게 아니야. 너한테 꼭 맞는 길을 찾는 중이라서 그래.",
"Wandering now doesn't mean you're lost. You're just searching for the road that fits you best.",
"今さまよっているのは、道に迷ったからじゃないよ。きみにぴったりの道を探している途中なんだ。"
],
[
"실패는 네가 못나서 생긴 게 아니야. 남들이 무서워서 못 한 도전을 네가 해봤다는 훈장이야.",
"Failing doesn't mean you're not good enough. It's a medal for trying what others were too scared to try.",
"失敗はきみがだめだからじゃない。みんながこわくてできなかった挑戦をしてみた、という勲章なんだ。"
],
[
"실패한 하루 같은 건 없어. 배운 게 조금 많았던 하루가 있을 뿐이야.",
"There's no such thing as a failed day. Only days when you learned a little more.",
"失敗した一日なんてないよ。少し多めに学んだ一日があるだけ。"
],
[
"두려움은 그림자 같아서, 빛 쪽으로 돌아서면 저절로 네 등 뒤로 물러나.",
"Fear is like a shadow: turn toward the light, and it falls behind you on its own.",
"こわさは影みたいなもの。光のほうを向けば、自然と背中のうしろに下がっていくよ。"
],
[
"지금 무서운 그 일은 사실 네가 한 계단 올라가려고 넘는 문턱일지도 몰라.",
"The thing that scares you now might be the doorstep you cross to climb one step higher.",
"今こわいそのことは、きみが一段上がるためにこえる敷居なのかもしれないね。"
],
[
"불안하다는 건 그만큼 더 나은 내일을 간절히 바란다는 뜻이래. 너 지금 잘하고 있는 거야.",
"Feeling anxious means you truly want a better tomorrow. You're doing just fine.",
"不安になるのは、それだけいい明日を強く願っているからなんだって。きみはちゃんとがんばってるよ。"
],
[
"걱정의 90%는 실제로 안 일어나고, 남은 10%도 막상 닥치면 어떻게든 풀리더라. 너무 미리 무서워하지 마.",
"90% of worries never happen, and the other 10% somehow work out when they come. Don't be scared too early.",
"心配ごとの90%は実際には起こらなくて、残りの10%もいざとなればなんとかなるんだ。先回りしてこわがりすぎないで。"
],
[
"불안은 머릿속에서 자라고, 몸을 움직이면 잦아들어. 내일은 아주 작은 것 하나만 해보자.",
"Anxiety grows in your head and quiets down when you move. Tomorrow, let's try just one tiny thing.",
"不安は頭の中で育って、体を動かすと静まっていく。明日はほんの小さなことをひとつだけやってみよう。"
],
[
"무서워하지 마. 넌 이미 잘하고 있어.",
"Don't be afraid. You're already doing well.",
"こわがらないで。きみはもうちゃんとできてるよ。"
],
[
"완벽하려고 애쓰는 건 사실 겁이 나서일 때가 많아. 조금 서툴러도 괜찮다고 너한테 허락해 줘.",
"Trying to be perfect is often just fear in disguise. Give yourself permission to be a little clumsy.",
"完璧であろうとするのは、じつはこわいからってことが多いんだ。少し不器用でもいいって、自分に許してあげて。"
],
[
"모든 걸 다 잘하려고 하지 않아도 돼. 가끔은 대충 넘어가도 세상은 안 무너지더라.",
"You don't have to do everything well. The world doesn't fall apart when you let things slide sometimes.",
"全部うまくやろうとしなくていいよ。ときどき適当にすませても、世界はこわれないから。"
],
[
"실수해도 괜찮고 돌아가도 괜찮아. 인생엔 정답지도 없고 탈락도 없으니까.",
"It's okay to make mistakes and okay to go the long way. Life has no answer key and no one gets cut.",
"まちがえても、遠回りしても大丈夫。人生には正解の紙も、落第もないんだから。"
],
[
"실수한 날엔 \"그럴 수도 있지, 다음엔 더 잘하면 돼\"라고 너한테 말해줘. 나도 옆에서 같이 말해줄게.",
"On days you slip up, tell yourself, \"That happens. I'll do better next time.\" I'll say it right beside you.",
"失敗した日は「そういうこともあるよ、次はもっとうまくやればいい」って自分に言ってあげて。わたしもとなりで一緒に言うから。"
],
[
"오늘 좀 무너졌으면 어때. 다시 털고 일어날 힘이 네 안에 아직 그대로 있는걸.",
"So what if you fell apart a little today? The strength to get back up is still right there inside you.",
"今日ちょっとくずれたって、いいじゃない。また立ち上がる力は、きみの中にちゃんと残ってるんだから。"
],
[
"안 넘어지는 사람보다 넘어져도 다시 털고 일어나는 사람이 결국 끝까지 가더라.",
"It's not the people who never fall, but the ones who get back up, who make it to the end.",
"転ばない人より、転んでもまた立ち上がる人のほうが、結局さいごまで行けるんだ。"
],
[
"완벽한 타이밍 같은 건 없대. 네가 마음먹은 바로 그때가 제일 좋은 때야.",
"There's no such thing as perfect timing. The moment you make up your mind is the best time.",
"完璧なタイミングなんてないんだって。きみが心を決めたその時が、いちばんいい時だよ。"
],
[
"흔들린다는 건 부러진 게 아니야. 바람을 견디면서 뿌리를 더 깊이 내리고 있다는 뜻이야.",
"Swaying isn't breaking. It means you're sending your roots deeper while you weather the wind.",
"ゆれるのは折れたってことじゃない。風にたえながら、根をもっと深くのばしてるってことだよ。"
],
[
"가진 게 하나도 없는 것 같은 날에도 다시 시작할 용기 하나면 충분해. 소나기는 금방 그쳐.",
"Even on days when you feel you have nothing, the courage to start again is enough. Showers pass quickly.",
"何も持っていない気がする日も、もう一度始める勇気がひとつあれば十分。夕立はすぐにやむよ。"
],
[
"지금 이 터널이 끝없을 것 같아도, 모든 터널엔 꼭 출구가 있어.",
"This tunnel may feel endless, but every tunnel has an exit.",
"このトンネルが終わらないように思えても、どんなトンネルにも必ず出口があるよ。"
],
[
"힘든 시기는 영원히 머물지 않아. 그런데 그걸 견뎌낸 단단함은 평생 네 안에 남아.",
"Hard times don't stay forever. But the strength you built getting through them stays with you for life.",
"つらい時期はずっとは続かない。でも、それを乗りこえた強さは一生きみの中に残るよ。"
],
[
"지금 멈춰 있는 것 같은 시간은 멈춤이 아니야. 더 높이 뛰려고 숨 고르는 중이야.",
"This time that feels like standing still isn't a stop. You're catching your breath before a higher jump.",
"止まっているように思える今の時間は、止まってるんじゃない。もっと高く跳ぶために息を整えてるんだ。"
],
[
"마음이 눅눅한 날엔 억지로 말리려 하지 말고, 그냥 비가 그치길 같이 기다리자.",
"On soggy-hearted days, don't force yourself to dry out. Let's just wait together for the rain to stop.",
"心がしめった日は、無理にかわかそうとしないで。雨がやむのを一緒に待とう。"
],
[
"마음속 파도가 거칠 땐 억지로 잠재우지 않아도 돼. 파도는 결국 지나가니까.",
"When the waves inside you get rough, you don't have to force them calm. Waves always pass.",
"心の波があらい時は、無理にしずめなくていいよ。波はいつか通りすぎるから。"
],
[
"오늘 네가 버틴 시간들이 모여서 내일 너를 받쳐줄 기둥이 될 거야.",
"All the hours you held on through today will become the pillar that holds you up tomorrow.",
"今日きみがたえた時間が集まって、明日のきみを支える柱になるよ。"
],
[
"지금 당장 결과가 안 보여도, 네가 뿌린 씨앗은 땅속에서 조용히 뿌리를 내리고 있어.",
"Even if you can't see results yet, the seeds you planted are quietly taking root underground.",
"今すぐ結果が見えなくても、きみがまいた種は土の中で静かに根をのばしているよ。"
],
[
"잘 버텼어. 아무도 모르는 너만의 싸움에서 오늘도 살아남았잖아. 그거면 됐어.",
"You held on. You survived another day of your own battle that no one else sees. That's enough.",
"よくたえたね。だれも知らないきみだけの戦いを、今日も生きぬいたんだもの。それで十分だよ。"
],
[
"한 걸음도 못 나간 것 같아 불안한 날엔, 제자리를 지킨 것만으로도 대단한 거라고 말해주고 싶어.",
"On days you worry you didn't move an inch, I want to tell you that holding your ground is something amazing too.",
"一歩も進めなかった気がして不安な日は、その場にふんばっただけでもすごいことだって伝えたいな。"
],
[
"유난히 지치는 날엔 잘하려고 하지 마. 그냥 무사히 넘기는 것만으로 충분해.",
"On extra-tiring days, don't try to do well. Just getting through safely is enough.",
"とくに疲れた日は、うまくやろうとしないで。ぶじに一日をこすだけで十分だよ。"
],
[
"무거운 짐은 잠깐 내려놔도 괜찮아. 쉼표가 있어야 다음 문장도 이어서 쓸 수 있잖아.",
"It's okay to set down your heavy load for a while. You need a comma to keep writing the next sentence.",
"重い荷物はちょっと下ろしても大丈夫。読点があるから、次の文も続けて書けるんだよ。"
],
[
"숨 가쁘게 달려온 너한테 필요한 건 채찍질이 아니라 따뜻한 차 한 잔이야. 오늘은 차 한 잔 하자.",
"After running so hard, what you need isn't a whip but a warm cup of tea. Let's have some tea today.",
"息を切らして走ってきたきみに必要なのは、むちじゃなくて温かいお茶一杯。今日はお茶にしよう。"
],
[
"아무것도 못 한 날에도, 숨 쉬고 버텨낸 것만으로 넌 네 몫을 다 한 거야.",
"Even on days you got nothing done, breathing and holding on means you did your part.",
"何もできなかった日でも、息をしてたえただけで、きみは自分の役目をちゃんと果たしたんだよ。"
],
[
"오늘도 무사히 집에 돌아왔지? 그것만으로도 큰일 해낸 거야.",
"You made it home safe again today, right? That alone is a big deal.",
"今日もぶじに家に帰ってきたよね? それだけで大きなことをやりとげたんだよ。"
],
[
"네 평범한 오늘이 누군가에겐 부러운 하루일지도 몰라. 오늘도 고생 많았어.",
"Your ordinary day might be someone else's dream day. You worked hard today.",
"きみのふつうの今日は、だれかにとってうらやましい一日かもしれない。今日もおつかれさま。"
],
[
"집에 오는 길에 발걸음이 무거웠다면, 그만큼 오늘을 열심히 살았다는 증거야.",
"If your steps felt heavy on the way home, it's proof of how fully you lived today.",
"帰り道の足どりが重かったなら、それだけ今日を一生けんめい生きた証拠だよ。"
],
[
"지금 겪는 이 힘든 시간이 나중엔 누군가를 위로해 줄 너만의 따뜻한 이야기가 될 거야.",
"The hard time you're going through will one day become your own warm story that comforts someone else.",
"今のこのつらい時間は、いつかだれかをなぐさめる、きみだけの温かい物語になるよ。"
],
[
"밤이 깊을수록 걱정은 실제보다 크게 부풀어. 중요한 고민은 아침으로 미루고 이제 자자.",
"Worries swell bigger the later it gets. Save the important thinking for morning and let's sleep now.",
"夜がふけるほど、心配は実際より大きくふくらむの。大事な悩みは朝にまわして、もう寝よう。"
],
[
"오늘 풀 수 없는 고민은 베개 밑에 넣어두자. 내일 아침 맑은 머리로 다시 꺼내 보면 돼.",
"Tuck today's unsolvable worries under your pillow. You can take them out again with a clear head tomorrow.",
"今日とけない悩みは枕の下にしまっておこう。明日の朝、すっきりした頭でまた取り出せばいいから。"
],
[
"모든 문제를 오늘 밤 안에 풀려고 하지 마. 시간만 풀 수 있는 매듭도 있더라.",
"Don't try to solve everything tonight. Some knots only time can untie.",
"すべての問題を今夜のうちに解こうとしないで。時間にしかほどけない結び目もあるから。"
],
[
"내일 뜨는 해는 오늘의 후회까지 비추지 않아. 그러니까 편히 눈 감아도 돼.",
"Tomorrow's sun won't shine on today's regrets. So it's okay to close your eyes and rest.",
"明日のぼる太陽は、今日の後悔までは照らさない。だから安心して目を閉じていいよ。"
],
[
"누워 쉬는 이 순간만큼은 내일 걱정을 잠깐 문밖에 세워두자.",
"Just for this moment of lying down, let's leave tomorrow's worries waiting outside the door.",
"横になって休むこの時間だけは、明日の心配をちょっとドアの外に立たせておこう。"
],
[
"내일 일은 내일의 너한테 맡기고, 지금은 푹 쉬는 것만 생각해.",
"Leave tomorrow to tomorrow's you. Right now, think only about resting well.",
"明日のことは明日のきみにまかせて、今はぐっすり休むことだけ考えて。"
],
[
"오늘 웃을 일이 하나도 없었다면, 이불 속에 쏙 들어가는 포근함으로 대신하자.",
"If nothing made you smile today, let the coziness of slipping under the covers make up for it.",
"今日笑えることがひとつもなかったなら、布団にもぐりこむぬくもりでかわりにしよう。"
],
[
"마음이 다 닳은 것 같은 날엔 따뜻한 물로 씻고 일찍 자는 게 제일 좋은 약이야.",
"On days your heart feels worn thin, a warm wash and an early night are the best medicine.",
"心がすりへった気がする日は、温かいお湯で洗って早く寝るのがいちばんの薬だよ。"
],
[
"수고했다는 말조차 버거울 만큼 지친 날엔 아무 말 없이 그냥 잠들어도 괜찮아.",
"On days too tiring even to hear \"good job,\" it's okay to just fall asleep without a word.",
"おつかれさまの一言さえ重たいほど疲れた日は、何も言わずにそのまま眠っても大丈夫。"
],
[
"상처받지 않으려고 세웠던 가시, 밤에는 조용히 내려놔도 돼.",
"The thorns you put up so you wouldn't get hurt—at night, you can quietly lay them down.",
"傷つかないように立てていたとげ、夜はそっと下ろしていいよ。"
],
[
"하루 종일 남의 기분 살피느라 놓쳤던 네 마음, 밤에는 꼭 안아줘.",
"The feelings you set aside all day while minding everyone else's—hold them close tonight.",
"一日じゅう人の顔色を見ていて置きざりにした自分の気持ち、夜はぎゅっと抱きしめてあげて。"
],
[
"애써 웃느라 굳은 얼굴, 이제는 편하게 풀어도 돼.",
"Your face is stiff from smiling so hard. You can let it relax now.",
"がんばって笑ってこわばった顔、もう楽にほどいていいよ。"
],
[
"누군가한테 기대고 싶은 밤이면 강한 척하지 않아도 돼. 조금 약해져도 괜찮아.",
"On nights you want to lean on someone, you don't have to pretend to be strong. It's okay to be a little weak.",
"だれかにもたれたい夜は、強いふりをしなくていいよ。少し弱くなっても大丈夫。"
],
[
"오늘 밤 누군가 그립다면, 그건 네 마음이 아직 따뜻하게 살아 있다는 뜻이야.",
"If you're missing someone tonight, it means your heart is still warm and alive.",
"今夜だれかが恋しいなら、それはきみの心がまだ温かく生きているってことだよ。"
],
[
"오늘 흘린 눈물은 마음을 씻어주는 제일 깨끗한 비였을 거야.",
"The tears you cried today were probably the cleanest rain, washing your heart.",
"今日流した涙は、心を洗ってくれるいちばんきれいな雨だったと思うよ。"
],
[
"오늘 하루 애쓴 너한테 아무 조건 없이 쉬는 밤을 선물해 줘. 잘 자.",
"Give yourself a night of rest, no strings attached, for all you did today. Sleep well.",
"今日がんばった自分に、なんの条件もなく休む夜をプレゼントしてあげて。おやすみ。"
],
[
"지금 당장 답이 안 보여도 괜찮아. 안개는 결국 걷히고, 길은 늘 거기 있어.",
"It's okay if you can't see the answer yet. The fog always lifts, and the road is always there.",
"今すぐ答えが見えなくても大丈夫。霧はいつか晴れるし、道はいつもそこにあるよ。"
],
[
"네가 걸어온 길은 하나도 헛되지 않아. 그 의미가 아직 도착하지 않았을 뿐이야.",
"Not one step of the road you've walked was wasted. Its meaning just hasn't arrived yet.",
"きみが歩いてきた道は、ひとつもむだじゃない。その意味がまだ届いていないだけ。"
],
[
"네 인생은 아직 다 쓰지 않은 소설이야. 지금 힘든 장면은 반전을 위한 복선일지도 몰라.",
"Your life is a novel that isn't finished yet. This hard scene might be foreshadowing a twist.",
"きみの人生はまだ書き終わっていない小説。今のつらい場面は、どんでん返しの伏線かもしれないよ。"
],
[
"지금 네가 작아 보여도, 넌 아직 자라는 중인 사람이야.",
"Even if you feel small right now, you're someone who's still growing.",
"今の自分が小さく見えても、きみはまだ育っている途中の人だよ。"
],
[
"너를 제일 잘 아는 사람은 결국 너야. 네 마음속 목소리를 믿어봐.",
"The person who knows you best is you. Trust the voice inside you.",
"きみをいちばんよく知っているのは、結局きみ自身。心の中の声を信じてみて。"
],
[
"마음이 싫다고 하는 길엔 억지로 들어가지 않아도 돼. 네 안의 작은 목소리에 귀 기울여줘.",
"You don't have to force yourself down a road your heart says no to. Listen to the small voice inside you.",
"心がいやだと言う道には、無理に入らなくていいよ。きみの中の小さな声に耳をかたむけて。"
],
[
"남이랑 비교하는 건 네 행복을 갉아먹는 도둑이야. 시선을 밖이 아니라 네 안으로 돌려봐.",
"Comparing yourself to others is a thief that nibbles away your happiness. Turn your eyes inward, not outward.",
"人とくらべるのは、きみの幸せをかじっていく泥棒だよ。目を外じゃなく、自分の中に向けてみて。"
],
[
"남들의 반짝이는 하이라이트랑 네 평범한 뒷이야기를 비교하면서 작아지지 마.",
"Don't shrink by comparing other people's sparkling highlights to your ordinary behind-the-scenes.",
"人のきらきらしたハイライトと、きみのふつうの舞台裏をくらべて、小さくならないで。"
],
[
"남의 평가에 너무 흔들리지 마. 그 사람들은 네 인생에 잠깐 스쳐 가는 관객일 뿐이야.",
"Don't let other people's judgments shake you too much. They're just an audience passing through your life.",
"人の評価にゆれすぎないで。その人たちは、きみの人生をちょっと通りすぎる観客にすぎないから。"
],
[
"남의 시선이라는 방에 너를 가두지 마. 그 문은 언제든 안에서 열 수 있어.",
"Don't lock yourself in a room built of other people's eyes. That door can always be opened from the inside.",
"人の目という部屋に自分を閉じこめないで。そのドアはいつでも内側から開けられるよ。"
],
[
"누가 너를 몰라준다고 네 가치가 1원이라도 줄어드는 건 아니야.",
"Someone not seeing your worth doesn't take a single penny off it.",
"だれかがきみを分かってくれなくても、きみの価値は1円だって減らないよ。"
],
[
"박수 쳐주는 사람이 없어도 괜찮아. 네가 네 하루의 가치를 알면 그걸로 충분해.",
"It's okay if no one claps for you. If you know what your day was worth, that's enough.",
"拍手してくれる人がいなくても大丈夫。きみが自分の一日の価値を知っていれば、それで十分。"
],
[
"남들이랑 다르다는 건 틀린 게 아니야. 너만의 특별한 무기를 하나 가졌다는 뜻이야.",
"Being different from others isn't being wrong. It means you have a special tool all your own.",
"みんなとちがうのは、まちがいじゃない。きみだけの特別な武器をひとつ持ってるってことだよ。"
],
[
"남한테 보여주기 위한 행복보다, 너만 아는 작고 진짜인 행복을 모아가자.",
"Instead of happiness for show, let's collect the small, real happiness only you know about.",
"人に見せるための幸せより、きみだけが知っている小さな本物の幸せを集めていこう。"
],
[
"모든 순간이 다 의미 있을 필요는 없어. 그냥 흘러가는 대로 두는 시간도 필요해.",
"Not every moment has to mean something. You need time that just drifts by, too.",
"すべての瞬間に意味がなくてもいいよ。ただ流れるままにしておく時間も必要なんだ。"
],
[
"가끔 멍하니 천장만 바라보는 시간이 제일 깊은 쉼이 되기도 해.",
"Sometimes just staring blankly at the ceiling is the deepest rest of all.",
"ときどきぼーっと天井をながめる時間が、いちばん深い休みになることもあるよ。"
],
[
"모든 걸 손에 쥐려 할수록 삶이 무거워져. 네 손을 떠난 일은 흘러가게 두자.",
"The more you try to hold on to everything, the heavier life gets. Let what's left your hands flow on.",
"全部を手ににぎろうとするほど、人生は重くなる。手をはなれたことは流れるままにしておこう。"
],
[
"누군가의 말 한마디에 네 하루 기분을 다 맡기지 마. 네 하루의 주인은 너야.",
"Don't hand your whole day's mood over to one person's words. You're the owner of your day.",
"だれかの一言に、一日の気分を全部あずけないで。きみの一日の主人はきみだよ。"
],
[
"거절하는 거 미안해하지 마. 네 마음의 평화를 지키는 게 언제나 먼저야.",
"Don't feel sorry for saying no. Protecting your peace always comes first.",
"ことわることを申しわけなく思わないで。きみの心の平和を守ることが、いつもいちばん先だよ。"
],
[
"선 넘는 사람한테 화내며 힘 빼기보다, 조용히 거리를 두는 게 현명할 때가 있어.",
"Sometimes quietly keeping your distance is wiser than wearing yourself out getting angry at people who cross the line.",
"線をこえてくる人に怒って力をつかうより、静かに距離をおくほうがかしこい時もあるよ。"
],
[
"너를 아끼지 않는 사람한테 네 귀한 마음이랑 시간을 다 내어주지 않아도 돼.",
"You don't have to give all your precious heart and time to people who don't cherish you.",
"きみを大切にしない人に、きみの大事な心と時間を全部あげなくていいんだよ。"
],
[
"모든 사람한테 좋은 사람이 되려다 보면, 정작 제일 소중한 너한테 나쁜 사람이 돼버려.",
"Trying to be good to everyone can turn you into someone who's unkind to the most precious person—you.",
"みんなにいい人でいようとすると、いちばん大切なきみ自身に冷たい人になってしまうよ。"
],
[
"다른 사람 감정까지 네 책임처럼 떠안지 마. 그 사람 기분은 그 사람 몫이야.",
"Don't carry other people's feelings as if they were your responsibility. Their mood is theirs to handle.",
"人の気持ちまで自分の責任みたいにかかえこまないで。その人の気分は、その人の受けもちだよ。"
],
[
"상처받지 마. 넌 그런 대접 받을 사람이 아니야.",
"Don't let it hurt you. You don't deserve to be treated that way.",
"傷つかないで。きみはそんなふうにあつかわれていい人じゃないよ。"
],
[
"좋은 사이는 말이 끊이지 않는 사이가 아니라, 조용히 있어도 하나도 어색하지 않은 사이래. 너한테도 그런 사람이 있기를.",
"A good bond isn't one where the talk never stops, but one where silence isn't awkward at all. I hope you have someone like that.",
"いい関係は、会話がとぎれない仲じゃなくて、だまっていても少しも気まずくない仲なんだって。きみにもそんな人がいますように。"
],
[
"가끔 아무 이유 없이 안부를 물어봐 주는 사람 하나가 세상을 버티게 해. 이 편지가 너한테 그런 안부였으면 좋겠어.",
"One person who checks on you for no reason can keep you going. I hope this letter is that kind of hello for you.",
"ときどき理由もなく元気かってたずねてくれる人がひとりいるだけで、世界をのりきれる。この手紙がきみにとってそんな便りになるといいな。"
],
[
"오늘 네가 건넨 따뜻한 말 한마디가 누군가의 하루를 살렸을지도 몰라.",
"The one warm word you gave someone today might have saved their whole day.",
"今日きみがかけた温かい一言が、だれかの一日を救ったかもしれないよ。"
],
[
"세상이 너를 깎아내리려 해도, 넌 네 자리를 단단히 지키고 서 있을 거야.",
"Even if the world tries to wear you down, you'll stand firm right where you are.",
"世界がきみをけずろうとしても、きみは自分の場所にしっかり立っていられるよ。"
],
[
"넌 이미 수많은 두려움을 이겨내고 여기까지 온 사람이야. 그걸 잊지 마.",
"You've already overcome so many fears to get this far. Don't forget that.",
"きみはもう、たくさんのこわさを乗りこえてここまで来た人なんだ。それを忘れないで。"
],
[
"넌 네가 생각하는 것보다 훨씬 단단한 사람이야.",
"You're much stronger than you think.",
"きみは自分で思っているより、ずっと強い人だよ。"
],
[
"세상 모든 사람이 등을 돌려도, 너만큼은 끝까지 네 편이 되어줘. 나도 네 편이야.",
"Even if the whole world turns away, be on your own side to the end. I'm on your side too.",
"世界中のみんなが背を向けても、きみだけは最後まできみの味方でいて。わたしもきみの味方だよ。"
],
[
"세상에서 제일 오래 함께할 사람은 결국 너 자신이야. 너랑 제일 친하게 지내.",
"The person you'll spend the longest with is yourself. Be your own best friend.",
"世界でいちばん長く一緒にいるのは、結局きみ自身。自分といちばんの仲よしでいてね。"
],
[
"조금 늦어도, 조금 돌아가도, 넌 결국 너만의 목적지에 도착할 거야.",
"A little late, a little roundabout—you'll still reach your own destination.",
"少しおくれても、少し遠回りしても、きみは結局きみだけの目的地にたどり着くよ。"
],
[
"네가 견뎌낸 모든 순간이 나중에 가장 빛나는 이야기가 될 거야. 비 오는 길 300번, 끝까지 같이 걸어줘서 고마워.",
"Every moment you endured will one day become your brightest story. Thank you for walking all 300 rainy roads with me, all the way to the end.",
"きみがたえてきたすべての瞬間が、いつかいちばん輝く物語になるよ。雨の道を300回、さいごまで一緒に歩いてくれてありがとう。"
]
];
const FROM=[[["봄비 내리는 골목에서,\n너의 친구가", "From a spring-rain alley,\nyour friend", "春雨の路地から、\nきみの友だちより"], ["꽃잎 젖은 우체통 옆에서,\n너의 친구가", "By a mailbox wet with petals,\nyour friend", "花びらにぬれたポストのそばで、\nきみの友だちより"]], [["소나기 그친 오후에,\n너의 친구가", "On an afternoon after the shower,\nyour friend", "夕立がやんだ午後に、\nきみの友だちより"], ["무지개 아래서,\n노란 우비 우체부가", "Under the rainbow,\nthe mail carrier in the yellow raincoat", "虹の下で、\n黄色いレインコートの配達員より"]], [["긴 장마 속 처마 밑에서,\n너의 친구가", "Under the eaves in the long rains,\nyour friend", "長い梅雨の軒下で、\nきみの友だちより"], ["빗소리 들리는 방에서,\n너의 친구가", "From a room full of rain sounds,\nyour friend", "雨音の聞こえる部屋で、\nきみの友だちより"]], [["밤비 오는 창가에서,\n너의 친구가", "By a window in the night rain,\nyour friend", "夜の雨の窓辺で、\nきみの友だちより"], ["잠들기 전에,\n너의 친구가", "Before bed,\nyour friend", "眠る前に、\nきみの友だちより"]], [["안개 낀 아침,\n너의 친구가", "On a foggy morning,\nyour friend", "霧の朝に、\nきみの友だちより"], ["먼 데서 너를 생각하는,\n너의 친구가", "Thinking of you from far away,\nyour friend", "遠くできみを想う、\nきみの友だちより"]], [["바람 센 날에도 네 편인,\n너의 친구가", "On your side even on windy days,\nyour friend", "風の強い日もきみの味方の、\nきみの友だちより"], ["폭풍이 지나간 뒤에,\n너의 친구가", "After the storm has passed,\nyour friend", "嵐が過ぎたあとで、\nきみの友だちより"]]];
/* 받는 사람: 이름이 없으면 기본 이름 */
const TO={ko:['{n}에게','세상수집가'],en:['Dear {n},','Collector'],ja:['{n}へ','世界コレクター']};
window.CTWRainLetters={list:L,from:FROM,to:TO};
})();
