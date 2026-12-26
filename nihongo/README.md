# Kaku · Japans schrijven en lezen

Open https://roel1980.github.io/Kaku/nihongo/ in Safari. Kies ‘Deel’ en ‘Zet op beginscherm’ om de app vanaf het iPad-beginscherm te openen. De app werkt ook zonder account. Het lokale profiel is gekoppeld aan de browseropslag. Privénavigatie of het wissen van websitegegevens kan die gegevens verwijderen.

## Oefenen

De 1.357 opgaven zijn gebaseerd op het eerdere Kaku-bestand en uitgebreid met extra oefenpatronen. De [JLPT-niveaubeschrijvingen](https://www.jlpt.jp/e/about/levelsummary.html) zijn richtinggevend. De JLPT [publiceert geen officiële volledige lijsten](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf) voor kanji, woordenschat of grammatica. De indeling is indicatief en bevat geen officiële examenvragen.

Bij Handschrift gebruikt Kaku een gewoon Japans tekstveld. Schakel op je iPad het Japanse handschrifttoetsenbord in en schrijf een hele zin. Kies de juiste conversie en tik op Controleer. De beoordeling verwacht dezelfde Japanse schrijfwijze en negeert spaties en gangbare leestekens. Bij een alternatieve juiste schrijfwijze kun je het antwoord alsnog goed rekenen. Fouten krijgen meer gewicht bij de selectie voor een volgende ronde. Je streak telt lokale kalenderdagen waarop je een oefening of verhaal afrondt.

## Verhalen

De lokale verhalenmaker herkent trefwoorden en varieert twee verhalen met personages, locaties en constructies per niveau. Op iPad staat rechts de vertaling van het gekozen woord of de geselecteerde zinnen. Bij een zinsdeel zie je woordbetekenissen en de vertaling van de zin in context.

Voor een eigen onderwerp zet je Verhaal met ChatGPT aan. Kaku maakt een opdracht die je in ChatGPT kunt plakken. Kopieer het volledige antwoord en plak het in Kaku. De app controleert pagina’s, tekstlengte en woordannotaties. ChatGPT kan vertaal- en leesfouten maken. Er wordt geen AI-API aangeroepen. [ChatGPT en API hebben aparte facturering](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).

## Google instellen

1. Open de [Firebase-console](https://console.firebase.google.com/) en maak een eigen project voor Kaku. Google Analytics en Firebase Hosting zijn niet nodig.
2. Kies bij Projectoverzicht het webicoon `</>` en registreer een webapp. Kopieer uit de SDK-configuratie het publieke **firebaseConfig**-object. Je vindt dit later terug via Projectinstellingen → Algemeen → Je apps.
3. Kies Authentication → Sign-in method → Google. Schakel Google in, kies een supportmailadres en sla op.
4. Voeg bij Authentication → Settings → Authorized domains **roel1980.github.io** toe. Gebruik alleen de domeinnaam.
5. Maak in Firestore Database een standaarddatabase (default) in productiemodus, bijvoorbeeld in een Europese regio. Open Rules, plak in dit nieuwe project de inhoud van [firestore.rules](./firestore.rules) en kies Publish. De regels laten elke ingelogde gebruiker uitsluitend het eigen voortgangsdocument lezen en schrijven. Gebruik bij een bestaand project alleen het aanvullende pad en controleer ook bestaande regels.
6. Vervang het lege firebaseConfig-object bovenaan [account.js](./account.js) door de publieke webconfiguratie en verhoog de versie van account.js in index.html. Gebruik alleen de clientconfiguratie voor Firebase. Deel geen privésleutels, serviceaccountbestand of OAuth-secret.
7. Test de knop Inloggen met Google in Safari. Controleer bij de eerste aanmelding of je lokale voortgang wilt meenemen. Het lokale profiel blijft bewaard. Bij uitloggen zie je het lokale profiel weer. Het laatst opgeslagen profiel wordt bij inloggen geladen. Vermijd tegelijk oefenen op meerdere apparaten.

Documentatie van Google over [webconfiguratie](https://firebase.google.com/docs/web/setup), [Google-login](https://firebase.google.com/docs/auth/web/google-signin), [Firestore-regels](https://firebase.google.com/docs/firestore/security/rules-conditions) en [beperking van API-sleutels](https://firebase.google.com/docs/projects/api-keys).

## Techniek

Statische HTML, CSS en JavaScript zonder bouwstap. Serveer de map met een lokale HTTP-server of GitHub Pages. De bestanden in de bovenliggende map horen bij de oorspronkelijke Kaku-app. Zie [licenses.txt](licenses.txt) voor Inter en Lucide.
