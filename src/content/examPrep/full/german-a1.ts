import type { Question } from '../types';
import { gaps, match, mc } from './build';

/** Goethe A1 (Start Deutsch 1): 15 listening items, 15 reading items, a form, a message and speaking. All original. The picture answers of the real test are given in words. */
type Line = { who: string; text: string };
const said = (...turns: string[]): Line[] => turns.map((t) => ({ who: t.slice(0, t.indexOf(':')), text: t.slice(t.indexOf(':') + 2) }));
const de = (plays: number, ...turns: string[]) => ({ audio: { lang: 'de-DE' as const, slow: true, plays, lines: said(...turns) } });
const RF = ['Richtig', 'Falsch'];
const judge = (id: string, topic: string, stem: string, pairs: [string, boolean][], explain: string, source: Parameters<typeof match>[6]) =>
  match(id, topic, stem, RF, pairs.map(([s, ok]) => [s, ok ? 0 : 1]), explain, source, false);

export const A1_FULL_LISTENING: Question[] = [
  mc('gfl1', 'Teil 1', 'Wo treffen sich die Freunde?', ['Im Café', 'Am Bahnhof', 'Vor dem Kino'], '“Wir treffen uns um sieben im Café.” The cinema comes later, and the station is too full.',
    de(2, 'Mann: Hallo Nina! Treffen wir uns heute Abend am Bahnhof?', 'Frau: Ach nein, da sind immer so viele Leute. Kennst du das Café neben dem Kino?', 'Mann: Ja, das kenne ich.', 'Frau: Gut, dann treffen wir uns um sieben im Café. Der Film beginnt ja erst um acht.')),
  mc('gfl2', 'Teil 1', 'Was kostet die Jacke?', ['49 Euro', '59 Euro', '94 Euro'], 'The jacket was 59 euros and costs 49 (neunundvierzig) today. In German the ones come before the tens, so do not hear 94.',
    de(2, 'Kundin: Entschuldigung, was kostet diese Jacke?', 'Verkäufer: Die blaue? Die kostet neunundfünfzig Euro. Moment, nein, die ist heute billiger: neunundvierzig Euro.', 'Kundin: Oh, schön. Dann nehme ich sie.')),
  mc('gfl3', 'Teil 1', 'Was trinkt die Frau?', ['Tee', 'Kaffee', 'Mineralwasser'], 'She does not drink coffee in the evening and asks for a tea. The man orders the water.',
    de(2, 'Kellner: Guten Abend. Was möchten Sie trinken?', 'Mann: Ich nehme ein Mineralwasser. Und du, Eva? Einen Kaffee?', 'Frau: Nein, abends trinke ich keinen Kaffee. Einen Tee mit Zitrone, bitte.')),
  mc('gfl4', 'Teil 1', 'Wie kommt Herr Schulz heute zur Arbeit?', ['Mit dem Fahrrad', 'Mit dem Auto', 'Mit dem Bus'], 'His car is broken and the bus has already gone, so he takes his son’s bike: “Ich nehme das Fahrrad.”',
    de(2, 'Frau: Guten Morgen, Herr Schulz. Fahren Sie heute nicht mit dem Auto?', 'Herr Schulz: Nein, das ist leider kaputt. Und der Bus ist schon weg.', 'Frau: Und was machen Sie jetzt?', 'Herr Schulz: Ich nehme das Fahrrad von meinem Sohn.')),
  mc('gfl5', 'Teil 1', 'Wann hat Frau Berger einen Termin?', ['Am Donnerstag um 9 Uhr', 'Am Dienstag um 9 Uhr', 'Am Donnerstag um 10 Uhr'], 'She works on Tuesday, so they agree on Thursday. At ten nothing is free, so she comes at nine.',
    de(2, 'Praxis: Praxis Doktor Klein, guten Tag.', 'Frau Berger: Guten Tag, Berger hier. Ich brauche einen Termin.', 'Praxis: Geht es am Dienstag um neun?', 'Frau Berger: Am Dienstag arbeite ich. Geht es am Donnerstag um zehn?', 'Praxis: Um zehn ist leider nichts frei. Aber um neun.', 'Frau Berger: Gut, dann komme ich am Donnerstag um neun.')),
  mc('gfl6', 'Teil 1', 'Was fehlt im Zimmer?', ['Ein Stuhl', 'Ein Bett', 'Eine Lampe'], 'The bed is big, and the lamp stands on the table. There is no chair: “Einen Stuhl sehe ich nicht.”',
    de(2, 'Vermieterin: So, das ist das Zimmer. Hier steht das Bett, und da ist der Tisch mit der Lampe.', 'Student: Das Bett ist schön groß. Aber ich möchte hier auch lernen, und einen Stuhl sehe ich nicht.', 'Vermieterin: Oh, das stimmt. Den bringe ich Ihnen morgen.')),

  mc('gfl7', 'Teil 2', 'Die Kunden sollen heute an der Kasse 3 bezahlen.', RF, '“Bitte kommen Sie an die Kasse drei.”',
    de(1, 'Durchsage: Liebe Kunden, unser Geschäft schließt in zehn Minuten. Bitte kommen Sie an die Kasse drei. Die anderen Kassen sind schon geschlossen.')),
  mc('gfl8', 'Teil 2', 'Der Zug nach München kommt pünktlich.', ['Falsch', 'Richtig'], 'The train arrives 20 minutes later (zwanzig Minuten später).',
    de(1, 'Durchsage: Achtung am Gleis sieben. Der Zug nach München, Abfahrt vierzehn Uhr zehn, kommt heute zwanzig Minuten später.')),
  mc('gfl9', 'Teil 2', 'Die Familie soll zur Information kommen.', RF, 'A little boy is waiting at the information desk for his parents: “Bitte kommen Sie zur Information.”',
    de(1, 'Durchsage: Familie Hartmann, bitte! Ihr Sohn Leo ist hier bei uns und wartet auf Sie. Bitte kommen Sie zur Information im Erdgeschoss.')),
  mc('gfl10', 'Teil 2', 'Die Fluggäste können jetzt ins Flugzeug gehen.', ['Falsch', 'Richtig'], 'They have to wait half an hour more and can have a free drink in the meantime.',
    de(1, 'Durchsage: Liebe Fluggäste nach Wien, unser Flugzeug ist noch nicht fertig. Bitte warten Sie noch eine halbe Stunde. Im Restaurant bekommen Sie ein Getränk. Sie bezahlen dafür nichts.')),

  mc('gfl11', 'Teil 3', 'Wann kommt Tante Helga?', ['Am Samstag', 'Am Freitag', 'Am Sonntag'], 'On Friday she still has to work, so she comes on Saturday. She goes home on Sunday.',
    de(2, 'Tante Helga: Hallo Lukas, hier ist Tante Helga. Am Freitag muss ich leider noch arbeiten. Ich komme also am Samstag mit dem Zug und fahre am Sonntagabend wieder nach Hause. Bis bald!')),
  mc('gfl12', 'Teil 3', 'Was soll Maria kaufen?', ['Käse', 'Brot', 'Tomaten'], 'There is bread and there are tomatoes, but no cheese: “Kauf bitte noch Käse.”',
    de(2, 'Jan: Hallo Maria, hier ist Jan. Ich mache heute Abend Pizza. Die Tomaten habe ich schon, und Brot ist auch noch da. Aber der Käse ist weg! Kauf bitte noch Käse. Danke!')),
  mc('gfl13', 'Teil 3', 'Welche Telefonnummer hat Frau Weber jetzt?', ['0 30 / 45 27 18', '0 30 / 45 72 18', '0 30 / 54 27 18'], 'She gives the digits one by one: vier, fünf, zwei, sieben, eins, acht.',
    de(2, 'Frau Weber: Guten Tag, hier spricht Weber. Ich habe eine neue Telefonnummer. Bitte schreiben Sie: null drei null, vier fünf, zwei sieben, eins acht. Rufen Sie mich bitte an.')),
  mc('gfl14', 'Teil 3', 'Warum kommt Tim nicht zum Deutschkurs?', ['Er ist krank.', 'Er muss arbeiten.', 'Er hat kein Auto.'], 'He has a temperature (Fieber) and has to stay in bed.',
    de(2, 'Tim: Hallo Frau Sommer, hier ist Tim. Ich kann heute nicht zum Kurs kommen. Ich habe Fieber und muss im Bett bleiben. Am Montag bin ich sicher wieder da. Bitte schicken Sie mir die Hausaufgaben.')),
  mc('gfl15', 'Teil 3', 'Wo ist der Schlüssel?', ['Bei der Nachbarin', 'Unter der Blume', 'Im Auto'], 'The key used to lie under the flower. Now the neighbour, Frau Kaya, has it.',
    de(2, 'Sabine: Hallo Peter, hier ist Sabine. Du kommst heute vor mir nach Hause, oder? Der Schlüssel liegt nicht mehr unter der Blume. Den hat jetzt die Nachbarin, Frau Kaya. Bitte klingle bei ihr. Ich komme mit dem Auto um sechs.')),
];

const MAIL_1 = ['Hallo Daniel,', 'wie geht es dir? Ich bin jetzt seit zwei Wochen in Köln. Die Stadt ist toll, aber mein Zimmer ist sehr teuer. Ich suche ein anderes.', 'Am Wochenende kommt mein Bruder. Er kennt Köln noch nicht. Wir möchten den Dom sehen und am Rhein spazieren gehen. Hast du am Samstag Zeit? Dann können wir zusammen essen.', 'Schreib mir bitte bis Donnerstag, dann reserviere ich einen Tisch.', 'Liebe Grüße', 'Pavel'];
const MAIL_2 = ['Liebe Kolleginnen und Kollegen,', 'am 1. März beginnt meine Arbeit in einer anderen Firma. Mein letzter Tag hier ist also Freitag, der 28. Februar.', 'Ich möchte Danke sagen und lade Sie zu Kaffee und Kuchen ein: am Freitag um 15 Uhr in Raum 12. Den Kuchen mache ich selbst. Bitte bringen Sie nur eine Tasse mit!', 'Herzliche Grüße', 'Olga Winter'];

const sign = (id: string, where: string, text: string, stem: string, ok: boolean, explain: string) =>
  mc(id, 'Teil 3', stem, ok ? RF : ['Falsch', 'Richtig'], explain, { passage: [where, text] });

export const A1_FULL_READING: Question[] = [
  judge('gfr1', 'Teil 1', 'Lesen Sie die E-Mail. Richtig oder falsch?', [['Pavel sucht ein neues Zimmer.', true], ['Pavels Bruder war schon oft in Köln.', false], ['Daniel soll bis Donnerstag antworten.', true]],
    '1 His room is very expensive: “Ich suche ein anderes.”\n2 “Er kennt Köln noch nicht.”\n3 “Schreib mir bitte bis Donnerstag.”', { passage: MAIL_1 }),
  judge('gfr2', 'Teil 1', 'Lesen Sie die E-Mail. Richtig oder falsch?', [['Olga Winter arbeitet im März in einer neuen Firma.', true], ['Die Kollegen sollen einen Kuchen mitbringen.', false]],
    '4 “Am 1. März beginnt meine Arbeit in einer anderen Firma.”\n5 She makes the cake herself. The others should bring only a cup (eine Tasse).', { passage: MAIL_2 }),

  mc('gfr3', 'Teil 2', 'Sie möchten am Abend Deutsch lernen. Sie arbeiten bis 17 Uhr. Welche Anzeige passt?', ['www.sprachen-am-park.de: Deutsch für den Beruf. Kurse montags und mittwochs von 18:30 bis 20 Uhr. Kleine Gruppen.', 'www.deutsch-schnell.de: Deutsch lernen in vier Wochen! Unterricht jeden Tag von 9 bis 13 Uhr. Auch für Anfänger.'], 'The course for work (Deutsch für den Beruf) starts at 18:30. The other is in the morning.'),
  mc('gfr4', 'Teil 2', 'Sie möchten mit dem Zug nach Hamburg fahren und suchen die Abfahrtszeit. Welche Seite passt?', ['www.reise-auskunft.de: Fahrpläne für Bahn und Bus. Alle Städte, alle Zeiten. Tickets online kaufen.', 'www.hamburg-tour.de: Hamburg sehen! Stadtrundfahrt mit dem Bus, jeden Tag um 10 und 14 Uhr ab Hauptbahnhof.'], 'Fahrpläne are timetables. The other page sells a sightseeing tour in Hamburg.'),
  mc('gfr5', 'Teil 2', 'Sie suchen einen gebrauchten Kühlschrank. Er soll nicht teuer sein. Welche Anzeige passt?', ['www.second-hand-haus.de: Möbel und Küchengeräte aus zweiter Hand. Kleine Preise! Wir bringen alles zu Ihnen.', 'www.kuechen-traum.de: Neue Küchen nach Maß. Unsere Experten kommen zu Ihnen und planen Ihre Küche.'], 'Aus zweiter Hand means used, and “kleine Preise” means cheap. The other company sells new kitchens.'),
  mc('gfr6', 'Teil 2', 'Ihre Tochter ist acht Jahre alt und möchte schwimmen lernen. Welche Anzeige passt?', ['www.stadtbad-nord.de: Schwimmkurse für Kinder von 6 bis 10 Jahren. Beginn: jeden ersten Samstag im Monat.', 'www.sport-shop-welle.de: Alles für das Wasser: Badehosen, Schwimmbrillen und mehr. Kinder 20 % billiger!'], 'The Stadtbad offers courses (Schwimmkurse). The other page is a shop.'),
  mc('gfr7', 'Teil 2', 'Sie möchten am Sonntag im Restaurant essen. Sie essen kein Fleisch. Welche Anzeige passt?', ['www.gruener-teller.de: Unsere Küche ist vegetarisch. Dienstag bis Sonntag von 12 bis 22 Uhr. Montag geschlossen.', 'www.zum-hirsch.de: Fleisch und Wurst vom Land! Jeden Tag geöffnet. Am Sonntag Schnitzel für nur 9 Euro.'], 'Vegetarisch means without meat, and the restaurant is open on Sundays.'),

  sign('gfr8', 'An der Tür der Bibliothek:', 'Heute geschlossen! Bitte geben Sie Ihre Bücher am Kiosk nebenan ab.', 'Sie können Ihre Bücher heute zurückgeben.', true, 'The library is closed, but the kiosk next door (nebenan) takes the books.'),
  sign('gfr9', 'Im Hausflur:', 'Bitte keine Fahrräder im Haus! Für Fahrräder ist Platz im Hof.', 'Sie dürfen Ihr Fahrrad ins Haus stellen.', false, 'Bikes are not allowed in the house. There is room for them in the yard (Hof).'),
  sign('gfr10', 'In der Sprachschule:', 'Der Kurs A1 von Frau Lang ist heute nicht in Raum 5, sondern in Raum 9.', 'Der Kurs von Frau Lang findet heute statt.', true, 'It does take place, only in another room.'),
  sign('gfr11', 'Am Supermarkt:', 'Parken nur für Kunden. Höchstens 2 Stunden.', 'Hier dürfen alle Leute den ganzen Tag parken.', false, 'Only customers may park here, for two hours at most (höchstens).'),
  sign('gfr12', 'An der Bushaltestelle:', 'Vom 3. bis 10. Mai hält der Bus 12 nicht hier. Bitte gehen Sie zur Haltestelle Rathaus.', 'Am 5. Mai können Sie hier in den Bus 12 einsteigen.', false, '5 May is within the dates when the bus does not stop here.'),
];

export const A1_FULL_WRITING: Question[] = [
  gaps('gfw1', 'Teil 1', 'Ihre Freundin Amira Haddad möchte einen Schwimmkurs machen. Sie spricht noch nicht gut Deutsch. Füllen Sie das Formular für sie aus.', [
    '#Anmeldung: Schwimmkurs',
    'Familienname: Haddad', 'Vorname: Amira',
    'Straße, Hausnummer: [Gartenstraße 14/Gartenstr 14/Gartenstrasse 14]',
    'Postleitzahl, Wohnort: 50667 [Köln/Koeln]',
    'Geburtsland: [Marokko]',
    'Kurstag: [Samstag/samstags/am Samstag/Sa]',
    'Wie bezahlen Sie? [bar/in bar/Bargeld]',
  ], '1 Her address is Gartenstraße 14.\n2 She lives in Köln.\n3 She was born in Morocco (Marokko). She came from Spain, but was not born there.\n4 She works from Monday to Friday and can come only on Saturday.\n5 She has no credit card and pays in cash (bar).',
  { passage: ['Amira Haddad ist in Marokko geboren. Sie hat fünf Jahre in Spanien gelebt. Seit März wohnt sie in Köln, in der Gartenstraße 14.', 'Amira arbeitet von Montag bis Freitag in einem Hotel. Sie hat nur am Samstag Zeit.', 'Sie hat keine Kreditkarte und möchte den Kurs bar bezahlen.'] }),
  {
    id: 'gfw2', kind: 'essay', topic: 'Teil 2', answer: '',
    stem: 'Ihr Freund Felix hat am Samstag Geburtstag und lädt Sie ein. Schreiben Sie ihm eine E-Mail:\n\n• Danken Sie für die Einladung.\n• Sie kommen später. Warum?\n• Fragen Sie: Was können Sie mitbringen?\n\nSchreiben Sie zu jedem Punkt ein bis zwei Sätze (etwa 30 Wörter). Vergessen Sie nicht den Anfang und den Gruß am Schluss.',
    explain: 'The message is not marked here. Check that you wrote about all three points, began with “Lieber Felix,” and ended with a greeting such as “Viele Grüße” and your name. A possible answer: “Lieber Felix, vielen Dank für deine Einladung! Ich komme gern, aber erst um 20 Uhr. Ich muss am Samstag bis 19 Uhr arbeiten. Was kann ich mitbringen? Vielleicht einen Salat? Viele Grüße, Samir”',
  },
];

const talk = (id: string, topic: string, stem: string, seconds: number, explain: string, text?: string, passage?: string[]): Question =>
  ({ id, kind: 'speak', topic, stem, seconds, answer: '', explain, ...(passage && { passage }), ...(text && { audio: { lang: 'de-DE' as const, slow: true, lines: [{ who: 'Prüferin', text }] } }) });

export const A1_FULL_SPEAKING: Question[] = [
  talk('gfs1', 'Teil 1', 'Stellen Sie sich vor. Sagen Sie zu jedem Wort einen Satz.', 60, 'Say one full sentence for each word: Ich heiße … Ich bin … Jahre alt. Ich komme aus … Ich wohne in … Ich spreche … Ich bin … von Beruf. Mein Hobby ist …', undefined, ['Name?', 'Alter?', 'Land?', 'Wohnort?', 'Sprachen?', 'Beruf?', 'Hobby?']),
  talk('gfs2', 'Teil 1', 'Hören Sie die Frage und antworten Sie.', 25, 'Say each letter by its German name. Take care with E (like “ay”), I (like “ee”), J (jot), V (fau), W (weh) and Y (ypsilon).', 'Danke. Können Sie bitte Ihren Familiennamen buchstabieren?'),
  talk('gfs3', 'Teil 1', 'Hören Sie die Frage und antworten Sie.', 25, 'Say the digits one by one: null, eins, zwei (or zwo), drei and so on.', 'Und wie ist Ihre Telefonnummer, bitte?'),
  talk('gfs4', 'Teil 2', 'Thema: Essen und Trinken. Fragen Sie mit dem Wort auf der Karte.', 20, 'For example: Was essen Sie zum Frühstück? or Wann frühstücken Sie? The verb comes second after a question word.', undefined, ['Thema: Essen und Trinken', 'Frühstück']),
  talk('gfs5', 'Teil 2', 'Thema: Essen und Trinken. Hören Sie die Frage und antworten Sie.', 20, 'A full sentence is best: Sonntags esse ich gern …', 'Was essen Sie am Sonntag gern?'),
  talk('gfs6', 'Teil 2', 'Thema: Wohnen. Fragen Sie mit dem Wort auf der Karte.', 20, 'For example: Haben Sie einen Garten? In a yes or no question the verb comes first.', undefined, ['Thema: Wohnen', 'Garten']),
  talk('gfs7', 'Teil 2', 'Thema: Wohnen. Hören Sie die Frage und antworten Sie.', 20, 'For example: Meine Wohnung hat drei Zimmer. or Ich habe nur ein Zimmer.', 'Wie viele Zimmer hat Ihre Wohnung?'),
  talk('gfs8', 'Teil 3', 'Formulieren Sie eine Bitte mit der Karte.', 20, 'For example: Können Sie mir bitte ein Glas Wasser geben? or Ich möchte ein Glas Wasser, bitte.', undefined, ['Karte: ein Glas Wasser']),
  talk('gfs9', 'Teil 3', 'Hören Sie die Bitte und reagieren Sie.', 20, 'For example: Ja, natürlich, or Nein, tut mir leid. Mir ist kalt.', 'Es ist sehr warm hier. Können Sie bitte das Fenster öffnen?'),
  talk('gfs10', 'Teil 3', 'Formulieren Sie eine Bitte mit der Karte.', 20, 'For example: Bitte rauchen Sie hier nicht. or Können Sie bitte draußen rauchen?', undefined, ['Karte: nicht rauchen']),
  talk('gfs11', 'Teil 3', 'Hören Sie die Bitte und reagieren Sie.', 20, 'For example: Ja, gern. Hier, bitte. or Tut mir leid, ich habe auch keinen.', 'Ich habe keinen Stift. Können Sie mir bitte einen Stift geben?'),
];
