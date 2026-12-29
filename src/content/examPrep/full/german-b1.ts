import type { Question } from '../types';
import { match, set } from './build';

/** Goethe-Zertifikat B1: 30 reading items, 30 listening items, three texts and speaking. All original. */
type Line = { who: string; text: string };
const said = (...turns: string[]): Line[] => turns.map((t) => ({ who: t.slice(0, t.indexOf(':')), text: t.slice(t.indexOf(':') + 2) }));
const de = (plays: number, lines: Line[]) => ({ audio: { lang: 'de-DE' as const, plays, lines } });
const RF = ['Richtig', 'Falsch'];
const YN = ['Ja', 'Nein'];

const BLOG = [
  'Lenas Blog: Vier Wochen ohne Supermarkt',
  'Hallo zusammen, heute gibt es endlich wieder einen längeren Text von mir. Viele von euch haben gefragt, wie mein Experiment gelaufen ist. Zur Erinnerung: Ich wollte im September vier Wochen lang nichts im Supermarkt kaufen, sondern nur auf dem Markt, beim Bäcker und direkt bei Bauern.',
  'Die Idee kam nicht von mir. Meine Kollegin Britta macht das schon seit Jahren und hat in der Mittagspause so oft davon erzählt, dass ich neugierig wurde. Mein Freund Jonas war zuerst dagegen, weil er dachte, dass wir dann jeden Tag stundenlang einkaufen müssen. Am Ende hat er aber doch mitgemacht.',
  'Die erste Woche war eine Katastrophe. Der Markt bei uns ist nur mittwochs und samstags, und am Mittwoch musste ich bis 18 Uhr arbeiten. Da waren alle Stände schon weg! Wir haben drei Tage lang Nudeln mit Butter gegessen. Danach habe ich angefangen, die Woche zu planen, und plötzlich war alles einfach. Eigentlich brauchten wir sogar weniger Zeit als früher, denn ich bin nicht mehr jeden Abend schnell noch in den Laden gelaufen.',
  'Was mich überrascht hat: Wir haben kaum mehr Geld ausgegeben. Das Fleisch vom Bauern kostet zwar fast doppelt so viel, aber wir haben nur einmal pro Woche welches gegessen. Und wir haben fast nichts weggeworfen. Früher ist bei uns jede Woche Gemüse schlecht geworden.',
  'Am schönsten waren die Gespräche. Der Mann am Käsestand kennt inzwischen meinen Namen und weiß, was mir schmeckt. So etwas ist mir im Supermarkt noch nie passiert.',
  'Mache ich weiter? Ja und nein. Toilettenpapier und Waschmittel gibt es auf dem Markt eben nicht, und im Winter möchte ich nicht jeden Samstag im Regen stehen. Aber Obst, Gemüse und Brot kaufe ich ab jetzt nicht mehr im Supermarkt. Habt ihr so etwas auch schon einmal ausprobiert? Schreibt mir!',
  'Eure Lena',
];
const PRESS_1 = [
  'Wenn die Oma mit im Hörsaal sitzt',
  'Freiburg. Montagmorgen, kurz nach neun. In der Vorlesung über die Geschichte des Mittelalters sitzen junge Leute mit Laptops und in der ersten Reihe Herta Vogt, 74, mit Papier und Bleistift. Sie ist eine von rund 600 Gasthörerinnen und Gasthörern, die in diesem Semester an der Universität lernen. Eine Prüfung machen sie nicht, und das Abitur brauchen sie auch nicht. Sie bezahlen eine kleine Gebühr und dürfen dann fast alle Vorlesungen besuchen.',
  'Herta Vogt hat früher als Verkäuferin gearbeitet. „Ich wollte immer studieren, aber wir waren fünf Kinder, da war kein Geld da“, erzählt sie. Nach dem Tod ihres Mannes hat ihre Enkelin sie einfach angemeldet. „Sie hat gesagt: Oma, du sitzt zu viel vor dem Fernseher.“',
  'Nicht alle freuen sich über die älteren Gäste. Manche Studierende klagen, dass sie in beliebten Fächern keinen Sitzplatz finden. Die Universität hat deshalb eine neue Regel: Sind weniger als zehn Plätze frei, müssen die Gäste den Raum wieder verlassen. „Das finde ich richtig“, sagt Herta Vogt. „Die Jungen brauchen das für ihren Beruf. Ich mache es für mich.“',
];
const PRESS_2 = [
  'Eine Brücke für kleine Tiere',
  'Lindau. Autofahrer auf der Landstraße 12 wundern sich seit letzter Woche über dicke Seile, die hoch über der Straße von Baum zu Baum hängen. Sie sind kein Kunstwerk und auch nicht für Sportler gedacht. Es handelt sich um eine Brücke für Eichhörnchen.',
  'Seit dem Bau der Straße vor drei Jahren waren dort immer wieder Tiere überfahren worden, denn auf der einen Seite schlafen sie, auf der anderen finden sie ihre Nüsse. Eine Schulklasse hatte die toten Tiere auf dem Schulweg gezählt und dem Bürgermeister einen Brief geschrieben. Der fand zuerst, dass die Stadt für so etwas kein Geld habe. Als dann aber die Lokalzeitung den Brief druckte, meldete sich ein Seilhersteller und schenkte der Stadt das Material. Die Feuerwehr hängte die Seile kostenlos auf.',
  'Ob die Tiere die Brücke wirklich benutzen, weiß man noch nicht. Eine Kamera soll das in den nächsten Monaten zeigen. In England hat man mit solchen Brücken gute Erfahrungen gemacht. Dort dauerte es allerdings fast ein Jahr, bis die ersten Eichhörnchen sich auf die Seile trauten. „Wir haben Geduld“, sagt die Lehrerin der Klasse. „Und wir zählen weiter.“',
];
const ADS = [
  'A  Reparatur-Café Süd. Ihr Toaster ist kaputt? Werfen Sie ihn nicht weg! Jeden ersten Samstag im Monat reparieren wir ihn gemeinsam mit Ihnen. Kostenlos, wir freuen uns über eine Spende.',
  'B  Elektro Baumann. Neue Haushaltsgeräte zu fairen Preisen. Wir liefern noch am selben Tag und nehmen Ihr altes Gerät mit.',
  'C  Kochstudio Pfeffer. Lernen Sie an einem Abend, wie man ein Menü mit drei Gängen kocht. Auch als Geschenk: Gutscheine an der Kasse oder online.',
  'D  Party-Service Lecker. Sie feiern, wir kochen! Warmes und kaltes Buffet für 20 bis 200 Personen. Wir bringen auch Geschirr und Gläser.',
  'E  Umzüge Blitz. Wir transportieren Ihre Möbel, in der Stadt oder ins Ausland. Auf Wunsch packen wir auch Ihre Kisten.',
  'F  Lagerhaus am Hafen. Zu wenig Platz? Mieten Sie bei uns einen trockenen Raum für Ihre Möbel, ab einem Monat. Zugang Tag und Nacht.',
  'G  Gasthof Seeblick. Ruhige Zimmer direkt am Wasser. Bitte beachten Sie: Haustiere sind bei uns leider nicht erlaubt.',
  'H  Ferienhof Lindner. Urlaub auf dem Bauernhof mit Ponys und großem Spielplatz. Hunde sind herzlich willkommen!',
  'I  Fahrschule Grün. Führerschein in den Ferien: In drei Wochen zur Prüfung. Theorie auch auf Englisch und Türkisch.',
  'J  Mobil-Training Köster. Sie haben Ihren Führerschein schon, sind aber lange nicht gefahren? Üben Sie mit unserem Lehrer in Ihrem eigenen Auto.',
];
const OPINIONS = [
  'In einer Zeitschrift lesen Sie Leserbriefe zu der Frage: Soll das Zentrum unserer Stadt für private Autos gesperrt werden?',
  '1  Karin, 45. Ich habe ein kleines Schuhgeschäft in der Hauptstraße. Meine Kollegen haben Angst, dass dann keine Kunden mehr kommen. Ich war aber letztes Jahr in Gent, wo es so etwas schon gibt. Dort waren die Läden voll! Wer zu Fuß geht, schaut in die Schaufenster. Worauf warten wir noch?',
  '2  Ferhat, 31. Bessere Luft wünscht sich jeder. Aber ich bin Krankenpfleger und fange um fünf Uhr morgens an. Um diese Zeit fährt kein einziger Bus. Solange sich das nicht ändert, kann ich so einem Plan nicht zustimmen.',
  '3  Monika, 68. Viele denken, dass ältere Leute wie ich auf das Auto nicht verzichten können. Das stimmt, das Laufen fällt mir schwer. Aber gerade deshalb hätte ich gern Straßen, die ich ohne Angst überqueren kann, und mehr Bänke statt Parkplätze.',
  '4  Tobias, 24. Ich habe gar kein Auto und fahre immer mit dem Rad. Trotzdem halte ich die Idee für falsch. Die Autos verschwinden ja nicht, sie parken dann einfach bei uns in der Südstadt. Damit ist niemandem geholfen.',
  '5  Elif, 38. Als Mutter von drei Kindern habe ich früher jeden Weg mit dem Auto gemacht. Dann war es ein halbes Jahr in der Werkstatt, und wir haben gemerkt, dass es auch anders geht. Natürlich werden am Anfang alle schimpfen. In zwei Jahren will es keiner mehr anders haben.',
  '6  Georg, 52. Schon wieder ein Verbot! Man sollte die Leute lieber überzeugen: billige Fahrkarten, sichere Radwege, gute Parkplätze am Stadtrand. Dann lassen viele ihr Auto freiwillig stehen, und eine Sperrung brauchen wir gar nicht.',
  '7  Judith, 29. Mich stört, dass nur über private Autos gesprochen wird. Die Lieferwagen sind doch viel schlimmer. Aber irgendwo muss man anfangen, und besser ein kleiner Schritt als keiner. Meine Stimme hat der Plan.',
];
const RULES = [
  'Stadtbibliothek Neustadt: Informationen für Benutzerinnen und Benutzer',
  'Anmeldung. Für die Anmeldung brauchen Sie einen gültigen Ausweis. Kinder unter 14 Jahren benötigen außerdem die Unterschrift eines Elternteils. Der Bibliotheksausweis kostet 18 Euro im Jahr, für Studierende und Arbeitslose 9 Euro. Kinder und Jugendliche bis 18 Jahre zahlen nichts. Wenn Sie den Ausweis verlieren, melden Sie das bitte sofort. Ein neuer Ausweis kostet 5 Euro.',
  'Ausleihe. Bücher können Sie vier Wochen behalten, Filme und Zeitschriften eine Woche. Sie können die Leihzeit zweimal verlängern, online oder am Telefon. Das ist nicht möglich, wenn eine andere Person das Buch reserviert hat. Für Medien, die zu spät zurückkommen, zahlen Sie 30 Cent pro Tag.',
  'Rückgabe. Außerhalb der Öffnungszeiten können Sie Bücher in den Kasten neben dem Eingang werfen. Filme und Spiele geben Sie bitte immer am Schalter ab, weil sie sonst kaputtgehen können.',
  'Im Haus. Essen ist nur im Café im Erdgeschoss erlaubt. Wasser in geschlossenen Flaschen dürfen Sie überall trinken. Große Taschen schließen Sie bitte in die Schränke am Eingang ein. Die Arbeitsplätze im zweiten Stock sind für stilles Lernen. Gruppen können im ersten Stock einen Raum buchen, höchstens drei Stunden am Tag.',
];

export const B1_FULL_READING: Question[] = [
  match('ghr1', 'Teil 1', 'Lesen Sie den Blog. Sind die Aussagen richtig oder falsch?', RF, [
    ['Eine Arbeitskollegin hat Lena auf die Idee gebracht.', 0],
    ['Jonas war von Anfang an begeistert.', 1],
    ['In der ersten Woche hatte Lena Probleme, auf dem Markt einzukaufen.', 0],
    ['Das Einkaufen hat Lena am Ende mehr Zeit gekostet als vorher.', 1],
    ['Lena und Jonas haben weniger Lebensmittel weggeworfen als früher.', 0],
    ['Lena will in Zukunft gar nicht mehr in den Supermarkt gehen.', 1],
  ], '1 Die Idee kam von ihrer Kollegin Britta.\n2 “Mein Freund Jonas war zuerst dagegen.”\n3 Am Mittwoch musste sie arbeiten, und die Stände waren schon weg.\n4 “Eigentlich brauchten wir sogar weniger Zeit als früher.”\n5 “Wir haben fast nichts weggeworfen.”\n6 Sie kauft nur Obst, Gemüse und Brot nicht mehr dort. Waschmittel zum Beispiel gibt es auf dem Markt nicht.', { passage: BLOG }, false),
  set('ghr2', 'Teil 2', 'Lesen Sie den Text aus der Zeitung. Wählen Sie bei jeder Aufgabe die richtige Lösung.', [
    ['In diesem Text geht es um', ['ältere Menschen, die zum Spaß Vorlesungen besuchen.', 'eine Frau, die mit 74 Jahren ihr Studium abschließt.', 'Studierende, die sich um ältere Leute kümmern.']],
    ['Herta Vogt konnte früher nicht studieren, weil', ['ihre Familie zu wenig Geld hatte.', 'sie fünf Kinder hatte.', 'ihr Mann dagegen war.']],
    ['Wenn es in einem Raum sehr voll ist,', ['müssen die Gasthörer gehen.', 'sitzen die Gasthörer in der ersten Reihe.', 'bezahlen die Gasthörer eine Gebühr.']],
  ], '7 Gasthörer machen keine Prüfung. Herta Vogt sagt: “Ich mache es für mich.”\n8 “Wir waren fünf Kinder, da war kein Geld da.” The five children are her and her brothers and sisters.\n9 Sind weniger als zehn Plätze frei, müssen die Gäste den Raum verlassen. The fee is paid in any case.', { passage: PRESS_1 }),
  set('ghr3', 'Teil 2', 'Lesen Sie den Text aus der Zeitung. Wählen Sie bei jeder Aufgabe die richtige Lösung.', [
    ['Die Seile über der Straße sollen', ['Tiere vor dem Verkehr schützen.', 'die Straße schöner machen.', 'Autofahrer vor Tieren warnen.']],
    ['Die Stadt konnte die Brücke bauen, weil', ['eine Firma das Material geschenkt hat.', 'die Schulklasse Geld gesammelt hat.', 'der Bürgermeister die Idee sofort gut fand.']],
    ['Über den Erfolg der Brücke kann man sagen, dass', ['er noch nicht bekannt ist.', 'er schon nach einer Woche groß war.', 'er kleiner ist als in England.']],
  ], '10 Vorher waren dort Tiere überfahren worden.\n11 Ein Seilhersteller schenkte der Stadt das Material. Der Bürgermeister fand zuerst, dass kein Geld da sei.\n12 “Ob die Tiere die Brücke wirklich benutzen, weiß man noch nicht.”', { passage: PRESS_2 }),
  match('ghr4', 'Teil 3', 'Welche Anzeige passt zu welcher Situation? Sie können jede Anzeige nur einmal verwenden. Für eine Situation gibt es keine passende Anzeige. Wählen Sie dann „keine“.', ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'keine'], [
    ['Peters Kaffeemaschine geht nicht mehr. Er möchte kein neues Gerät kaufen.', 0],
    ['Nadine sucht ein Geburtstagsgeschenk für ihren Bruder, der gern besser kochen würde.', 2],
    ['Familie Roth möchte mit den Kindern und ihrem Hund Ferien machen.', 7],
    ['Ahmet geht für ein halbes Jahr ins Ausland und weiß nicht, wohin mit seinen Möbeln.', 5],
    ['Sofie hat seit zehn Jahren nicht mehr am Steuer gesessen und fühlt sich unsicher.', 9],
    ['Herr und Frau Lang feiern ihre Hochzeit im eigenen Garten und wollen nicht selbst kochen.', 3],
    ['Milan möchte einen Kurs machen, in dem er lernt, sein Fahrrad zu reparieren.', 10],
  ], '13 A: Dort wird das Gerät mit ihm repariert. B verkauft neue Geräte.\n14 C: Es gibt Gutscheine für den Kochkurs.\n15 H: Hunde sind willkommen. In G sind keine Haustiere erlaubt.\n16 F: Er braucht einen Raum für seine Möbel, keinen Umzug (E).\n17 J: Sie hat den Führerschein schon. I ist für Anfänger.\n18 D: Das Essen wird gebracht.\n19 keine: A repariert Geräte mit Ihnen, bietet aber keinen Fahrradkurs an.', { passage: ADS }),
  match('ghr5', 'Teil 4', 'Ist die Person für eine Sperrung des Zentrums für private Autos?', YN, [['Karin', 0], ['Ferhat', 1], ['Monika', 0], ['Tobias', 1], ['Elif', 0], ['Georg', 1], ['Judith', 0]],
    '20 Ja: “Worauf warten wir noch?”\n21 Nein: Ohne frühe Busse kann er nicht zustimmen.\n22 Ja: Sie hätte gern sichere Straßen und Bänke statt Parkplätze.\n23 Nein: Er hält die Idee für falsch, obwohl er kein Auto hat.\n24 Ja: “In zwei Jahren will es keiner mehr anders haben.”\n25 Nein: “Eine Sperrung brauchen wir gar nicht.”\n26 Ja: “Meine Stimme hat der Plan.”', { passage: OPINIONS }, false),
  set('ghr6', 'Teil 5', 'Sie möchten die Stadtbibliothek benutzen und informieren sich über die Regeln. Wählen Sie die richtige Lösung.', [
    ['Ein Bibliotheksausweis ist kostenlos für', ['Schüler, die 16 Jahre alt sind.', 'Studierende.', 'Personen ohne Arbeit.']],
    ['Man kann ein Buch nicht länger behalten, wenn', ['jemand anders darauf wartet.', 'man es schon einmal verlängert hat.', 'man nicht selbst in die Bibliothek kommt.']],
    ['Einen Film muss man', ['persönlich am Schalter zurückgeben.', 'in den Kasten neben dem Eingang werfen.', 'spätestens nach vier Wochen zurückbringen.']],
    ['In der Bibliothek darf man', ['im zweiten Stock Wasser trinken.', 'an den Arbeitsplätzen etwas essen.', 'den ganzen Tag einen Gruppenraum benutzen.']],
  ], '27 Bis 18 Jahre zahlt man nichts. Studierende und Arbeitslose zahlen 9 Euro.\n28 Eine Reservierung verhindert die Verlängerung. Verlängern kann man zweimal, auch online oder am Telefon.\n29 Filme gibt man immer am Schalter ab. Sie haben nur eine Woche Leihzeit.\n30 Wasser in geschlossenen Flaschen ist überall erlaubt. Einen Gruppenraum gibt es höchstens drei Stunden am Tag.', { passage: RULES }),
];

const TOUR = said(
  'Führerin: Guten Tag, meine Damen und Herren, und herzlich willkommen in der Schokoladenfabrik Hansen. Mein Name ist Petra Moll, und ich begleite Sie heute durch unser Haus. Bevor wir losgehen, möchte ich Ihnen kurz etwas zum Ablauf sagen.',
  'Führerin: Unsere Führung dauert ungefähr neunzig Minuten. Zuerst sehen wir uns gemeinsam einen kurzen Film über die Geschichte der Firma an. Danach gehen wir in die Produktion, und zum Schluss dürfen Sie selbst eine Tafel Schokolade machen. Die nehmen Sie natürlich mit nach Hause.',
  'Führerin: Die Fabrik wurde neunzehnhundertvier gegründet. Damals hat Wilhelm Hansen hier allerdings noch keine Schokolade gemacht, sondern Brot. Er war Bäcker. Erst seine Tochter Clara hatte die Idee mit der Schokolade. Sie hatte in der Schweiz gearbeitet und von dort ein Rezept mitgebracht. Der Vater war nicht begeistert, aber die Kunden waren es. Nach fünf Jahren gab es bei Hansen kein Brot mehr.',
  'Führerin: Heute arbeiten hier hundertzwanzig Menschen. Vor zwanzig Jahren waren es noch über zweihundert, denn viele Arbeiten werden inzwischen von Maschinen gemacht. Eine Sache machen wir aber immer noch mit der Hand: das Einpacken unserer Pralinen. Das hat keine Maschine so gut geschafft, ohne dass etwas kaputtgeht.',
  'Führerin: Jetzt noch ein paar wichtige Hinweise. In der Produktion ist es sehr warm, etwa dreißig Grad. Lassen Sie Ihre Jacken also am besten hier vorne an der Garderobe. Sie bekommen von uns einen weißen Mantel und eine Mütze. Ringe und Uhren müssen Sie bitte ablegen und in die kleinen Schränke legen. Fotografieren dürfen Sie gern, im Museum und beim Schokolademachen. Nur in der Produktion geht das nicht, denn unsere Rezepte sollen ja geheim bleiben.',
  'Führerin: Und noch ein Tipp: Nach der Führung können Sie in unserem Laden einkaufen. Mit Ihrer Eintrittskarte bekommen Sie dort zehn Prozent Rabatt. Der Laden schließt heute aber schon um siebzehn Uhr, also warten Sie nicht zu lange. So, haben Sie noch Fragen? Nein? Dann kommen Sie bitte mit.',
);
const BUS = said(
  'Mann: Hallo Sandra! Das ist ja eine Überraschung. Fährst du jetzt auch mit diesem Bus?',
  'Frau: Mensch, Oliver! Dich habe ich ja ewig nicht gesehen. Ja, seit zwei Wochen. Ich habe eine neue Stelle, im Krankenhaus am Stadtpark.',
  'Mann: Ach, du bist nicht mehr in der Arztpraxis? Hat es dir dort nicht mehr gefallen?',
  'Frau: Doch, eigentlich schon, die Kolleginnen waren super. Aber mein Chef ist in Rente gegangen, und die Praxis wurde geschlossen. Da musste ich mir etwas Neues suchen.',
  'Mann: Und wie ist es im Krankenhaus?',
  'Frau: Anstrengend! Ich muss auch am Wochenende arbeiten. Dafür verdiene ich mehr. Und was machst du? Bist du immer noch bei der Bank?',
  'Mann: Ja, aber nur noch vier Tage pro Woche. Freitags bin ich zu Hause bei den Kindern.',
  'Frau: Kinder? Ich dachte, du hast nur eine Tochter!',
  'Mann: Im März ist unser Sohn geboren. Er heißt Emil.',
  'Frau: Herzlichen Glückwunsch! Da habt ihr sicher viel zu tun. Wohnt ihr noch in der kleinen Wohnung über dem Restaurant?',
  'Mann: Noch, ja. Aber wir suchen schon seit einem Jahr etwas Größeres. Es ist einfach alles zu teuer. Meine Schwiegereltern haben uns angeboten, dass wir in ihr Haus ziehen, aber das liegt vierzig Kilometer von hier. Das wollen wir nicht.',
  'Frau: Das verstehe ich. Du, bei uns im Haus wird im Sommer eine Wohnung frei, vier Zimmer mit Balkon. Soll ich die Vermieterin mal fragen?',
  'Mann: Das wäre toll! Machst du das wirklich?',
  'Frau: Klar, ich sehe sie heute Abend. Ich rufe dich dann morgen an. Hast du noch die alte Nummer?',
  'Mann: Nein, warte, ich schreibe sie dir auf. Übrigens, gehst du eigentlich noch zum Volleyball?',
  'Frau: Leider nicht mehr. Seit meiner Verletzung am Knie darf ich nicht mehr springen. Jetzt gehe ich schwimmen, immer dienstags. Komm doch mal mit!',
  'Mann: Schwimmen? Gern, das habe ich schon lange nicht mehr gemacht. Aber nicht diese Woche, da ist meine Frau auf einer Dienstreise. Vielleicht nächsten Dienstag?',
  'Frau: Abgemacht. Oh, hier muss ich raus. Bis morgen am Telefon!',
);
const DEBATE = said(
  'Moderatorin: Guten Abend und willkommen zu unserer Sendung „Thema am Abend“. Heute geht es um Hausaufgaben. Braucht man sie wirklich noch? Darüber spreche ich mit Sabine Kern, sie ist Lehrerin an einer Gesamtschule, und mit Murat Aydin, Vater von zwei Kindern. Frau Kern, an Ihrer Schule gibt es seit zwei Jahren keine Hausaufgaben mehr. Wie kam es dazu?',
  'Frau Kern: Der Anfang war ganz einfach. Ich habe jeden Morgen zwanzig Minuten damit verbracht, Hausaufgaben zu kontrollieren. Die einen hatten sie von den Eltern machen lassen, die anderen im Bus abgeschrieben. Da habe ich mich gefragt, was das eigentlich soll.',
  'Moderatorin: Herr Aydin, Ihre Kinder gehen auf eine Schule, an der es noch Hausaufgaben gibt. Sind Sie froh darüber?',
  'Herr Aydin: Im Großen und Ganzen ja. Durch die Hausaufgaben sehe ich, was meine Kinder gerade lernen. Sonst erfahre ich ja nichts! Wenn ich frage, wie es in der Schule war, sagen sie nur: gut.',
  'Moderatorin: Das kenne ich. Bei uns zu Hause gab es über Hausaufgaben allerdings vor allem Streit. Mein Sohn saß manchmal bis acht Uhr abends am Schreibtisch.',
  'Herr Aydin: Streit gibt es bei uns auch, das will ich gar nicht bestreiten. Aber Kinder müssen lernen, sich ihre Zeit selbst einzuteilen. Das brauchen sie später im Beruf.',
  'Frau Kern: Da stimme ich Ihnen zu, das müssen sie lernen. Nur lernen sie es bei uns in der Schule. Wir haben jeden Tag eine Stunde, in der die Kinder selbst entscheiden, was sie üben. Und es ist immer jemand da, der helfen kann. Zu Hause ist das nicht bei allen so.',
  'Moderatorin: Sie meinen, Hausaufgaben sind ungerecht?',
  'Frau Kern: Ja, genau. Das eine Kind hat ein eigenes Zimmer und Eltern, die studiert haben. Das andere macht seine Aufgaben am Küchentisch, während der kleine Bruder schreit. Und beide bekommen dafür eine Note.',
  'Herr Aydin: Das ist ein wichtiger Punkt. Ich selbst konnte meiner Tochter in Mathematik schon in der siebten Klasse nicht mehr helfen. Wir haben dann einen Studenten bezahlt. Das kann sich nicht jeder leisten.',
  'Moderatorin: Wie haben denn die Eltern an Ihrer Schule reagiert, Frau Kern?',
  'Frau Kern: Am Anfang waren viele dagegen. Sie hatten Angst, dass ihre Kinder schlechter werden. Nach einem Jahr haben wir die Noten verglichen: Es gab keinen Unterschied. Seitdem ist es ruhig.',
  'Herr Aydin: Ehrlich gesagt, wenn die Noten gleich bleiben, dann reicht mir das nicht. Dann fehlt doch etwas, zum Beispiel beim Lesen. Ein ganzes Buch liest man nicht in der Schule. Das macht man abends, in Ruhe.',
  'Moderatorin: Ein Buch lesen, das wäre dann also die einzige Hausaufgabe?',
  'Frau Kern: Damit könnte ich gut leben. Lesen empfehlen wir unseren Schülern auch, nur kontrollieren wir es nicht.',
  'Moderatorin: Da sind Sie sich ja fast einig! Ich selbst habe als Kind übrigens meine Aufgaben immer gern gemacht, aber ich glaube, damit war ich allein. Vielen Dank für das Gespräch.',
);

const pair = (id: string, rf: [string, boolean], q: [string, string[]], explain: string, ...turns: string[]) =>
  set(id, 'Teil 1', 'Sie hören den Text zweimal. Wählen Sie die richtigen Lösungen.', [[rf[0], rf[1] ? RF : ['Falsch', 'Richtig']], q], explain, de(2, said(...turns)));

export const B1_FULL_LISTENING: Question[] = [
  pair('ghl1', ['Herr Neumann hat einen Termin beim Zahnarzt.', true], ['Was soll Herr Neumann tun?', ['Einen neuen Termin vereinbaren', 'Eine Stunde später kommen', 'Seine Versicherungskarte abholen']],
    '1 Die Praxis Doktor Feld ist eine Zahnarztpraxis, und der Termin ist morgen.\n2 Die Ärztin ist krank, deshalb soll er anrufen und einen neuen Termin ausmachen. Die Karte soll er nur mitbringen.',
    'Praxis: Guten Tag, Herr Neumann, hier ist die Zahnarztpraxis Doktor Feld. Es geht um Ihren Termin morgen um zehn Uhr. Frau Doktor Feld ist leider krank geworden, deshalb müssen wir alle Termine in dieser Woche absagen. Bitte rufen Sie uns an, damit wir einen neuen Termin finden. Wir sind täglich bis sechzehn Uhr da. Und denken Sie dann bitte an Ihre Versicherungskarte. Auf Wiederhören.'),
  pair('ghl2', ['Am Wochenende wird das Wetter überall schlecht.', false], ['Was wird für Sonntag empfohlen?', ['Im Süden einen Ausflug machen', 'An die Nordsee fahren', 'Die Fenster geschlossen halten']],
    '3 Im Norden regnet es, aber im Süden scheint die Sonne.\n4 Am Sonntag lohnt sich ein Ausflug in die Berge im Süden. Die Fenster soll man am Samstag im Norden schließen.',
    'Radio: Und hier das Wetter für das Wochenende. Im Norden wird es am Samstag stürmisch, mit starkem Regen vor allem an der Nordsee. Schließen Sie dort bitte Ihre Fenster und bleiben Sie möglichst zu Hause. Ganz anders im Süden: Hier scheint an beiden Tagen die Sonne. Besonders der Sonntag ist ideal für einen Ausflug in die Berge, bei Temperaturen bis zweiundzwanzig Grad.'),
  pair('ghl3', ['Der Zug fährt heute nur bis Kassel.', true], ['Wie kommen die Fahrgäste nach Göttingen?', ['Mit Bussen vor dem Bahnhof', 'Mit dem nächsten Zug von Gleis 4', 'Mit Taxis, die die Bahn bezahlt']],
    '5 Wegen eines Problems an der Strecke endet der Zug in Kassel.\n6 Vor dem Haupteingang stehen Busse. Von Gleis 4 fährt der Zug nach Frankfurt.',
    'Durchsage: Meine Damen und Herren, wegen eines technischen Problems an der Strecke endet dieser Zug heute in Kassel. Reisende nach Göttingen und Hannover nehmen bitte die Busse. Sie stehen vor dem Haupteingang des Bahnhofs bereit. Fahrgäste nach Frankfurt haben um fünfzehn Uhr zwölf Anschluss von Gleis vier. Wir bitten um Entschuldigung.'),
  pair('ghl4', ['Carla ruft an, weil sie krank ist.', false], ['Was soll Stefan mitbringen?', ['Einen Schlafsack', 'Etwas zu essen', 'Ein Zelt']],
    '7 Sie ruft wegen des Ausflugs am Wochenende an. Krank ist ihr Bruder.\n8 Das Zelt hat sie, und das Essen kaufen sie zusammen. Aber sie hat nur einen Schlafsack.',
    'Carla: Hi Stefan, hier ist Carla. Es geht um unser Wochenende am See. Mein Bruder kann leider nicht mitkommen, er liegt mit Grippe im Bett. Wir fahren also nur zu dritt. Das Zelt habe ich schon ins Auto gepackt. Essen kaufen wir am besten zusammen unterwegs. Aber ich habe gemerkt, dass ich nur einen Schlafsack habe, meinen eigenen. Bring also bitte deinen mit! Ich hole dich am Freitag um vier ab.'),
  pair('ghl5', ['Das Museum ist an diesem Abend länger geöffnet als sonst.', true], ['Was ist heute kostenlos?', ['Die Führung um 20 Uhr', 'Der Eintritt für alle', 'Ein Getränk im Café']],
    '9 Normalerweise schließt es um 18 Uhr, heute erst um 23 Uhr.\n10 Der Eintritt kostet 4 Euro, aber die Führung um 20 Uhr ist ohne Aufpreis dabei. Im Café gibt es Musik, die Getränke muss man bezahlen.',
    'Radio: Haben Sie heute Abend schon etwas vor? Das Stadtmuseum lädt zur langen Nacht ein. Statt wie sonst bis achtzehn Uhr hat es heute bis dreiundzwanzig Uhr geöffnet. Der Eintritt kostet nur vier Euro, und um zwanzig Uhr führt Sie die Direktorin persönlich durch die neue Ausstellung. Für die Führung bezahlen Sie nichts extra. Im Café spielt eine Jazzband, dort gibt es Getränke zu normalen Preisen.'),
  set('ghl6', 'Teil 2', 'Sie nehmen an einer Führung teil. Sie hören den Text einmal. Wählen Sie die richtige Lösung.', [
    ['Was machen die Besucher zuerst?', ['Einen Film sehen', 'Die Produktion besuchen', 'Schokolade herstellen']],
    ['Wer hatte die Idee, Schokolade zu machen?', ['Die Tochter des Gründers', 'Der Gründer Wilhelm Hansen', 'Ein Bäcker aus der Schweiz']],
    ['Was wird in der Fabrik noch mit der Hand gemacht?', ['Das Verpacken der Pralinen', 'Das Mischen der Zutaten', 'Das Reinigen der Maschinen']],
    ['Wo ist das Fotografieren verboten?', ['In der Produktion', 'Im Museum', 'Beim Schokolademachen']],
    ['Was bekommen die Besucher mit der Eintrittskarte?', ['Einen Rabatt im Laden', 'Eine Tafel Schokolade im Laden', 'Einen weißen Mantel zum Mitnehmen']],
  ], '11 “Zuerst sehen wir uns gemeinsam einen kurzen Film an.”\n12 Clara, die Tochter, brachte ein Rezept aus der Schweiz mit. Der Vater war Bäcker.\n13 “Das Einpacken unserer Pralinen.”\n14 In der Produktion, denn die Rezepte sollen geheim bleiben.\n15 Zehn Prozent Rabatt. Die Schokolade machen sie selbst, und den Mantel tragen sie nur während der Führung.', de(1, TOUR)),
  match('ghl7', 'Teil 3', 'Sie hören ein Gespräch im Bus einmal. Sind die Aussagen richtig oder falsch?', RF, [
    ['Sandra hat die Arztpraxis verlassen, weil sie sich mit den Kolleginnen nicht verstanden hat.', 1],
    ['Im Krankenhaus bekommt Sandra mehr Geld als vorher.', 0],
    ['Oliver arbeitet freitags nicht in der Bank.', 0],
    ['Olivers Familie zieht bald in das Haus der Schwiegereltern.', 1],
    ['Sandra will mit ihrer Vermieterin über eine Wohnung sprechen.', 0],
    ['Sandra spielt nach ihrer Verletzung wieder Volleyball.', 1],
    ['Oliver möchte in der nächsten Woche mit Sandra schwimmen gehen.', 0],
  ], '16 Die Kolleginnen waren super. Die Praxis wurde geschlossen.\n17 “Dafür verdiene ich mehr.”\n18 Er arbeitet vier Tage und ist freitags bei den Kindern.\n19 Das Haus ist vierzig Kilometer entfernt: “Das wollen wir nicht.”\n20 Sie sieht die Vermieterin am Abend und fragt sie.\n21 Sie darf nicht mehr springen und geht jetzt schwimmen.\n22 Diese Woche geht es nicht, aber er schlägt den nächsten Dienstag vor.', de(1, BUS), false),
  match('ghl8', 'Teil 4', 'Sie hören eine Diskussion im Radio zweimal. Wer sagt das?', ['Moderatorin', 'Frau Kern', 'Herr Aydin'], [
    ['Viele Schüler haben ihre Hausaufgaben nicht selbst gemacht.', 1],
    ['Durch Hausaufgaben wissen Eltern, was in der Schule gelernt wird.', 2],
    ['In meiner Familie haben wir uns wegen der Hausaufgaben oft gestritten, und es wurde abends spät.', 0],
    ['Schüler können auch in der Schule lernen, ihre Zeit zu planen.', 1],
    ['Kinder haben zu Hause nicht alle die gleichen Bedingungen.', 1],
    ['Wir mussten für Hilfe beim Lernen Geld ausgeben.', 2],
    ['Zum Lesen von Büchern braucht man die Zeit zu Hause.', 2],
    ['Ich habe als Kind gern Hausaufgaben gemacht.', 0],
  ], '23 Frau Kern: Die Eltern haben sie gemacht, oder sie wurden im Bus abgeschrieben.\n24 Herr Aydin: “Durch die Hausaufgaben sehe ich, was meine Kinder gerade lernen.”\n25 Moderatorin: Ihr Sohn saß manchmal bis acht Uhr am Schreibtisch.\n26 Frau Kern: In einer Stunde pro Tag entscheiden die Kinder selbst, was sie üben.\n27 Frau Kern: Das eine Kind hat ein eigenes Zimmer, das andere nur den Küchentisch.\n28 Herr Aydin: Die Familie hat einen Studenten bezahlt.\n29 Herr Aydin: “Ein ganzes Buch liest man nicht in der Schule.”\n30 Moderatorin: Sie sagt das ganz am Ende.', de(2, DEBATE), false),
];

export const B1_FULL_WRITING: Question[] = [
  {
    id: 'ghw1', kind: 'essay', topic: 'Aufgabe 1', answer: '',
    stem: 'Aufgabe 1 (etwa 20 Minuten)\n\nSie sind vor zwei Wochen in eine neue Stadt gezogen. Eine Freundin / Ein Freund möchte wissen, wie es Ihnen geht.\n\n• Beschreiben Sie: Wie ist Ihre neue Wohnung?\n• Begründen Sie: Was gefällt Ihnen an der Stadt besonders und warum?\n• Machen Sie einen Vorschlag für einen Besuch.\n\nSchreiben Sie eine E-Mail (etwa 80 Wörter). Schreiben Sie etwas zu allen drei Punkten. Achten Sie auf Anrede, Einleitung, Reihenfolge der Punkte und Schluss.',
    explain: 'The email is not marked here. Check these points.\n1. Did you write about all three points and use du?\n2. Did you begin with “Liebe …” or “Lieber …” and close with “Viele Grüße”?\n3. Did you give a reason with weil or denn?\n4. Did you suggest a date, for example “Wie wäre es mit …?”\n5. Is the verb at the end after weil, dass and wenn?',
  },
  {
    id: 'ghw2', kind: 'essay', topic: 'Aufgabe 2', answer: '',
    passage: ['Sie haben im Fernsehen eine Diskussionssendung zum Thema „Haustiere in der Stadt“ gesehen. Im Online-Gästebuch der Sendung finden Sie diese Meinung:', 'Boris, 18:42 Uhr\nIch finde, große Hunde gehören nicht in eine Stadtwohnung. Die Tiere sind den ganzen Tag allein und haben zu wenig Platz. Wer in der Stadt wohnt, sollte einfach kein Haustier haben.'],
    stem: 'Aufgabe 2 (etwa 25 Minuten)\n\nSchreiben Sie nun Ihre Meinung (etwa 80 Wörter).',
    explain: 'The text is not marked here. Check these points.\n1. Is your opinion clear, for example “Meiner Meinung nach …”?\n2. Did you react to what Boris wrote?\n3. Did you give at least two reasons and one example of your own?\n4. Did you connect your sentences with words such as obwohl, trotzdem or deshalb?\n5. Is there a short closing sentence?',
  },
  {
    id: 'ghw3', kind: 'essay', topic: 'Aufgabe 3', answer: '',
    stem: 'Aufgabe 3 (etwa 15 Minuten)\n\nIhre Deutschlehrerin, Frau Schäfer, hat Sie zu einem Gespräch über Ihre Prüfung eingeladen. Zu dem Termin können Sie aber nicht kommen.\n\nSchreiben Sie an Frau Schäfer (etwa 40 Wörter). Entschuldigen Sie sich höflich und berichten Sie, warum Sie nicht kommen können. Vergessen Sie nicht die Anrede und den Gruß am Schluss.',
    explain: 'The text is not marked here. Check that you used Sie, began with “Sehr geehrte Frau Schäfer,” or “Liebe Frau Schäfer,” apologised (“Es tut mir leid, dass …”), gave a reason, and closed with “Mit freundlichen Grüßen”. Asking for a new date is a good last sentence.',
  },
];

const PLAN = ['Teil 1: Gemeinsam etwas planen', 'Ein Freund aus dem Deutschkurs liegt im Krankenhaus. Sie möchten ihn am Wochenende zusammen mit einer anderen Person aus dem Kurs besuchen. Planen Sie den Besuch.', '• Wann besuchen?\n• Wie hinkommen?\n• Was mitbringen?\n• Wer kommt noch mit?'];
const SLIDES = ['Teil 2: Ein Thema präsentieren', '„Kinder und Smartphones: Ab welchem Alter?“', 'Folie 1: Stellen Sie Ihr Thema vor. Erklären Sie den Inhalt und die Struktur Ihrer Präsentation.', 'Folie 2: Berichten Sie von Ihrer Situation oder einem Erlebnis zum Thema.', 'Folie 3: Berichten Sie von der Situation in Ihrem Heimatland und geben Sie Beispiele.', 'Folie 4: Nennen Sie Vorteile und Nachteile und sagen Sie dazu Ihre Meinung. Geben Sie auch Beispiele.', 'Folie 5: Beenden Sie Ihre Präsentation und bedanken Sie sich bei den Zuhörern.'];
const partner = (id: string, topic: string, text: string, seconds: number, explain: string, passage?: string[]): Question =>
  ({ id, kind: 'speak', topic, stem: `${topic}. Hören Sie Ihre Partnerin und antworten Sie.`, seconds, answer: '', explain, ...(passage && { passage }), audio: { lang: 'de-DE', lines: [{ who: 'Partnerin', text }] } });

export const B1_FULL_SPEAKING: Question[] = [
  { id: 'ghs1', kind: 'speak', topic: 'Teil 1', stem: 'Sie haben 15 Minuten Zeit und bereiten Teil 1 und Teil 2 vor. Machen Sie sich Notizen auf Papier. Danach beginnen Sie das Gespräch in Teil 1: Machen Sie den ersten Vorschlag.', prepare: 900, seconds: 30, answer: '', passage: [...PLAN, ...SLIDES], explain: 'A good start names the plan and makes a suggestion: “Wir wollten doch … besuchen. Wie wäre es, wenn wir am Samstag … ?”' },
  partner('ghs2', 'Teil 1', 'Am Samstag arbeite ich leider bis zwei Uhr. Wann passt es dir denn sonst?', 30, 'React first, then suggest another time: “Schade. Dann gehen wir doch am Sonntag. Passt dir der Vormittag?”', PLAN),
  partner('ghs3', 'Teil 1', 'Gut, einverstanden. Und wie kommen wir dorthin? Das Krankenhaus ist ziemlich weit draußen.', 30, 'Offer a way and a reason: “Ich schlage vor, dass wir mit dem Bus fahren, weil …” The verb comes last after dass and weil.', PLAN),
  partner('ghs4', 'Teil 1', 'Ich würde gern Blumen mitbringen. Was hältst du davon?', 30, 'Agree or disagree politely: “Das ist eine gute Idee, aber …” or “Ich finde, ein Buch wäre besser, denn …”', PLAN),
  partner('ghs5', 'Teil 1', 'Sollen wir noch jemanden aus dem Kurs fragen? Und wer macht was?', 30, 'Name a person and share out the tasks: “Ich rufe … an. Kannst du dann … kaufen?” Sum up the plan at the end.', PLAN),
  { id: 'ghs6', kind: 'speak', topic: 'Teil 2', stem: 'Teil 2. Präsentieren Sie Ihr Thema mit den fünf Folien. Sprechen Sie drei bis vier Minuten.', seconds: 240, answer: '', passage: SLIDES, explain: 'Check that you said something about all five slides, gave examples, and used linking words such as zuerst, außerdem, einerseits and andererseits. You should have spoken for about three minutes.' },
  partner('ghs7', 'Teil 3', 'Danke, das war sehr interessant. Ich habe eine Frage: Sollten Handys deiner Meinung nach in der Schule verboten werden?', 40, 'Answer the question directly and give a reason: “Ich bin dafür, dass …” or “Ein Verbot finde ich falsch, weil …”'),
  partner('ghs8', 'Teil 3', 'Jetzt kommt meine Präsentation. Ich habe über das Thema Reisen allein oder in der Gruppe gesprochen. Ich selbst reise am liebsten allein, weil ich dann machen kann, was ich will. In meinem Heimatland fahren aber die meisten Leute mit der Familie. Vielen Dank fürs Zuhören! Was sagst du dazu, und hast du eine Frage?', 45, 'Give a comment and ask one question: “Mir hat gut gefallen, dass … Ich möchte noch wissen, ob du dich allein nicht manchmal langweilst.”'),
];
