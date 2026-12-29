import type { Question } from '../types';
import { mc, set } from './build';
import { heard, ja, said, star } from './japanese';

/** JLPT N5: 21 vocabulary, 22 grammar and reading, 24 listening. All original. The pictures of the real test are given in words. */
const READ = 'ひらがなで どう かきますか。';
const WRITE = 'どう かきますか。';
const FILL = '（　）に なにを いれますか。';
const SAME = 'だいたい おなじ いみの ぶんは どれですか。';
const word = (id: string, topic: string, ask: string, text: string, options: string[], explain: string) => mc(id, topic, `${ask}\n\n${text}`, options, explain);

export const N5_FULL_VOCAB: Question[] = [
  word('jfv1', 'Reading kanji', READ, 'あの ⟦白い⟧ いえは だれの ですか。', ['しろい', 'くろい', 'あかい', 'あおい'], '白い is しろい (shiroi), white.'),
  word('jfv2', 'Reading kanji', READ, '⟦今週⟧は いそがしいです。', ['こんしゅう', 'せんしゅう', 'らいしゅう', 'まいしゅう'], '今週 is こんしゅう (konshū), this week. 今 is “now”.'),
  word('jfv3', 'Reading kanji', READ, 'にわに ⟦花⟧が さいて います。', ['はな', 'くさ', 'き', 'とり'], '花 is はな (hana), flower.'),
  word('jfv4', 'Reading kanji', READ, 'えきの ⟦東⟧に ぎんこうが あります。', ['ひがし', 'にし', 'みなみ', 'きた'], '東 is ひがし (higashi), east. 西 is にし, 南 is みなみ and 北 is きた.'),
  word('jfv5', 'Reading kanji', READ, 'りんごを ⟦八つ⟧ ください。', ['やっつ', 'むっつ', 'よっつ', 'ここのつ'], '八つ is やっつ (yattsu), eight things. 六つ is むっつ and 四つ is よっつ.'),
  word('jfv6', 'Reading kanji', READ, 'まいあさ コーヒーを ⟦飲みます⟧。', ['のみます', 'よみます', 'かいます', 'つくります'], '飲みます is のみます (nomimasu), to drink. よみます is 読みます.'),
  word('jfv7', 'Reading kanji', READ, 'きょうは ⟦天気⟧が いいですね。', ['てんき', 'でんき', 'げんき', 'てんぎ'], '天気 is てんき (tenki), weather. でんき (denki) is electricity and げんき (genki) is healthy.'),
  word('jfv8', 'Writing', WRITE, 'きのう えいがを ⟦みました⟧。', ['見ました', '貝ました', '目ました', '買ました'], 'みる, to see, is 見る. 貝 is a shell and 目 is an eye.'),
  word('jfv9', 'Writing', WRITE, 'この ⟦くるま⟧は たかいです。', ['車', '東', '里', '軍'], 'くるま (kuruma), car, is 車. 東 is east.'),
  word('jfv10', 'Writing', WRITE, 'よる ⟦しゃわー⟧を あびます。', ['シャワー', 'シャウー', 'ツャワー', 'シヤワー'], 'シ shi with a small ャ makes sha. ワ is wa. ウ is u, and ツ is tsu.'),
  word('jfv11', 'Writing', WRITE, 'まいあさ ⟦ろくじ⟧に おきます。', ['六時', '八時', '六寺', '大時'], 'ろくじ (roku-ji) is six o’clock. 時 is the hour, and 寺 is a temple.'),
  word('jfv12', 'Writing', WRITE, '⟦おかあさん⟧は おげんきですか。', ['お母さん', 'お毎さん', 'お父さん', 'お女さん'], 'おかあさん (okāsan), mother, is お母さん. お父さん is father.'),
  word('jfv13', 'Choosing a word', FILL, 'かぜを ひきましたから、（　）を のみました。', ['くすり', 'びょうき', 'からだ', 'かぜ'], 'In Japanese you “drink” medicine: くすりを のむ (kusuri o nomu).'),
  word('jfv14', 'Choosing a word', FILL, 'この みちは くるまが おおくて、（　）です。', ['あぶない', 'おいしい', 'わかい', 'ぬるい'], 'Many cars make the road dangerous, あぶない (abunai).'),
  word('jfv15', 'Counters', FILL, 'えいがの きっぷを 二（　） かいました。', ['まい', 'ほん', 'さつ', 'だい'], 'Tickets are flat, so they take まい (mai). ほん is for long things, さつ for books and だい for machines.'),
  word('jfv16', 'Choosing a word', FILL, 'としょかんで ほんを（　）。らいしゅう かえします。', ['かりました', 'かしました', 'うりました', 'つくりました'], 'You return (かえす) what you borrowed: かりる (kariru). かす (kasu) is to lend.'),
  word('jfv17', 'Choosing a word', FILL, 'へやが くらいですから、でんきを（　）ください。', ['つけて', 'けして', 'あけて', 'しめて'], 'The room is dark, so turn the light on: つける (tsukeru). けす (kesu) is to turn it off.'),
  word('jfv18', 'Choosing a word', FILL, 'そとは あついですから、（　）を かぶって でかけます。', ['ぼうし', 'めがね', 'くつ', 'シャツ'], 'かぶる (kaburu) is used for hats. Glasses take かける, shoes はく and shirts きる.'),
  word('jfv19', 'Same meaning', SAME, '⟦わたしは りょうりが へたです。⟧', ['わたしは りょうりが じょうずじゃ ありません。', 'わたしは りょうりが すきじゃ ありません。', 'わたしは りょうりが だいすきです。', 'わたしは まいにち りょうりを します。'], 'へた (heta) is “bad at”, the same as not じょうず (jōzu), good at.'),
  word('jfv20', 'Same meaning', SAME, '⟦きのう ともだちに でんわを かけました。⟧', ['きのう ともだちと でんわで はなしました。', 'きのう ともだちに てがみを かきました。', 'きのう ともだちの うちへ いきました。', 'きのう ともだちに でんわを あげました。'], 'でんわを かける (denwa o kakeru) is to make a call, so they spoke by phone.'),
  word('jfv21', 'Same meaning', SAME, '⟦ここは だいどころです。⟧', ['ここで りょうりを します。', 'ここで ねます。', 'ここで くるまを とめます。', 'ここで てがみを だします。'], 'だいどころ (daidokoro) is the kitchen, where you cook.'),
];

const LISA = [
  'わたしは 三か月 まえに インドから 来ました。いまは 大学の ちかくに すんで います。わたしの まちは 小さいですが、とても べんりです。えきの まえに 大きい スーパーが（１）。よる 十一時まで あいて いますから、アルバイトの あとで 買いものが できます。',
  '日よう日は よく こうえんへ 行きます。（２）、雨の 日は 行きません。こうえんで えを かいて いる 人と ともだちに なりました。その 人は 七十さいです。わたしに 日本ごを おしえて（３）。わたしは えいごを おしえます。',
  'つぎの 日よう日は いっしょに 川へ 行って、えを かきます。わたしも えが じょうずに（４）です。',
];
const YUN = [
  '土よう日、わたしは ともだちの ユンさんと 山へ 行きました。あさ 七時に えきで 会って、でんしゃに のりました。でんしゃの 中で、わたしが つくった おにぎりを 食べました。ユンさんは「おいしい」と 言って、三つ 食べました。',
  '山に ついた とき、ゆきが ふって いました。わたしの 国は とても あついですから、ゆきを 見たのは はじめてです。わたしは うれしくて、しゃしんを たくさん とりました。でも、ユンさんは さむいのが きらいです。「はやく かえりましょう」と 言いました。',
  'それで、わたしたちは 山の 下の きっさてんに 入って、あたたかい ココアを 飲みました。ユンさんは やっと わらいました。',
];

export const N5_FULL_GRAMMAR: Question[] = [
  word('jfg1', 'Particles', FILL, 'わたしは まいばん 十一時（　）ねます。', ['に', 'を', 'で', 'が'], 'A clock time takes に (ni).'),
  word('jfg2', 'Particles', FILL, 'きのう デパート（　）くつを かいました。', ['で', 'に', 'へ', 'を'], 'The place where you do something takes で (de).'),
  word('jfg3', 'Particles', FILL, 'Ａ「この かさは だれ（　）ですか。」\nＢ「山田さんの です。」', ['の', 'が', 'は', 'と'], 'だれの (dare no) is “whose”. The answer 山田さんの shows it.'),
  word('jfg4', 'Adjectives', FILL, 'わたしの へやは あまり（　）。', ['ひろくないです', 'ひろいです', 'ひろいでした', 'ひろかったです'], 'あまり (amari), “not very”, needs a negative: ひろくない (hirokunai).'),
  word('jfg5', 'Verb forms', FILL, 'ゆうべは ざっしを（　）あとで ねました。', ['よんだ', 'よんで', 'よむ', 'よみます'], 'Before あとで (ato de), “after”, the verb is in the plain past: よんだ (yonda).'),
  word('jfg6', 'Te-form', FILL, 'としょかんでは しずかに（　）ください。', ['して', 'した', 'する', 'しない'], 'A request is the te-form with ください: して ください (shite kudasai).'),
  word('jfg7', 'Comparing things', FILL, 'わたしは あねより せが（　）。', ['たかいです', 'いちばんです', 'たかくてです', 'たかくです'], 'より (yori) means “than”. The adjective itself does not change: たかいです (takai desu).'),
  word('jfg8', 'Question words', FILL, 'Ａ「きのう どこ（　）行きましたか。」\nＢ「いいえ、どこへも 行きませんでした。」', ['かへ', 'へ', 'も', 'を'], 'The answer is “no”, so A asks “did you go anywhere?”: どこかへ (dokoka e). どこへ would ask “where”.'),
  word('jfg9', 'Inviting', FILL, 'Ａ「いっしょに ひるごはんを（　）。」\nＢ「ええ、そう しましょう。」', ['食べませんか', '食べましたか', '食べて いますか', '食べませんでしたか'], '〜ませんか (masen ka) is an invitation, and B accepts with しましょう (shimashō).'),
  star('jfg10', 'あの', ['かみが', 'ながい', 'ひとは', 'だれ'], 'ですか。', '(Who is that person with long hair?)'),
  star('jfg11', 'わたしの あねは', ['びょういん', 'で', 'はたらいて', 'います'], 'が、いもうとは 学生です。', '(My older sister works at a hospital, but my younger sister is a student.)'),
  star('jfg12', 'つくえの', ['上に', 'しんぶん', 'と', 'ざっしが'], 'あります。', '(There are a newspaper and a magazine on the desk.)'),
  star('jfg13', 'きのう', ['ともだち', 'と', '見た', 'えいがは'], 'おもしろかったです。', '(The film I saw with a friend yesterday was interesting.)'),
  set('jfg14', 'Gaps in a text', '（１）から（４）に なにを いれますか。', [
    ['（１）', ['あります', 'います', 'します', 'いきます']],
    ['（２）', ['でも', 'だから', 'それから', 'では']],
    ['（３）', ['くれます', 'あげます', 'もらいます', 'ください']],
    ['（４）', ['なりたい', 'なって', 'なりました', 'なる']],
  ], '（１） A shop is a thing, so あります (arimasu). います is for people and animals.\n（２） “I often go. But I do not go on rainy days”: でも (demo).\n（３） The person teaches me, so おしえて くれます (oshiete kuremasu).\n（４） なりたいです (naritai desu), “I want to become”.', { passage: LISA }),
  mc('jfg15', 'Short text', 'きょう、どうやって 学校へ 行きましたか。', ['あるいて 行きました', 'バスで 行きました', '車で 行きました', 'でんしゃで 行きました'], 'The weather was good, so the writer walked (あるいて). The bus is the usual way, and the car was for going home.',
    { passage: ['わたしは いつも バスで 学校へ 行きます。でも、きょうは 天気が よかったですから、あるいて 行きました。かえりは 雨が ふりましたから、ともだちの 車で かえりました。'] }),
  mc('jfg16', 'Short text', 'キムさんは なにを しましたか。', ['田中さんに 本を かえしました', '田中さんに 本を かしました', '田中さんの ケーキを 食べました', '田中さんと 本を 買いました'], 'Kim borrowed (かりた) the book and has now put it on Tanaka’s desk, so it has been returned.',
    { passage: ['田中さん', 'せんしゅう かりた 本を つくえの 上に おきました。とても おもしろかったです。ありがとうございました。', 'れいぞうこに ケーキが あります。どうぞ 食べて ください。', 'キム'] }),
  set('jfg17', 'Longer text', 'ぶんしょうを 読んで、しつもんに こたえて ください。', [
    ['「わたし」は どうして うれしかったですか。', ['はじめて ゆきを 見たから', 'おにぎりが おいしかったから', 'ユンさんが わらったから', 'はやく うちに かえったから']],
    ['ふたりは ゆきを 見た あとで、なにを しましたか。', ['あたたかい ものを 飲みました', 'でんしゃで おにぎりを 食べました', 'すぐに でんしゃで かえりました', '山の 上まで のぼりました']],
  ], '“ゆきを 見たのは はじめてです。わたしは うれしくて…” It was the writer’s first snow.\nThey went into a café at the foot of the mountain and drank cocoa. The rice balls were eaten before, on the train.', { passage: YUN }),
  mc('jfg18', 'Finding information', 'アリさんは 水よう日と 金よう日の よる、六時から ひまです。水よう日も 金よう日も 行きたいです。お金は 三千円までです。どの クラスが いいですか。', ['ダンス', 'ヨガ', 'テニス', 'たっきゅう'], 'Dance is on both days, starts at 19:00 and costs 2,800 yen. Yoga costs too much, tennis is in the afternoon, and table tennis is not on Friday.',
    { table: { caption: 'スポーツセンターの クラス', head: ['クラス', 'なんようび', 'じかん', 'お金（一か月）'], rows: [['たっきゅう', '月・水', '19:00～20:00', '2,500円'], ['ヨガ', '水・金', '18:30～19:30', '3,500円'], ['テニス', '水・金', '16:00～17:00', '2,000円'], ['ダンス', '水・金', '19:00～20:00', '2,800円']] } }),
];

const hear = (id: string, topic: string, stem: string, options: string[], explain: string, ...turns: string[]) => mc(id, topic, stem, options, explain, ja(true, said(...turns)));
const REPLY = 'ぶんを きいて ください。1から3の 中から、いちばん いい こたえを えらんで ください。';

export const N5_FULL_LISTENING: Question[] = [
  hear('jfl1', 'What to do', '女の人は、このあと はじめに 何を しますか。', ['手を あらう', 'さらを 出す', 'やさいを 切る', '飲みものを 買う'], 'まず手を洗って (mazu te o aratte): first wash your hands. The plates come after that.',
    '女の人: 晩ご飯、手伝いましょうか。', '男の人: ありがとう。じゃあ、お皿を出してください。', '女の人: はい。', '男の人: あ、今、外から帰りましたね。まず手を洗ってください。お皿はそのあとでいいです。', '女の人: わかりました。'),
  hear('jfl2', 'What to do', '学生は、あした 何を 持って 行きますか。', ['ぼうしと 飲みもの', 'ぼうしと おべんとう', 'おべんとうと 飲みもの', 'かさと ぼうし'], 'Lunch is bought at the zoo, so students bring a hat (ぼうし) and a drink (飲み物).',
    '先生: あしたは動物園へ行きます。暑いですから、帽子を持ってきてください。', '学生: 先生、お弁当もいりますか。', '先生: お弁当は動物園で買いますから、いりません。でも、飲み物は持ってきてください。'),
  hear('jfl3', 'What to do', '男の人は、どの バスに のりますか。', ['五番の バス', '三番の バス', '八番の バス', '十番の バス'], 'Number 3 goes to the hospital only in the morning. It is afternoon now, so he takes number 5.',
    '男の人: すみません。病院へ行きたいんですが、三番のバスですか。', '女の人: 三番は午前だけですよ。今は午後ですから、五番に乗ってください。', '男の人: 五番ですね。ありがとうございます。'),
  hear('jfl4', 'What to do', '女の人は 店で 何を 買いますか。', ['大きい 青い かばん', '小さい 青い かばん', '大きい 黒い かばん', '小さい 黒い かばん'], 'She wants a big one for her computer. There is no black one in that size, so she takes the blue one.',
    '店の人: いらっしゃいませ。この黒いかばんはいかがですか。', '女の人: いい色ですね。でも、パソコンを入れますから、もう少し大きいのがいいです。', '店の人: 大きいのは、青だけです。', '女の人: そうですか。じゃあ、それをください。'),
  hear('jfl5', 'What to do', '二人は 何時の 電車に のりますか。', ['十時二十分', '十時', '十時十分', '十時半'], 'The ten o’clock train has just gone, and the 10:10 does not stop at their station. The next one is at 10:20.',
    '男の人: あ、十時の電車は行ってしまいましたね。', '女の人: 次は十時十分ですよ。', '男の人: でも、それは私たちの駅に止まりません。', '女の人: じゃあ、その次の十時二十分に乗りましょう。'),
  hear('jfl6', 'What to do', '男の学生は、しゅくだいを どこに 出しますか。', ['先生の つくえの 上', '先生の へやの 前の はこ', 'きょうしつの うしろの たな', 'じむしょ'], 'The box is full, so the teacher tells him to put it on the desk (机の上).',
    '男の学生: 先生、宿題は、部屋の前の箱に入れますか。', '先生: 箱はもういっぱいですから、私の机の上に置いてください。', '男の学生: はい、わかりました。'),
  hear('jfl7', 'What to do', '女の人は 何曜日に 来ますか。', ['木曜日', '火曜日', '水曜日', '金曜日'], 'The clinic is closed on Wednesday, and she works on Friday, so Thursday (木曜日) is left.',
    '病院の人: 次は水曜日か金曜日に来てください。あ、すみません、今週の水曜日は休みです。', '女の人: 金曜日は仕事があります。木曜日はどうですか。', '病院の人: 木曜日ですね。はい、大丈夫です。'),

  hear('jfl8', 'Key points', '男の人は、きのう どうして パーティーに 行きませんでしたか。', ['しごとが あったから', 'びょうきだったから', 'ばしょが わからなかったから', 'お金が なかったから'], 'He was well, but his work did not finish until ten: 仕事が十時まで終わりませんでした.',
    '女の人: きのうのパーティー、来ませんでしたね。病気でしたか。', '男の人: いいえ、元気でしたよ。でも、仕事が十時まで終わりませんでした。', '女の人: そうですか。残念でしたね。'),
  hear('jfl9', 'Key points', '女の人の お兄さんは 今 どこに いますか。', ['大阪', '東京', '北海道', 'アメリカ'], 'He was in America until last year. Now he works in Osaka. Tokyo is where she lives.',
    '男の人: お兄さんはまだアメリカですか。', '女の人: いいえ、去年帰りました。', '男の人: じゃあ、今は東京に一緒に住んでいますか。', '女の人: 私は東京ですが、兄は大阪で働いています。'),
  hear('jfl10', 'Key points', '男の人は この レストランの 何が いいと 言って いますか。', ['しずかな ところ', 'りょうりの 味', 'ねだん', '駅から ちかい ところ'], 'It is a little expensive and far, and the food is ordinary, but it is quiet: 静かですから.',
    '女の人: このレストラン、よく来ますか。おいしいですか。', '男の人: 料理は普通ですね。駅から遠いし、少し高いです。', '女の人: じゃあ、どうして来ますか。', '男の人: 静かですから。ここで本を読むのが好きです。'),
  hear('jfl11', 'Key points', '女の人は 毎日 どのくらい 日本語を べんきょうしますか。', ['一時間', '三十分', '二時間', '三時間'], 'Thirty minutes in the morning and thirty at night make one hour. Two hours was last year.',
    '男の人: 日本語が上手ですね。毎日何時間勉強しますか。', '女の人: 去年は二時間勉強しました。でも今は仕事が忙しいですから、朝三十分と、夜三十分だけです。', '男の人: それでも、すごいですね。'),
  hear('jfl12', 'Key points', '男の人は 夏休みに 何を しましたか。', ['おばあさんの しごとを てつだいました', 'ともだちと 海で およぎました', 'かぞくと 山に のぼりました', '大学の ちかくで アルバイトを しました'], 'He planned to go to the sea, but he went to his grandmother’s house and helped in the fields.',
    '女の人: 夏休みは海へ行きましたか。', '男の人: 行きたかったんですが、祖母の家へ行きました。祖母は野菜を作っていますから、毎日手伝いました。', '女の人: それは大変でしたね。', '男の人: いいえ、楽しかったですよ。'),
  hear('jfl13', 'Key points', '山田さんは どの 人ですか。', ['めがねを かけて、立って いる 人', 'めがねを かけて、すわって いる 人', 'ぼうしを かぶって、立って いる 人', 'ぼうしを かぶって、すわって いる 人'], 'Yamada is not the one with the hat, but wears glasses (眼鏡) and is standing by the window (立っている人).',
    '男の人: 山田さんはどの人ですか。あの帽子の人ですか。', '女の人: いいえ、眼鏡をかけている人です。', '男の人: 眼鏡の人は二人いますね。座っている人ですか。', '女の人: いいえ、窓の近くに立っている人です。'),

  heard('jfl14', 'What to say', 'レストランです。水が ほしいです。何と 言いますか。', true, [], ['すみません、お水をください。', 'すみません、お水をどうぞ。', 'すみません、お水を飲みましたか。'], 'お水をください (o-mizu o kudasai) asks for water. どうぞ (dōzo) offers it.'),
  heard('jfl15', 'What to say', '友だちの たんじょう日です。何と 言いますか。', true, [], ['お誕生日、おめでとうございます。', 'お誕生日、ありがとうございます。', 'お誕生日、お願いします。'], 'おめでとうございます (omedetō gozaimasu) is “congratulations”.'),
  heard('jfl16', 'What to say', '電車で おばあさんが 立って います。何と 言いますか。', true, [], ['どうぞ、座ってください。', 'ここに座ってもいいですか。', 'もう座りましたか。'], 'You offer your seat: どうぞ、座ってください (dōzo, suwatte kudasai). ここに座ってもいいですか asks if you may sit.'),
  heard('jfl17', 'What to say', '友だちの 本を 見たいです。何と 言いますか。', true, [], ['その本を見せてください。', 'その本を見てください。', 'その本を見ますか。'], '見せてください (misete kudasai) is “please show me”. 見てください asks the friend to look.'),
  heard('jfl18', 'What to say', '夜、うちで ねます。家族に 何と 言いますか。', true, [], ['おやすみなさい。', 'いってきます。', 'ごちそうさま。'], 'おやすみなさい (oyasumi nasai) is “good night”. いってきます is said when you leave home and ごちそうさま after a meal.'),

  heard('jfl19', 'Quick reply', REPLY, true, said('女の人: 日本は初めてですか。'), ['いいえ、二回目です。', 'はい、二時からです。', 'いいえ、日本人です。'], '初めて (hajimete) is “the first time”. The reply says it is the second.'),
  heard('jfl20', 'Quick reply', REPLY, true, said('男の人: 窓を開けてもいいですか。'), ['ええ、どうぞ。', 'ええ、開けました。', 'いいえ、窓です。'], 'He asks for permission (〜てもいいですか), and どうぞ gives it.'),
  heard('jfl21', 'Quick reply', REPLY, true, said('女の人: このケーキ、誰が作りましたか。'), ['母です。', 'きのうです。', 'おいしいです。'], '誰が (dare ga) asks who made it.'),
  heard('jfl22', 'Quick reply', REPLY, true, said('男の人: もう昼ご飯を食べましたか。'), ['いいえ、まだです。', 'いいえ、食べましょう。', 'はい、食べたいです。'], 'もう … ましたか is “have you already”. まだです (mada desu) is “not yet”.'),
  heard('jfl23', 'Quick reply', REPLY, true, said('女の人: 駅までどのくらいかかりますか。'), ['十分ぐらいです。', '十人ぐらいです。', '十時ごろです。'], 'どのくらい かかりますか asks how long it takes: about ten minutes (十分, juppun).'),
  heard('jfl24', 'Quick reply', REPLY, true, said('男の人: きのうの映画はどうでしたか。'), ['とてもおもしろかったです。', '友だちと行きました。', '七時に始まりました。'], 'どうでしたか (dō deshita ka) asks what you thought of it.'),
];
