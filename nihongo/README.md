# Kaku · Japans schrijven en lezen

Open https://roel1980.github.io/Kaku/nihongo/ in Safari. Kies ‘Deel’ en ‘Zet op beginscherm’ om de app vanaf het iPad-beginscherm te openen. De app werkt ook zonder account. Het lokale profiel is gekoppeld aan de browseropslag. Privénavigatie of het wissen van websitegegevens kan die gegevens verwijderen.

## Oefenen

De 2.773 opgaven zijn gebaseerd op het eerdere Kaku-bestand en uitgebreid met extra oefenpatronen. De [JLPT-niveaubeschrijvingen](https://www.jlpt.jp/e/about/levelsummary.html) zijn richtinggevend. De JLPT [publiceert geen officiële volledige lijsten](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf) voor kanji, woordenschat of grammatica. De indeling is indicatief en bevat geen officiële examenvragen.

Voor de uitbreiding van N5 en N4 is de [JLPT-woordenlijst van elzup](https://github.com/elzup/jlpt-word-list) als referentie gebruikt (via chyyran en Tanos). De Nederlandse omschrijvingen en oefenzinnen zijn voor Kaku geschreven. N5 bevat 556 woorden en 348 zinnen, N4 bevat 794 woorden en 356 zinnen. Varianten met alleen andere leestekens verschijnen nooit samen in een gewone oefenronde. Nieuwe opgaven komen achteraan omdat de geschiedenis naar de positie in de lijst verwijst.

Bij Zelf schrijven gebruikt Kaku een gewoon Japans tekstveld. Schakel op je iPad het Japanse handschrifttoetsenbord in en schrijf een hele zin. Kies de juiste conversie en tik op Controleer. De beoordeling verwacht dezelfde Japanse schrijfwijze en negeert spaties en gangbare leestekens. Bij een alternatieve juiste schrijfwijze kun je het antwoord alsnog goed rekenen. Fouten krijgen meer gewicht bij de selectie voor een volgende ronde. Je streak telt lokale kalenderdagen waarop je een oefening of verhaal afrondt.

Via Te herhalen oefen je openstaande fouten in de laatst gekozen antwoordvorm. Tot tien items krijg je alle vragen. Daarna zijn alleen aantallen van 10, 25 en 50 beschikbaar die in de lijst passen.

## Verhalen

Voeg Japanse tekst en een titel toe. De bibliotheek staat in je profiel (maximaal 780 kB inclusief metadata), lokaal of na aanmelding ook in Firestore. Tik op Gelezen voor je streak. Bij aantikken of selecteren toont Kaku de Japanse selectie met furigana en de Nederlandse vertaling. Kaku gebruikt de zin en de positie van je selectie lokaal om veelvoorkomende lezingen en betekenissen te onderscheiden, zoals 二時間目の後 (あと, na het tweede lesuur) en 二時間後 (ご, twee uur later). Bij losse woorden met zo’n herkende lezing onthoudt een nieuwe leesflashcard ook de uitspraak. Als Lokale AI uitstaat en een lokale vertaling ontbreekt, gaat alleen de selectie of de basisvorm van het gekozen werkwoord naar MyMemory. Vermijd vertrouwelijke tekst. Voor de twaalf recente oefeningen bewaart Kaku ook de antwoorden. Alleen fout beantwoorde vragen worden herhaald. Segmentatie en furigana zijn indicatief, met name bij eigennamen en tekens met meer dan één lezing. De zeven kana-bestanden vormen samen één gecomprimeerd leeswoordenboek op basis van IPADIC uit kuromoji.js.

## Google instellen

1. Open de [Firebase-console](https://console.firebase.google.com/) en maak een eigen project voor Kaku. Google Analytics en Firebase Hosting zijn niet nodig.
2. Kies bij Projectoverzicht het webicoon `</>` en registreer een webapp. Kopieer uit de SDK-configuratie het publieke **firebaseConfig**-object. Je vindt dit later terug via Projectinstellingen → Algemeen → Je apps.
3. Kies Authentication → Sign-in method → Google. Schakel Google in, kies een supportmailadres en sla op.
4. Voeg bij Authentication → Settings → Authorized domains **roel1980.github.io** toe. Gebruik alleen de domeinnaam.
5. Maak in Firestore Database een standaarddatabase (default) in productiemodus, bijvoorbeeld in een Europese regio. Open Rules, plak in dit nieuwe project de inhoud van [firestore.rules](./firestore.rules) en kies Publish. De regels laten elke ingelogde gebruiker uitsluitend het eigen voortgangsdocument lezen en schrijven. Gebruik bij een bestaand project alleen het aanvullende pad en controleer ook bestaande regels.
6. De publieke webconfiguratie voor Kaku is opgenomen in account.js. Deel geen privésleutels, serviceaccountbestand of OAuth-secret.
7. Test de knop Inloggen met Google in Safari. Controleer bij de eerste aanmelding of je lokale voortgang wilt meenemen. Het lokale profiel blijft bewaard. Bij uitloggen zie je het lokale profiel weer. Het laatst opgeslagen profiel wordt bij inloggen geladen. Vermijd tegelijk oefenen op meerdere apparaten.

Documentatie van Google over [webconfiguratie](https://firebase.google.com/docs/web/setup), [Google-login](https://firebase.google.com/docs/auth/web/google-signin), [Firestore-regels](https://firebase.google.com/docs/firestore/security/rules-conditions) en [beperking van API-sleutels](https://firebase.google.com/docs/projects/api-keys).

## Techniek

Statische HTML, CSS en JavaScript zonder bouwstap. Serveer de map met een lokale HTTP-server of GitHub Pages. De bestanden in de bovenliggende map horen bij de oorspronkelijke Kaku-app. Zie [licenses.txt](licenses.txt) voor Inter, Lucide en IPADIC.

## Nieuwe versies

Bij het openen, bij terugkeer naar de app en elke vijf minuten zolang de app zichtbaar is, controleert Kaku de gepubliceerde index. Op de hoofdschermen verschijnt bij een nieuwe versie de knop ‘Update beschikbaar · Tik om te openen’. Tijdens een oefening, bij het invoeren van een verhaal en in de lezer wacht de melding tot je terug bent. Kaku herlaadt alleen na een tik en keert terug naar hetzelfde hoofdscherm.

Verhoog bij publicatie het versienummer `?v=` van elk gewijzigd script en stylesheet in `nihongo/index.html`. Verhoog voor wijzigingen aan alleen de HTML, afbeeldingen of andere bestanden ook `data-release` op het html-element. De controle gebruikt uitsluitend de eigen GitHub Pages-site.

## Flashcards

Bewaar een vraag bij het nakijken of in een recente oefening. Een leeskaart bewaar je bij de vertaling. De quiz gebruikt de gekozen groep en toont elke kaart één keer. Tik om te draaien en veeg links voor fout of rechts voor goed. De knoppen en pijltjestoetsen werken ook. Drie goede beoordelingen op verschillende kalenderdagen zonder tussentijdse fout laten de kaart verdwijnen. Een fout zet de teller terug op nul. Elke afgeronde quiz telt mee voor de streak.

## Lokale AI

Kies bij Vertaling de knop Lokale AI en daarna Downloaden en inschakelen. Kaku onthoudt deze voorkeur op dit apparaat. Voor WebLLM en Qwen3.5-2B is een browser met WebGPU nodig. Reken op circa 1,1 GB voor de eerste download. Met ‘Kleiner model proberen’ kies je Qwen3.5-0.8B (circa 450 MB). Dit gebruikt minder werkgeheugen en kan minder nauwkeurig zijn. Kaku onthoudt het gekozen model na een geslaagde proefvertaling. De browser kan de modelbestanden uit de cache verwijderen. Downloaden gebeurt via internet, de analyse van de tekst op het apparaat.

Downloaden, laden in het werkgeheugen, voorbereiden van de grafische chip en vertalen van de proefzin zijn aparte stappen. Bij een fout toont ‘Technische details’ de stap en de fout van de browser. Als alleen de proefvertaling afwijkt, kun je deze opnieuw proberen met het al geladen model.

Bij elke selectie krijgt het model de zin met de gekozen passage op de juiste plek gemarkeerd. Kaku controleert onder meer of een voorgestelde werkwoordsvorm bij de selectie past. Expliciete lezingen en herkende vaste patronen hebben voorrang. Zo nodig valt Kaku in deze modus terug op het lokale woordenboek. MyMemory blijft uitgeschakeld. Een model kan zich vergissen.

Voorlezen gebruikt de contextregels meteen. Een nieuwe, passende modellezing voor een geselecteerd woord geldt binnen het geopende verhaal. Gebruik Herhaal om de zin daarmee opnieuw te laten maken. Kaku analyseert niet automatisch het hele verhaal met het taalmodel.

## Voorlezen

Kumo en de lokale stemmen gebruiken dezelfde contextregels als de furigana, ook als je de furigana uitzet. Een zelf opgegeven lezing zoals 後（のち） krijgt voorrang en klinkt één keer. De regels herkennen niet alle dubbelzinnige woorden.

Gebruik de speler boven het verhaal voor de lokale Japanse stemmen van je apparaat. Als de browser geen stemmenlijst geeft, vraagt de speler de standaardstem voor ja-JP. De zin licht op en de tekst scrolt mee. Woordmarkering is afhankelijk van de posities die de stem meldt. Verander je de snelheid of stem tijdens het afspelen, dan begint de huidige zin opnieuw. De ronde pijl herhaalt de zin. Met ‘Pauze na iedere zin’ kun je de uitspraak oefenen en zelf doorgaan met de afspeelknop. Je voorkeuren blijven in de browser bewaard.
