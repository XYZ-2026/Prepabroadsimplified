import type { Question } from '../types';
import { mc, set } from './build';
import { heard, ja, said, star } from './japanese';

/** JLPT N3: 35 vocabulary, 39 grammar and reading, 28 listening. All original. The pictures of the real test are given in words. */
const READ = '下線の言葉の読み方として最もよいものはどれですか。';
const WRITE = '下線の言葉を漢字で書くとき、最もよいものはどれですか。';
const FILL = '（　）に入れるのに最もよいものはどれですか。';
const SAME = '下線の言葉に意味が最も近いものはどれですか。';
const word = (id: string, topic: string, ask: string, text: string, options: string[], explain: string) => mc(id, topic, `${ask}\n\n${text}`, options, explain);
const usage = (id: string, target: string, options: string[], explain: string) => mc(id, 'Correct use', `次の言葉の使い方として最もよいものはどれですか。\n\n${target}`, options, explain);

export const N3_FULL_VOCAB: Question[] = [
  word('jhv1', 'Reading kanji', READ, 'このスープは⟦温かい⟧うちに飲んでください。', ['あたたかい', 'あつかい', 'やわらかい', 'こまかい'], '温かい is あたたかい, warm. 柔らかい is やわらかい and 細かい is こまかい.'),
  word('jhv2', 'Reading kanji', READ, '駅前で友人と⟦偶然⟧会った。', ['ぐうぜん', 'とつぜん', 'ぐぜん', 'しぜん'], '偶然 is ぐうぜん, by chance, with a long う. 突然 is とつぜん and 自然 is しぜん.'),
  word('jhv3', 'Reading kanji', READ, '来月から電気の料金が⟦値上げ⟧されるそうだ。', ['ねあげ', 'ちあげ', 'ねさげ', 'かあげ'], '値上げ is ねあげ, a price rise. 値 is read ね here. ねさげ is 値下げ, a cut.'),
  word('jhv4', 'Reading kanji', READ, '会議の⟦資料⟧を十人分用意した。', ['しりょう', 'しりよう', 'ざいりょう', 'しょりょう'], '資料 is しりょう, documents. 材料 is ざいりょう, materials.'),
  word('jhv5', 'Reading kanji', READ, '池の氷が⟦割れて⟧、とても危ない。', ['われて', 'たおれて', 'おれて', 'こわれて'], '割れる is われる, to crack or split. 折れる is おれる, 壊れる こわれる and 倒れる たおれる.'),
  word('jhv6', 'Reading kanji', READ, 'この地方は米作りに⟦適した⟧土地が多い。', ['てきした', 'かんした', 'たいした', 'せきした'], '適する is てきする, to suit. 関する is かんする and 対する is たいする.'),
  word('jhv7', 'Reading kanji', READ, '新しい店の⟦営業⟧時間を調べた。', ['えいぎょう', 'えいぎょ', 'さぎょう', 'じゅぎょう'], '営業 is えいぎょう, being open for business. 作業 is さぎょう and 授業 is じゅぎょう.'),
  word('jhv8', 'Reading kanji', READ, '古い友人からの手紙を今も⟦大切⟧にしている。', ['たいせつ', 'だいせつ', 'たいぜつ', 'だいじ'], '大切 is たいせつ. だいじ is 大事, which has a similar meaning.'),
  word('jhv9', 'Choosing kanji', WRITE, '荷物を部屋まで⟦はこんで⟧もらった。', ['運んで', '連んで', '送んで', '通んで'], '運ぶ is はこぶ, to carry. 連 is in 連れる, 送 in 送る and 通 in 通う.'),
  word('jhv10', 'Choosing kanji', WRITE, '兄は銀行に⟦つとめて⟧いる。', ['勤めて', '努めて', '務めて', '働めて'], '勤める is to be employed somewhere. 努める is to make an effort, and 務める is to act in a role.'),
  word('jhv11', 'Choosing kanji', WRITE, '台風の⟦えいきょう⟧で電車が止まった。', ['影響', '映響', '影教', '営響'], '影響 is えいきょう, influence or effect.'),
  word('jhv12', 'Choosing kanji', WRITE, 'この川は流れが⟦はやい⟧ので気をつけてください。', ['速い', '早い', '急い', '強い'], 'Speed is 速い. 早い is early in time.'),
  word('jhv13', 'Choosing kanji', WRITE, '姉は毎日、⟦けんこう⟧のために歩いている。', ['健康', '建康', '健庫', '建庫'], '健康 is けんこう, health. 建 is used for buildings.'),
  word('jhv14', 'Choosing kanji', WRITE, '名前を呼ばれるまで、席で⟦まって⟧いてください。', ['待って', '持って', '侍って', '特って'], '待つ is to wait. 持つ is to hold.'),
  word('jhv15', 'Choosing a word', FILL, '急いでいたので、机の上に財布を置いたまま、（　）出かけてしまった。', ['うっかり', 'はっきり', 'すっきり', 'ぴったり'], 'うっかり is “carelessly”. はっきり is clearly, すっきり refreshed and ぴったり exactly.'),
  word('jhv16', 'Choosing a word', FILL, '入学の（　）は今月末までに済ませてください。', ['手続き', '手伝い', '手入れ', '手間'], '手続き is the paperwork or procedure for something. 手入れ is care and 手間 is trouble.'),
  word('jhv17', 'Choosing a word', FILL, '彼の話を聞いて、外国で働くことに（　）を持った。', ['興味', '趣味', '意味', '気味'], '興味を持つ is to become interested. 趣味 is a hobby.'),
  word('jhv18', 'Choosing a word', FILL, 'このパソコンは古くて、動くまでに時間が（　）。', ['かかる', 'すぎる', 'たつ', 'とる'], '時間がかかる is “it takes time”. 時間がたつ is “time passes”.'),
  word('jhv19', 'Choosing a word', FILL, '予約を（　）場合は、前の日までにご連絡ください。', ['キャンセルする', 'スタートする', 'カットする', 'チェンジする'], 'You are asked to call by the day before if you cancel: キャンセルする.'),
  word('jhv20', 'Choosing a word', FILL, '道に迷っていたら、親切な人が駅まで（　）してくれた。', ['案内', '紹介', '説得', '注文'], '案内する is to show someone the way. 紹介 is to introduce, 説得 to persuade.'),
  word('jhv21', 'Choosing a word', FILL, '夏になると、この海岸は大勢の観光客で（　）。', ['にぎわう', 'あふれさせる', 'ひろがる', 'さわがせる'], '〜でにぎわう is to be lively with people.'),
  word('jhv22', 'Choosing a word', FILL, '薬を飲んだら、頭の痛みがだいぶ（　）きた。', ['おさまって', 'しずんで', 'とまどって', 'ちぢんで'], '痛みがおさまる is “the pain settles”.'),
  word('jhv23', 'Choosing a word', FILL, '二つの商品を（　）、安いほうを買った。', ['比べて', '並んで', '数えて', '重ねて'], 'To choose the cheaper one, you compare them: 比べる.'),
  word('jhv24', 'Choosing a word', FILL, '彼は約束の時間を（　）守る人だから、もうすぐ来るだろう。', ['必ず', '突然', '決して', 'たまたま'], '必ず is “without fail”. 決して needs a negative.'),
  word('jhv25', 'Choosing a word', FILL, '社長に直接意見を言うなんて、（　）が必要だ。', ['勇気', '元気', '人気', '天気'], '勇気 is courage.'),
  word('jhv26', 'Same meaning', SAME, '⟦さっき⟧田中さんから電話がありましたよ。', ['少し前に', '昨日', '何度も', '急に'], 'さっき is “a little while ago”.'),
  word('jhv27', 'Same meaning', SAME, 'この仕事は⟦きつい⟧。', ['大変だ', '簡単だ', '楽しい', '退屈だ'], 'きつい, said of work, means hard or demanding.'),
  word('jhv28', 'Same meaning', SAME, '彼女の⟦欠点⟧を教えてください。', ['悪いところ', '好きなところ', '大事なところ', '似ているところ'], '欠点 is a weak point or fault.'),
  word('jhv29', 'Same meaning', SAME, 'みんなで部屋を⟦かたづけた⟧。', ['きれいにした', '明るくした', '広くした', '借りた'], '片づける is to tidy up.'),
  word('jhv30', 'Same meaning', SAME, '旅行の計画を⟦変更した⟧。', ['変えた', 'やめた', '立てた', '話した'], '変更する is the formal word for 変える, to change.'),
  usage('jhv31', '得意', ['妹は子どものころから歌が得意だ。', 'この店は駅に近くて得意だ。', '今日は得意な天気なので、散歩に行こう。', '先生に会えて、とても得意だった。'], '得意 describes something a person is good at: 歌が得意だ. For the shop, 便利 would fit.'),
  usage('jhv32', '預ける', ['ホテルの受付に荷物を預けて、町を見に行った。', '図書館から本を三冊預けて、家で読んだ。', '手紙をポストに預けて、すぐに帰った。', '誕生日に友だちに花を預けて、喜ばれた。'], '預ける is to leave something with someone for a time. Books are 借りる, a letter is 出す and a present is あげる.'),
  usage('jhv33', 'そろそろ', ['もう九時ですね。そろそろ失礼します。', '彼はそろそろ来なかったので、先に帰った。', '去年、そろそろ日本に来ました。', 'このケーキは、そろそろおいしいですね。'], 'そろそろ means “it is about time to”. It is used for something that is about to happen.'),
  usage('jhv34', '減る', ['子どもの数が減って、町の小学校が一つになった。', '夜になって、気温が減ってきた。', 'この道は、進むとだんだん減っていく。', 'エレベーターで一階まで減った。'], '減る is used for numbers and amounts. Temperature takes 下がる, a road takes 細くなる, and going down takes 下りる.'),
  usage('jhv35', '発見', ['古い寺の屋根裏から、珍しい絵が発見された。', '新しい規則が来月から発見される。', '会議で自分の意見をはっきり発見した。', '空港でなくしたパスポートを、もう一度発見してもらった。'], '発見 is the discovery of something unknown. Opinions are 発表 or 言う, and a lost passport that is issued again is 再発行.'),
];

const LETTERS = [
  '先日、祖母の家を片づけていたら、古い箱の中から手紙がたくさん出てきた。祖父が若いころ、祖母に送ったものだった。祖父は無口な人で、私は祖父が祖母に「ありがとう」と言うのを一度も聞いたことがない。（１）、手紙の中の祖父は、まるで別の人のようだった。',
  '「今日は海がきれいでした。あなたにも（２）と思いました。」そんな短い言葉が、どの手紙にも書かれていた。祖母に見せると、少し笑って、「返事を書くのが大変だったのよ」と言った。',
  '今は、伝えたいことがあれば、すぐに電話やメールで伝えられる。便利になったが、一つの言葉を選ぶのに時間をかけることは少なくなった（３）。',
  'その夜、私は遠くに住んでいる友人に手紙を書くことにした。ところが、いざ書こうとすると、何を書けばいいのかなかなか決まらない。一時間も机の前に座って、（４）三行書けただけだった。それでも、出す前に何度も読み返した。友人がこれを読む（５）、どんな顔をするだろうか。そう考えるのは、とても楽しい時間だった。',
];
const SHOE = [
  '私の家の近くに、小さな靴の修理屋がある。店の主人は七十歳くらいの男の人で、いつも一人で働いている。先月、五年はいた靴のかかとがすり減ったので、持っていった。新しい靴を買うつもりだったが、その前に一度聞いてみようと思ったのだ。',
  '主人は靴を手に取って、しばらく見ていた。そして、「右のかかとの外側だけが減っていますね。いつも右の肩にかばんをかけていませんか」と言った。その通りだったので、びっくりした。靴を見れば、その人の歩き方や生活がわかるのだそうだ。',
  '修理には三千円かかった。安い靴なら新しいのが買える値段だ。しかし、戻ってきた靴をはいてみると、前よりずっと歩きやすい。私の歩き方に合わせて、少し高さを変えてくれたのだという。それ以来、私はかばんを左の肩にもかけるようにしている。',
];
const MEETING = [
  '会議が長いと感じている人は多い。ある会社では、会議の時間を短くするために、いすをなくしてみた。立ったまま話せば、疲れるので早く終わるだろうと考えたのである。',
  '確かに、会議の時間は平均で三割ほど短くなった。ところが、半年後に社員に聞いてみると、意外な答えが多かった。「時間が短くなったこと」よりも、「意見を言いやすくなったこと」がよかったというのだ。座っていると、社長や部長の席が決まっていて、若い社員は遠くに座ることになる。立っていると、決まった場所がないので、だれとでも近くで話せる。',
  '一方で、足の悪い人には負担になるという声もあった。そこで今は、高いいすをいくつか用意し、使いたい人が自由に使えるようにしている。会議の形を変えることは、時間だけでなく、人と人との関係も変えるのかもしれない。',
];
const LOST = [
  '私は方向音痴である。初めての場所では必ず道に迷うし、何度も行ったことのある場所でも、違う出口から出ると、もうどこにいるのかわからなくなる。だから、スマートフォンの地図が使えるようになったとき、これでやっと人並みになれると思った。画面の矢印の通りに歩けば、だれでも目的地に着けるのだから。',
  'ところが去年の秋、旅行先の小さな町で、スマートフォンの電池が切れてしまった。宿の名前は覚えていたが、場所はわからない。しかたなく、店の前を掃除していた女の人に声をかけた。その人は道を説明しようとして途中でやめ、「①一緒に行きましょう」と言った。説明するより早いからというのだ。',
  '歩きながら、いろいろな話を聞いた。この坂の上から見る夕日がきれいなこと。角のパン屋は午後三時に焼きたてが出ること。宿の主人は話が長いので、急ぐときは気をつけたほうがいいこと。宿に着くまでの十五分で、私はその町を少し知っている人になっていた。次の日の三時に、もちろんパン屋へ行った。',
  '考えてみると、地図を見て歩いているとき、私は町を見ていない。見ているのは画面の中の自分の位置だけだ。早く正しく着くことができるが、着いたあとで、途中に何があったかと聞かれても答えられない。②それは、本の最後のページだけを読むのに似ている。',
  'もちろん、私は今でも地図を使う。約束に遅れるわけにはいかないからだ。ただ、時間があるときは、画面を閉じて、だれかに道を聞くことにしている。迷うことは、長い間、私の欠点だった。今は、町と知り合うための方法の一つだと思っている。',
];
const INFO = {
  passage: ['みどり市民センター　秋の一日教室', '・申し込みは、九月二十日までに電話か受付でお願いします。インターネットでは申し込めません。\n・市内に住んでいる人、または市内の会社や学校に通っている人が参加できます。\n・料金は当日、受付で払ってください。中学生以下は半額です。\n・小学生は、必ず大人と一緒に参加してください。大人の料金も必要です。\n・申し込んだあとで参加できなくなった場合は、二日前までに電話で知らせてください。'],
  table: { caption: '教室の案内', head: ['教室', '日時', '料金（材料費を含む）', '対象'], rows: [['パン作り', '10月5日（土）10:00～13:00', '1,200円', '小学生以上'], ['写真のとり方', '10月5日（土）14:00～16:00', '800円', '高校生以上'], ['木のおもちゃ作り', '10月6日（日）10:00～12:00', '1,000円', '小学生以上'], ['やさしい中国語', '10月6日（日）13:00～15:00', '500円', '中学生以上']] },
};

export const N3_FULL_GRAMMAR: Question[] = [
  word('jhg1', 'Grammar', FILL, '日本に来たばかりのころは、敬語の使い方（　）よく困った。', ['で', 'を', 'が', 'へ'], '〜で困る gives the thing that causes trouble.'),
  word('jhg2', 'Grammar', FILL, '忘れない（　）、大事なことはメモしておきます。', ['うちに', 'までに', '間は', 'とたんに'], '忘れないうちに is “before I forget”.'),
  word('jhg3', 'Grammar', FILL, '年をとる（　）、朝早く目が覚めるようになった。', ['につれて', 'にとって', 'において', 'に対して'], '〜につれて: as one thing changes, another changes with it.'),
  word('jhg4', 'Grammar', FILL, 'この料理は、見た目は辛そうだが、食べてみると（　）辛くない。', ['それほど', 'かならず', 'きっと', 'ようやく'], 'それほど 〜ない is “not so very”.'),
  word('jhg5', 'Grammar', FILL, '弟は一日中ゲームを（　）、全然勉強しない。', ['してばかりいて', 'したばかりで', 'したところで', 'しようとして'], '〜てばかりいる is to do nothing but something. 〜たばかり is “have just done”.'),
  word('jhg6', 'Grammar', FILL, '最後まであきらめなかった（　）、試合に勝つことができた。', ['おかげで', 'せいで', 'くせに', 'わりに'], 'おかげで gives the cause of a good result. せいで is for a bad one.'),
  word('jhg7', 'Grammar', FILL, 'Ａ「この仕事、一人では大変そうですね。」\nＢ「ええ。だれかに（　）と助かるんですが。」', ['手伝ってもらえる', '手伝ってあげられる', '手伝わされる', '手伝ってやれる'], 'B would be glad to receive help: だれかに手伝ってもらえる.'),
  word('jhg8', 'Grammar', FILL, '電車の中で隣の人に足を（　）、とても痛かった。', ['踏まれて', '踏ませて', '踏んで', '踏ませられて'], 'Something unpleasant was done to me, so the passive is right: 足を踏まれる.'),
  word('jhg9', 'Grammar', FILL, '彼がそんなひどいことを言う（　）。何かの間違いだろう。', ['はずがない', 'ことはない', 'べきではない', 'ところではない'], '〜はずがない: it cannot be true that. ことはない is “there is no need to”.'),
  word('jhg10', 'Grammar', FILL, '駅に着いて電車に（　）としたとき、ドアが閉まってしまった。', ['乗ろう', '乗る', '乗って', '乗りたい'], '〜ようとしたとき is “just as I was about to”.'),
  word('jhg11', 'Grammar', FILL, '（受付で）\nＡ「山本先生に（　）のですが。」\nＢ「失礼ですが、お約束はございますか。」', ['お目にかかりたい', 'お会いになりたい', 'お見えになりたい', 'ごらんになりたい'], 'The speaker’s own action takes humble language: お目にかかる. The other choices are respectful.'),
  word('jhg12', 'Grammar', FILL, '台風（　）、花火大会は来週に延期された。', ['のため', 'のように', 'のとおり', 'の代わりに'], '〜のため gives the reason in formal style.'),
  word('jhg13', 'Grammar', FILL, 'たとえ反対（　）、私は留学するつもりだ。', ['されても', 'されると', 'されたら', 'されるなら'], 'たとえ 〜ても is “even if”.'),
  star('jhg14', 'この町は、', ['夏は涼しくて', '冬は', '雪が', '少ない'], 'ので、とても住みやすい。', '(It is cool in summer and there is little snow in winter, so this town is easy to live in.)'),
  star('jhg15', 'これは、', ['日本に', '来てから', '一番', '感動した'], '映画です。', '(This is the film that has moved me most since I came to Japan.)'),
  star('jhg16', '彼女は、', ['医者', 'に', 'なる', 'ために'], '毎日遅くまで勉強している。', '(She studies until late every day in order to become a doctor.)'),
  star('jhg17', '電話で', ['聞いた', 'とおりに', '歩いたのに', '店が'], '見つからなかった。', '(I walked just as I had been told on the phone, but I could not find the shop.)'),
  star('jhg18', '子どもの', ['意見', 'だから', 'といって', '聞かないのは'], 'よくない。', '(It is not good to ignore an opinion just because it is a child’s.)'),
  set('jhg19', 'Gaps in a text', '文章全体の内容を考えて、（１）から（５）に入る最もよいものを選んでください。', [
    ['（１）', ['ところが', 'だから', 'たとえば', 'それに']],
    ['（２）', ['見せたい', '見たい', '見られたい', '見てあげたい']],
    ['（３）', ['ような気がする', 'ことにしている', 'つもりだ', 'わけがない']],
    ['（４）', ['やっと', 'ずっと', 'きっと', 'もっと']],
    ['（５）', ['とき', 'まで', 'あいだに', 'たびに']],
  ], '（１） He was a man of few words, but in the letters he was like another person: ところが, however.\n（２） あなたにも見せたい: I wanted to show it to you too.\n（３） The writer gives a feeling and not a fact: ような気がする.\n（４） After a whole hour, only three lines: やっと, with much effort.\n（５） 読むとき: when my friend reads this one letter. たびに is “every time”.', { passage: LETTERS }),
  mc('jhr1', 'Short text', '筆者が一番言いたいことは何ですか。', ['失敗を人に話すことは、自分のためにもなる。', '失敗をしないように、よく準備するべきだ。', '他人の失敗を笑ってはいけない。', '失敗したことは、早く忘れたほうがいい。'], 'By telling others about the mistake, the writer sees its cause: 自分でも原因が見えてくる.',
    { passage: ['失敗をすると、だれにも知られたくないと思うものだ。私もそうだった。しかし、あるとき思い切って同僚に自分の失敗を話してみた。すると、相手にわかるように順番に説明しているうちに、どこで間違えたのか、自分でも原因が見えてきた。同僚は「私も気をつけます」と言ってくれたが、一番助かったのは私だったと思う。'] }),
  mc('jhr2', 'Short text', 'このメールを読んだ人は、まず何をしなければなりませんか。', ['参加できるかどうかを木村さんに知らせる。', '駅前の「さくら」に電話をして席を予約する。', '会費の四千円を木村さんに渡す。', '食べられないものを店に伝える。'], 'Reply by Wednesday (水曜日までに) with whether you can come. The money is collected on the day, and Kimura books the place.',
    { passage: ['件名：林さんの送別会について', '営業部のみなさん', '今月で会社をやめる林さんの送別会を、二十五日（金）の七時から、駅前の「さくら」で行います。会費は四千円で、当日集めます。店の予約をしますので、参加できるかどうかを水曜日までに私にメールでお知らせください。食べられないものがある方は、そのときに一緒に書いてください。', '木村'] }),
  mc('jhr3', 'Short text', '「それ」とは何ですか。', ['傘を使った人が、返しに来ること', '駅が新しい傘を買うこと', '雨の日に電車が遅れること', '駅員が傘を貸すのをやめること'], 'The lent umbrellas came back only when a message from children was put on them. “それ” refers to people bringing them back.',
    { passage: ['ある駅では、急な雨で困っている人のために、無料で傘を貸している。だが、始めたころは、百本あった傘が一か月で十本になってしまった。そこで、近くの小学生に頼んで、傘に「また使う人が待っています」と書いた札をつけてもらった。すると、借りた人の多くが返しに来るようになった。それがうれしくて、駅員たちは今も傘を貸し続けている。'] }),
  mc('jhr4', 'Short text', 'この文章によると、朝、日の光を浴びるとよいのはなぜですか。', ['夜、眠くなる時間が整うから', '朝ご飯がおいしくなるから', '体の温度が下がるから', '短い時間しか眠らなくてもよくなるから'], 'The body’s clock is set by the morning light, and about fifteen hours later you become sleepy.',
    { passage: ['夜なかなか眠れない人は、寝る前の過ごし方ばかり気にしがちだ。しかし、大切なのはむしろ朝である。人の体の中には時計のようなものがあり、朝、日の光を浴びると、その時計が正しい時間に合わせられる。すると、それから十五時間ほどたったころに自然に眠くなる。休みの日に昼まで寝ていると、この時計がずれてしまうのだ。'] }),
  set('jhr5', 'Medium text', '文章を読んで、質問に答えてください。', [
    ['筆者はどうして靴を修理屋に持っていきましたか。', ['新しい靴を買う前に、直せるか聞いてみたかったから', '新しい靴がほしかったが、買うお金が足りなかったから', '店の主人が知り合いだったから', '靴が歩きにくくて、足が痛くなったから']],
    ['筆者がびっくりしたのは、主人が何をしたからですか。', ['靴を見ただけで、筆者のかばんの持ち方を当てたこと', '七十歳なのに、一人で店をやっていること', '頼まれてもいないのに、靴の高さを変えておいたこと', '修理の値段が思ったより高かったこと']],
    ['修理のあと、筆者はどう変わりましたか。', ['かばんを片方の肩だけにかけないようにしている。', '修理はやめて、安い靴を何足も買うようになった。', 'かばんを持たずに歩くようになった。', '毎月、靴を修理に出すようになった。']],
  ], '“その前に一度聞いてみようと思ったのだ”: the writer meant to buy new shoes but first wanted to ask.\nThe owner saw from the heel that the bag is always on the right shoulder: その通りだったので、びっくりした.\nThe writer now uses the left shoulder too: 左の肩にもかけるようにしている.', { passage: SHOE }),
  set('jhr6', 'Medium text', '文章を読んで、質問に答えてください。', [
    ['会社がいすをなくしたのは、何のためでしたか。', ['会議を早く終わらせるため', '社員を健康にするため', '広い部屋を使うため', '若い社員の意見を聞くため']],
    ['「意外な答え」とは、どんな答えですか。', ['時間より、話しやすくなったことがよかったという答え', '会議の時間は短くならなかったという答え', '社長や部長が遠くなってしまったという答え', '時間が短くなったことが一番うれしかったという答え']],
    ['今、この会社の会議はどうなっていますか。', ['必要な人は高いいすを使うことができる。', '全員が高いいすに座ることになっている。', '足の悪い人は会議に出なくてもよい。', '決まった席に座って話すようになった。']],
  ], '会議の時間を短くするために: shorter meetings were the aim.\n「意見を言いやすくなったこと」 was named more often than the time saved.\nHigh chairs are there for anyone who wants one: 使いたい人が自由に使える.', { passage: MEETING }),
  set('jhr7', 'Long text', '文章を読んで、質問に答えてください。', [
    ['女の人が①「一緒に行きましょう」と言ったのはなぜですか。', ['道を言葉で教えるより、早いと思ったから', '自分も宿に用事があったから', '町のことをいろいろ話したかったから', '店の掃除が終わったところだったから']],
    ['筆者は宿に着くまでの間に、どんな経験をしましたか。', ['町のいろいろなことを教えてもらった。', '坂の上から夕日を見た。', 'パン屋で焼きたてのパンを買った。', '宿の主人の長い話を聞いた。']],
    ['②「それ」とは何のことですか。', ['途中の様子を見ないで、目的地に着くこと', '道に迷って、時間がかかること', '知らない人に声をかけて、宿までの道を聞くこと', '約束の時間に遅れてしまうこと']],
    ['筆者は今、道に迷うことをどう考えていますか。', ['その町を知るきっかけになるものだ。', '地図があれば直せる欠点だ。', '人に迷惑をかけるので、よくないことだ。', '旅行のときだけ許されることだ。']],
  ], '“説明するより早いからというのだ.”\nThe woman told the writer about the sunset, the bakery and the owner of the inn. The bakery visit was the next day.\nWalking by the map gets you there, but you have not seen what lay between, like reading only the last page of a book.\n“町と知り合うための方法の一つだと思っている.”', { passage: LOST }),
  set('jhr8', 'Finding information', '案内を見て、質問に答えてください。', [
    ['市内の高校に通うリンさんは、土曜日の午前はアルバイトがあります。料金が千円より安い教室に参加したいです。リンさんが参加できる教室はいくつありますか。', ['二つ', '一つ', '三つ', '四つ']],
    ['大人の森さんは、小学生の娘と二人で、木のおもちゃ作りに参加します。料金はどうなりますか。', ['当日、受付で千五百円払う。', '当日、受付で二千円払う。', '申し込むときに、千五百円払う。', '申し込むときに、千円払う。']],
  ], 'Photography (Saturday afternoon, 800 yen) and Chinese (Sunday, 500 yen) fit. Bread is on Saturday morning, and the toy class costs exactly 1,000 yen.\nThe adult pays 1,000 yen and the child half, 500 yen, at the desk on the day: 1,500 yen.', INFO),
];

const hear = (id: string, topic: string, stem: string, options: string[], explain: string, ...turns: string[]) => mc(id, topic, stem, options, explain, ja(false, said(...turns)));
const REPLY = '文を聞いて、それに対する返事を1から3の中から選んでください。';
const outline = (id: string, question: string, text: string[], replies: string[], explain: string) =>
  heard(id, 'Main idea', '話のあとで質問と答えを聞いて、最もよいものを1から4の中から選んでください。', false, [...said(...text), { who: '質問', text: question }], replies, explain, true);

export const N3_FULL_LISTENING: Question[] = [
  hear('jhl1', 'What to do', '男の人はこのあとまず何をしますか。', ['いすを運ぶ', '飲み物を買いに行く', '名札を作る', '受付に座る'], 'The drinks will be delivered and the name tags are done. The chairs have to be moved before anyone comes: 先にいすを運んで.',
    '女の人: 今日の説明会の準備、手伝ってくれてありがとう。', '男の人: いえ、授業もありませんから。何人ぐらい来る予定ですか。', '女の人: 申し込みは五十人だけど、当日来る人もいるから、六十人ぐらいかな。席が足りなくなると困るのよ。', '男の人: そうですか。飲み物も足りないかもしれませんね。まず飲み物を買ってきましょうか。', '女の人: それは店の人が届けてくれるから大丈夫。それより、隣の部屋からいすを二十個運んでほしいんだけど。', '男の人: はい。名札はどうしますか。', '女の人: 名札は昨日作っておいた。いすが終わったら、受付に座ってくれる？', '男の人: わかりました。じゃあ、先にいすですね。'),
  hear('jhl2', 'What to do', '女の学生は、レポートをどう直しますか。', ['例を増やす', '全体を短くする', '題を変える', '結論を書き直す'], 'The length and the conclusion are fine. The teacher wants more examples: 例をもう二つぐらい入れて.',
    '女の学生: 先生、レポートを見ていただけましたか。', '先生: ええ、読みましたよ。結論ははっきりしていて、いいと思います。ごみの問題を、自分の町の例から考えたのもおもしろいですね。', '女の学生: 少し長すぎたでしょうか。', '先生: 長さはちょうどいいです。ただ、例が一つしかないので、読んだ人が納得しにくいですね。例をもう二つぐらい入れてください。ほかの町や、外国の例でもかまいませんよ。図書館に新しい資料がありますから、使ってみてください。', '女の学生: はい。題はこのままでもいいですか。', '先生: 題はそのままでいいですよ。内容がよくわかりますから。直したものは、来週の授業のときに出してください。', '女の学生: わかりました。ありがとうございます。'),
  hear('jhl3', 'What to do', '男の人は、このあとどこへ行きますか。', ['薬局', '病院', '会社', 'スーパー'], 'The hospital is closed today, so he will buy medicine at the pharmacy (薬局). He has already told the office.',
    '女の人: 顔が赤いよ。熱があるんじゃない？', '男の人: うん、朝から少し。会社にはもう休むって電話した。昨日、傘を持っていかなくて、雨にぬれたのがよくなかったのかな。', '女の人: 病院に行ったら？', '男の人: 行こうと思ったんだけど、今日は木曜日で休みなんだ。', '女の人: じゃあ、薬だけでも買ってきたら？駅前の薬局なら開いてるよ。薬局の人に相談すれば、合う薬を選んでくれるし。', '男の人: そうだね。歩けるうちに行ってくるよ。', '女の人: スーパーには私が行くから、帰ったら寝ていてね。何か食べたいものある？', '男の人: あまり食べたくないけど、果物なら食べられそうだ。', '女の人: わかった、買っておくね。'),
  hear('jhl4', 'What to do', '女の人は、いくら払いますか。', ['三千円', '三千五百円', '四千円', '二千五百円'], 'Two adults at 1,500 yen come to 3,000 yen. The child is under six, so there is no charge (無料), and the 500-yen guide is not taken.',
    '女の人: すみません。大人二人と子ども一人お願いします。', '受付の人: いらっしゃいませ。今日は特別展もございますが、普通の入場券でそのままご覧になれます。', '女の人: そうですか。それはよかったです。', '受付の人: 大人は千五百円、子どもは千円です。お子さんはおいくつですか。', '女の人: 五歳です。', '受付の人: それなら無料です。六歳から料金がかかりますので。音声ガイドは一台五百円ですが、お使いになりますか。', '女の人: いえ、結構です。', '受付の人: かしこまりました。では、こちらが入場券です。中は写真をとってもかまいませんが、フラッシュはお使いにならないでください。'),
  hear('jhl5', 'What to do', '二人は、何を持って先輩の家へ行きますか。', ['果物', '花', 'ワイン', 'ケーキ'], 'He does not drink wine, has a cat that eats flowers, and his wife is baking a cake. So they take fruit (果物).',
    '男の人: 先輩の家に行くとき、何を持っていこうか。引っ越しのお祝いだから、何か喜んでもらえるものがいいよね。ワインはどう？', '女の人: 先輩、お酒は飲まないよ。前は飲んでいたけど、体のためにやめたんだって。花は？', '男の人: 猫がいるから、食べちゃうかもしれない。', '女の人: そうか。じゃあ、ケーキ？', '男の人: 奥さんがケーキを焼いてくれるって言ってたよ。', '女の人: それなら、みんなで食べられる果物にしよう。先輩の子どもたちも好きだって聞いたし。駅の中の店で、きれいな箱に入れてもらえるよ。', '男の人: いいね。そうしよう。じゃあ、少し早めに駅で会おうか。'),
  hear('jhl6', 'What to do', '学生は、いつまでに本を返さなければなりませんか。', ['来週の月曜日', '今週の金曜日', '来週の水曜日', '再来週の月曜日'], 'Normally the loan is two weeks, but another person has reserved the book, so it is one week: next Monday (来週の月曜日).',
    '学生: この本を借りたいんですが。卒業論文に使うので、できるだけ長くお借りしたいんです。', '図書館の人: はい。普通は二週間ですが、この本は次に予約が入っていますので、一週間でお願いします。', '学生: 今日が月曜日ですから、来週の月曜日までですね。', '図書館の人: はい。水曜日は休館日ですので、ご注意ください。開いていない時間は、入り口の横の箱に入れていただいてもかまいません。', '学生: わかりました。もう一度借りることはできますか。', '図書館の人: 次の方が返したあとなら、またお貸しできます。', '学生: そうですか。でも、金曜日までには読み終わると思います。'),

  hear('jhl7', 'Key points', '女の人は、どうして自転車で会社に通っていますか。', ['考える時間がほしいから', '体のためにいいから', 'お金がかからないから', '電車より早く着くから'], 'Health and money are only extras. The greatest reason is time to think: 一番は、一人で考える時間ができること.',
    '男の人: 毎日自転車で会社に来ているんですか。四十分もかかるそうですね。健康にいいですね。', '女の人: ええ、それもありますけど。', '男の人: 電車代もかからないし。', '女の人: 電車代は会社が払ってくれるので、同じなんです。時間も実は電車のほうが早くて。', '男の人: じゃあ、どうして？', '女の人: 一番は、一人で考える時間ができることですね。いい考えが浮かぶのは、いつも自転車に乗っているときなんです。会社では電話がよく鳴るし、家では子どもがいますからね。', '男の人: なるほど。私も一度やってみようかな。'),
  hear('jhl8', 'Key points', '男の人が旅行で一番よかったと言っていることは何ですか。', ['地元の人と話したこと', '有名なお寺を見たこと', '食事がおいしかったこと', '天気がよかったこと'], 'The temple was crowded and it rained. The food was good, but talking with local people in a small shop was best.',
    '女の人: 京都旅行、どうだった？前からずっと行きたいって言っていたよね。お寺はきれいだったでしょう。', '男の人: きれいだったけど、人が多くてね。写真をとるのにも並ばなくちゃいけなくて、ゆっくり見られなかったんだ。それに二日目は雨だったんだ。', '女の人: それは残念。食べ物は？', '男の人: おいしかったよ。でも何よりよかったのは、雨宿りで入った小さな店で、お店の人や近所の人とゆっくり話せたこと。それが一番の思い出だな。昔の町の様子も教えてもらったよ。', '女の人: いいね。そういうことは、本には書いてないものね。'),
  hear('jhl9', 'Key points', '女の人は、アルバイトの何が大変だと言っていますか。', ['お客さんの名前を覚えること', '長い時間立っていること', '朝が早いこと', '重い物を運ぶこと'], 'She is used to standing and to early mornings. Remembering the names of regular customers is hard: お客さんの名前を覚えるのが.',
    '男の人: パン屋のアルバイト、朝早いんでしょう？大変だね。', '女の人: 五時に起きるけど、もう慣れたよ。帰りも早いから、午後は自由に使えるし。残ったパンももらえるの。', '男の人: ずっと立っているのも疲れるよね。', '女の人: それは平気。重い物は店長が運んでくれるし。ただ、よく来るお客さんの名前を覚えるのが大変で。店長は全員覚えていて、名前で呼ぶの。私はまだ十人くらい。', '男の人: 名前を呼ばれたら、お客さんもうれしいだろうね。', '女の人: そうなの。だから、毎晩ノートに書いて練習しているんだ。'),
  hear('jhl10', 'Key points', '会議の時間は、どうして変わりましたか。', ['社長の飛行機が遅れるから', '部屋が使えなくなったから', '資料がまだできていないから', '出席者が増えたから'], 'The president’s flight is delayed by snow: 雪で飛行機が遅れていて. The room is the same and the documents are ready.',
    '女の人: 会議、二時から四時に変わったそうですね。さっきメールを見てびっくりしました。部屋の都合ですか。', '男の人: いえ、部屋は同じです。', '女の人: 資料はもうできていますよ。', '男の人: ええ、さっき見ました。実は、北海道に行っている社長が、雪で飛行機が遅れていて、二時には間に合わないそうなんです。空港から電話がありました。', '女の人: そうだったんですか。じゃあ、ほかの部の人にも早く知らせたほうがいいですね。', '男の人: ええ、今、みなさんに電話をしているところです。四時なら、全員出席できるそうです。'),
  hear('jhl11', 'Key points', '男の学生は、どうしてサッカー部をやめましたか。', ['留学の準備をするため', 'けがをしたため', '練習がきびしいため', '友だちがやめたため'], 'The injury has healed and he likes the hard training. He is going abroad next spring and has to study for it.',
    '女の学生: サッカー部、やめたんだって？みんなびっくりしていたよ。去年のけがのせい？', '男の学生: けがはもう治ったよ。先月の試合にも出たし、全然痛くないんだ。', '女の学生: じゃあ、練習がきびしすぎるから？', '男の学生: いや、きびしいのは好きなんだ。実は来年の春から留学することになって、語学の勉強に時間がいるんだよ。', '女の学生: そうなんだ。みんな寂しがるね。', '男の学生: うん、ぼくも寂しいよ。でも、出発の前に、最後の試合は応援に行くつもりなんだ。', '女の学生: じゃあ、みんなで一緒に行こうよ。'),
  hear('jhl12', 'Key points', '女の人は、新しい部屋のどこが気に入らないと言っていますか。', ['収納が少ないこと', '駅から遠いこと', '日当たりが悪いこと', '家賃が高いこと'], 'She likes the walk from the station, the sun and the rent. Only the storage space is a problem: 物を入れるところが少なくて.',
    '男の人: 新しい部屋、どう？先週引っ越したんだよね。駅から遠いって聞いたけど。', '女の人: 十五分歩くけど、途中に川があって気持ちいいの。日当たりもいいし、家賃も前より安くなったし。', '男の人: いいことばかりだね。', '女の人: それがね、物を入れるところが少なくて、まだ箱が五つもそのままなの。それだけが困ってる。', '男の人: 棚を買ったらどう？壁につけるのなら、場所もとらないよ。', '女の人: そうだね。週末に見に行ってみようかな。'),

  outline('jhl13', '男の人は何について話していますか。', ['男の人: 最近、台所で野菜を育てる人が増えています。といっても、庭も土もいりません。料理で使ったねぎの根を、水を入れたコップに立てておくだけです。一週間もすると、また食べられるくらいに伸びます。水は毎日替えてください。替えないと、においが出たり、根が弱くなったりします。日の当たる窓のそばに置くと、もっとよく育ちます。ただし、三回目からは細くなって味も落ちますから、二回までにしたほうがいいでしょう。スーパーで買った野菜を二度楽しめるというわけです。'],
    ['残ったねぎの育て方', 'おいしいねぎの選び方', '庭の作り方', '野菜の値段が上がった理由'], 'He explains how to grow the root of a used leek in a glass of water. No garden is needed, and price is not mentioned.'),
  outline('jhl14', '女の人が言いたいことは何ですか。', ['女の人: 新入社員のみなさん、おめでとうございます。みなさんはこれから、わからないことにたくさん出会うと思います。私も入社したころ、忙しそうな先輩に質問するのが悪いと思って、簡単なことも聞けずに、一人で何時間も悩みました。その結果、間違ったまま仕事を進めて、もっと大きな迷惑をかけてしまったんです。聞くのは恥ずかしいことではありません。先輩たちも、みんな同じように聞きながら覚えてきました。五分考えてわからなければ、すぐに聞いてください。'],
    ['わからないことは早く質問したほうがいい', '先輩が忙しいときは質問しないほうがいい', '時間をかけて一人で考えるべきだ', '間違えても気にしなくていい'], 'Her story of worrying alone leads to the advice: 五分考えてわからなければ、すぐに聞いてください.'),
  outline('jhl15', '男の人は、この映画についてどう言っていますか。', ['女の人: 昨日、あの話題の映画を見たんでしょう？どうだった？', '男の人: うーん、俳優はみんな上手だったし、音楽もよかったよ。景色もきれいだった。北海道でとったそうだよ。ただ、話がね。最初の十分で、もう終わりがわかっちゃったんだ。', '女の人: そうなの？じゃあ、見なくてもいいかな。', '男の人: 話を楽しみたい人には、あまりすすめられないな。でも、あの俳優が好きなら、見る価値はあると思うよ。'],
    ['話の内容が簡単に予想できてしまう', '俳優の演技があまりよくない', '話が難しくて理解できない', '音楽も話もすばらしい'], 'The actors, music and scenery were good, but he knew the ending after ten minutes.'),

  heard('jhl16', 'What to say', '友だちが重そうな荷物を持っています。何と言いますか。', false, [], ['少し持とうか。', '少し持ってくれる？', '少し持たせようか。'], '持とうか offers to carry something. 持ってくれる？ asks the friend to carry it.'),
  heard('jhl17', 'What to say', '会社で、上司より先に帰ります。何と言いますか。', false, [], ['お先に失礼します。', 'お待たせしました。', 'お世話になりました。'], 'お先に失礼します is said when you leave before others.'),
  heard('jhl18', 'What to say', '美術館で写真をとりたいです。係の人に何と言いますか。', false, [], ['写真をとってもよろしいですか。', '写真をとっていただけますか。', '写真をおとりしましょうか。'], 'とってもよろしいですか asks permission. とっていただけますか asks the other person to take the picture, and おとりしましょうか offers to take one.'),
  heard('jhl19', 'What to say', '先生に、作文を見てもらいたいです。何と言いますか。', false, [], ['作文を見ていただけませんか。', '作文をごらんになりましたか。', '作文を拝見してもいいですか。'], '見ていただけませんか is a polite request. 拝見する is humble and would mean that you look at the teacher’s work.'),

  heard('jhl20', 'Quick reply', REPLY, false, said('女の人: あれ、田中さん、まだ帰らないんですか。'), ['ええ、この仕事だけ終わらせてしまおうと思って。', 'ええ、もう帰ってきました。', 'いえ、田中さんはまだですよ。'], 'She is surprised that Tanaka is still at work. The reply explains why.'),
  heard('jhl21', 'Quick reply', REPLY, false, said('男の人: 昨日の試合、惜しかったね。'), ['うん、あと一点だったのに。', 'うん、昨日しか行けないからね。', 'うん、たくさん残っていたよ。'], '惜しかった is “so close”. They lost by one point.'),
  heard('jhl22', 'Quick reply', REPLY, false, said('女の人: すみませんが、少し詰めていただけますか。'), ['あ、どうぞ。', 'はい、これで全部です。', 'いいえ、長くないです。'], '詰める is to move up on a seat. The reply makes room.'),
  heard('jhl23', 'Quick reply', REPLY, false, said('男の人: 山田さん、今日はお休みするそうだよ。'), ['そう。かぜがひどくなったのかな。', 'そう。じゃあ、ゆっくり休んでね。', 'そう。昨日は楽しかったよ。'], '〜そうだ reports what he has heard about someone else. ゆっくり休んでね is said to the person who is ill.'),
  heard('jhl24', 'Quick reply', REPLY, false, said('女の人: このコピー機、また動かなくなっちゃった。'), ['修理の人を呼んだほうがいいね。', 'じゃあ、もっと早く動こう。', 'コピーは十枚でいいよ。'], 'The machine has broken down again, so the reply suggests calling for repair.'),
  heard('jhl25', 'Quick reply', REPLY, false, said('男の人: 部長、明日の会議の時間、ご存じですか。'), ['ああ、三時からだよ。', 'ああ、よく知っている人だ。', 'ああ、会議室は二階だ。'], 'ご存じですか is a respectful “do you know”. The question is about the time.'),
  heard('jhl26', 'Quick reply', REPLY, false, said('女の人: もう少し早く言ってくれればよかったのに。'), ['ごめん、言うのを忘れていたんだ。', 'うん、早く言ってよかったね。', 'じゃあ、もう少しゆっくり言うね。'], '〜ばよかったのに is a complaint: you should have told me sooner. The reply apologises.'),
  heard('jhl27', 'Quick reply', REPLY, false, said('男の人: ねえ、週末、山に行かない？'), ['いいね。天気がよければ行きたいな。', 'うん、行かなかったよ。', 'え、もう帰ってきたの？'], '行かない？ is an invitation. It is not a question about the past.'),
  heard('jhl28', 'Quick reply', REPLY, false, said('女の人: 駅まで車でお送りしましょうか。'), ['よろしいんですか。助かります。', 'はい、もう送りました。', 'ええ、駅まで来てください。'], 'お送りしましょうか is a humble offer of a lift. The reply accepts it with thanks.'),
];
