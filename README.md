# Rekrutacja SG / Policja 2027 · v2

[Lista funkcji i stan wdrożenia](ROADMAP.md)

Mobilny planer przygotowań na podstawie [oryginalnej aplikacji](https://github.com/thewokJ/rekrutacja-sg-policja-2027). Widok **Dzisiaj** łączy kalendarz, zaległości, skróty do nauki i treningu oraz aktywność z 7 dni.

## Nowe moduły

- **Zarobki → Kariera** porównuje SG, Policję i SOP przez 35 lat w cenach i stawkach z 2026 roku. Awanse i emerytura są symulacją. Kalendarz pokazuje orientacyjny rozkład wypłat.
- **Rekrutacja SOP** zawiera listy etapów, dokumenty, autorski trening wiedzy, normy sprawności i szacunkową punktację.
- **Nauka** zawiera egzamin próbny, powtórki, sesję 15 minut, języki i ćwiczenia poznawcze.
- **Trening → Egzamin i postępy** obejmuje próby, tempo, plan tygodnia i pomiary. W **Porady i dokumenty → Służba i grafik** można wyświetlić mapę i pobrać zmiany.
- **Ustawienia** oferują odznaki, motywy, raport do wydruku i alarmy po imporcie do kalendarza. Ręczna synchronizacja łączy wyniki plikiem postępów. Pełna kopia obejmuje także notatki i pomiary, przechowuj ją prywatnie.

## Przenoszenie postępów
W ustawieniach pierwszej wersji pobierz kopię JSON. W v2 wybierz **Więcej → Ustawienia → Importuj kopię JSON**. Import zastępuje postępy v2. Obie wersje mają osobne klucze w localStorage.

## Publikacja
W ustawieniach Pages wybierz GitHub Actions jako źródło. Każdy push na main uruchamia testy, budowanie z bazą /rekrutacja-v2/ i publikację. Workflow można też uruchomić ręcznie w zakładce Actions.

Aplikacja przeglądarkowa (**React 19 + TypeScript + Vite + Tailwind CSS v4 + PWA**) pomagająca przygotować się do złożenia dokumentów i testów rekrutacyjnych do **Straży Granicznej** (`NwOSG`, `MOSG`, `POSG`) oraz **Policji** (`KSP`).

## Kluczowe terminy 2027
- **Straż Graniczna — Plan A:** `8 marca 2027`
- **Straż Graniczna — Plan B:** `28 czerwca 2027`
- **Policja (KSP):** `15 czerwca 2027`, `29 września 2027`, `30 grudnia 2027`

## Funkcjonalności
- **Dzisiaj** — odliczanie dni do celów A/B i terminów KSP, wskaźniki gotowości, alert o limicie 500 miejsc SG w 2027 r. (Decyzja nr 280 KGSG z 23.12.2026 r.), lista najbliższych kroków i szybkie kontakty.
- **Test wiedzy (491 unikalnych pytań)** — symulator SG (`10 pytań / 15 min / próg 6 pkt`) i KSP (`40 pytań / 40 min`), fiszki z wyszukiwarką i filtrem źródła (`77` startowych + `198` unikalnych z `strazgraniczna.pl` + `216` z `pytania2025.pdf` Akademii Policji w Szczytnie), wykres historii i import/eksport własnych pytań JSON.
- **Sprawność fizyczna** — kalkulator norm SG (6 prób → `1–6 pkt rekrut.`) oraz Policji wg **Dz.U. 2025 poz. 248** (4 próby, min. `32/60 pkt` i każda próba zaliczona), stoper i timer interwałowy z dźwiękiem (Web Audio API), plany treningowe i dziennik z wykresami progresu.
- **Porady i dokumenty** — checklista dokumentów SG i KSP, karty kontaktowe jednostek (`NwOSG`, `MOSG`, `POSG`, `KSP`), etapy rekrutacji, bank pytań na rozmowę kwalifikacyjną i tabela porównawcza `SG vs KSP`.
- **Terminarz i Kalendarz** — kamienie milowe z przyciskiem przenoszenia niezrealizowanych zadań na Plan B (`28 czerwca 2027`), widok miesięczny i agenda oraz eksport **`.ics`**.
- **Prywatność i PWA** — wszystkie dane zapisują się lokalnie w przeglądarce (`localStorage`), z pełną kopią zapasową **JSON** i trybem instalowalnym/offline.

> **Uwaga dot. źródeł pytań:** oficjalny PDF Akademii Policji w Szczytnie (`pytania2025.pdf`) zawiera wyłącznie trzony pytań bez wariantów A–D i bez klucza odpowiedzi; strona `strazgraniczna.pl` również nie wyróżnia klucza odpowiedzi. Warianty i wyjaśnienia opracowano na podstawie obowiązujących przepisów prawa.

## Uruchomienie

```bash
npm install
npm run dev
```

Testy i build produkcyjny (z PWA):

```bash
npx vitest run
npm run build
npm run preview
```

## Skille dla Codex

W [katalogu projektu](.agents/skills) znajduje się 18 skilli z [anthropics/skills](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070/skills). Otwórz nową sesję Codex w katalogu repozytorium. Przykładowe polecenia

- `$frontend-design Popraw czytelność wykresu kariery na telefonie.`
- `$webapp-testing Sprawdź zmianę miasta w porównaniu wynagrodzeń.`

Skille są narzędziami programistycznymi. Nie wchodzą do paczki GitHub Pages. Część skryptów wymaga dodatkowych zależności lub narzędzi Claude. Każdy dołączony skill zawiera licencję Apache 2.0. Zachowano [informacje o komponentach zewnętrznych](.agents/THIRD_PARTY_NOTICES.md). W `claude-api` skrócono opis do limitu 1024 znaków.

Dodatkowy `doc-coauthoring` nie zawiera osobnej licencji w tej wersji źródłowej. Aby pobrać go lokalnie po sklonowaniu projektu, wykonaj w katalogu repozytorium

```sh
curl -fsSL --create-dirs -o .agents/skills/doc-coauthoring/SKILL.md https://raw.githubusercontent.com/anthropics/skills/719bc4d770751e89b8937629f83a2f87bcdef070/skills/doc-coauthoring/SKILL.md
```
