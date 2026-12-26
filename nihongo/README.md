# Kaku · Japans schrijven en lezen

Open https://roel1980.github.io/Kaku/nihongo/ in Safari. Kies ‘Deel’ en ‘Zet op beginscherm’ om de app vanaf het iPad-beginscherm te openen. De app werkt ook zonder account. Het lokale profiel is gekoppeld aan de browseropslag. Privénavigatie of het wissen van websitegegevens kan die gegevens verwijderen.

## Oefenen

De 1.357 opgaven zijn gebaseerd op het eerdere Kaku-bestand en uitgebreid met extra oefenpatronen. De [JLPT-niveaubeschrijvingen](https://www.jlpt.jp/e/about/levelsummary.html) zijn richtinggevend. De JLPT [publiceert geen officiële volledige lijsten](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf) voor kanji, woordenschat of grammatica. De indeling is indicatief en bevat geen officiële examenvragen.

Schrijf één teken per vak. De app vergelijkt aantal, volgorde, richting en vorm van de streken met een voorbeeld. Je kunt een verkeerd beoordeeld antwoord alsnog goed rekenen. Voor typen is een Japans toetsenbord handig. De beoordeling verwacht dezelfde Japanse schrijfwijze en negeert leestekens en spaties. Opgaven met eerdere fouten krijgen een groter gewicht bij de selectie voor een volgende ronde. Je streak telt op lokale kalenderdagen bij het afronden van een ronde of verhaal.

De lokale verhalenmaker herkent trefwoorden en varieert twee verhalen met personages, locaties en constructies per niveau. Via de AI-optie kan Puter een vrij verhaal genereren. Daarbij worden opdracht en niveau extern verwerkt. [Puter gebruikt het tegoed van de gebruiker](https://docs.puter.com/user-pays-model/). AI-uitvoer kan fouten bevatten. Selectie van een zinsdeel geeft de woorden en de vertaling van de bijbehorende zin. Volledige zinnen hebben een eigen vertaling.

## Accountkoppeling

Het optionele Puter-profiel gebruikt de Puter-login en de private sleutel kaku.progress.v1 in Puter KV. Het laatste opgeslagen profiel wordt bij inloggen geladen. Vermijd tegelijk oefenen op meerdere apparaten. Profielen worden niet automatisch samengevoegd. Een AI-aanmelding op zichzelf koppelt het lokale profiel niet.

De directe Google- en Apple-knoppen worden zichtbaar zodra een eigen Supabase-project is ingesteld.

1. Maak een eigen project. Voer de SQL hieronder uit om toegang tot de eigen profielrij te beperken.
2. Stel in Supabase Auth de [Google-provider](https://supabase.com/docs/guides/auth/social-login/auth-google) en [Apple-provider](https://supabase.com/docs/guides/auth/social-login/auth-apple) in. Gebruik de callback-URL uit het project bij beide providers. Voeg https://roel1980.github.io/Kaku/nihongo/ toe aan de toegestane redirect-URL’s.
3. Vul in account.js alleen de project-URL en de publieke publishable key in. Bewaar alle OAuth-geheimen bij de providers en Supabase. Zet nooit een service-role key, Apple private key of client secret in GitHub.
4. Test beide aanmeldingen, uitloggen, herladen en de scheiding van accounts.

```sql
create table public.kaku_progress (
  id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null
);
alter table public.kaku_progress enable row level security;
revoke all on public.kaku_progress from anon, authenticated;
grant select, insert, update on public.kaku_progress to authenticated;
create policy own_profile on public.kaku_progress for all to authenticated
using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
```

## Techniek

Statische HTML, CSS en JavaScript zonder bouwstap. Serveer de map met een lokale HTTP-server of GitHub Pages. De bestanden in de bovenliggende map horen bij de oorspronkelijke Kaku-app. Zie [licenses.txt](licenses.txt) voor Inter, Lucide en de aangepaste KanjiVG-data van Ulrich Apel onder CC BY-SA 3.0.
