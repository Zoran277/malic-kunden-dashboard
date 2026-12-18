# Malic Service Group – Live-Kunden-Dashboard

Dieses Projekt zeigt für jeden Kunden eine eigene Onboarding-Status-Seite, die
sich **automatisch aktualisiert**, sobald du in Notion etwas änderst
(Phase, Status, nächster Schritt, Vergütung, Startdatum). Keine manuelle
Aktualisierung mehr nötig.

## Wie es funktioniert

- Jede Kundenseite (z.B. `wendt.html`) lädt beim Öffnen live die aktuellen
  Daten über `/api/portal.js` von deiner Notion-Datenbank "Kunden-Onboarding".
- Der Notion-API-Key liegt **nur** server-seitig als Umgebungsvariable
  (`NOTION_API_KEY`) bei Vercel – er ist im Code nirgends sichtbar und wird
  nie an den Browser des Kunden gesendet.
- Wenn der Live-Abruf mal fehlschlägt, zeigt die Seite trotzdem den zuletzt
  bekannten Stand (eingebaut als Fallback), damit nie eine leere Seite
  erscheint.

## Einmalige Einrichtung

### 1. GitHub-Repository anlegen
1. Gehe zu github.com und melde dich an (Account anlegen, falls noch nicht
   geschehen: github.com/signup).
2. Klicke oben rechts auf **"+" → "New repository"**.
3. Name z.B. `malic-kunden-dashboard`, Sichtbarkeit **Private** (empfohlen,
   da Kundendaten drinstehen), dann **"Create repository"**.
4. Auf der nächsten Seite findest du die Befehle unter "…or push an existing
   repository from the command line" – die Repository-URL brauchst du gleich.

### 2. Code hochladen
In diesem Ordner (`kunden-dashboard-live`) wurde bereits ein lokales
Git-Repository mit einem ersten Commit vorbereitet. Um es zu GitHub zu
schicken:

```bash
git remote add origin https://github.com/DEIN-NUTZERNAME/malic-kunden-dashboard.git
git branch -M main
git push -u origin main
```

(GitHub fragt beim Push nach Anmeldedaten – am einfachsten über den Browser
bestätigen, wenn GitHub das anbietet.)

### 3. Vercel-Account anlegen & Projekt importieren
1. Gehe zu vercel.com/signup und wähle **"Continue with GitHub"** – so sind
   beide Accounts direkt verbunden.
2. Auf dem Vercel-Dashboard: **"Add New… → Project"**.
3. Wähle das gerade erstellte Repository `malic-kunden-dashboard` aus und
   klicke **"Import"**.
4. Bei "Environment Variables" trage ein:
   - **Name:** `NOTION_API_KEY`
   - **Value:** dein Notion-API-Key (der, den du bei notion.so/my-integrations
     erstellt hast)
5. Klicke **"Deploy"**. Nach ca. 1 Minute ist die Seite live unter einer
   Adresse wie `https://malic-kunden-dashboard.vercel.app`.

### 4. Notion-Integration mit der Datenbank verbinden (falls noch nicht getan)
Auf der Notion-Seite "Kunden-Onboarding" → oben rechts **"..." → Connections
→ Add connections** → deine Integration auswählen. Ohne diesen Schritt sieht
der API-Key keine Daten.

## Die neuen Kunden-Links

Nach dem Deploy sind die Dashboards erreichbar unter:

```
https://DEIN-PROJEKT.vercel.app/wendt.html
https://DEIN-PROJEKT.vercel.app/sunshinefilm.html
https://DEIN-PROJEKT.vercel.app/endlichsommer.html
https://DEIN-PROJEKT.vercel.app/wemarq.html
https://DEIN-PROJEKT.vercel.app/finanzierungsgalerie.html
https://DEIN-PROJEKT.vercel.app/bergedorf-bille.html
https://DEIN-PROJEKT.vercel.app/incylence.html
https://DEIN-PROJEKT.vercel.app/wniemann.html
https://DEIN-PROJEKT.vercel.app/richter-treppenhaus.html
```

Diese Links **ersetzen** die bisherigen claude.ai-Artefakt-Links – bitte an
Kunden ab jetzt diese neuen Links weitergeben.

## Vertriebs-Dashboard

`vertrieb.html` zeigt live aus Notion, wie viele Leads es gibt, wie viele
kontaktiert wurden und wie viele noch offen sind – für die "Lead Liste" und
die "Fensterreinigung Kampagne" (umschaltbar). Die Seite zeigt nur Zahlen,
keine Firmennamen.

**Einmalig nötig:** In Notion bei beiden Datenbanken ("Lead Liste" und
"Fensterreinigung Kampagne", beide auf der Seite Reinigung → Vertrieb)
**"..." → Connections → Add connections** → dieselbe Integration wie beim
Kunden-Onboarding auswählen. Sonst zeigt die Seite nur den gespeicherten
Stand (oben rechts steht dann "Gespeicherter Stand").

So wird gezählt:
- **Kontaktiert:** Datum bei "kontaktiert am" bzw. "abgesendeter Brief"
  gesetzt oder ein Vermerk in "Auswählen" (außer "Anrufen").
- **Offen:** noch nie kontaktiert.
- **Kunde:** Lead Status "Kunde", Vermerk "Neukunde" oder (Fenster) "Ausführung".
- **Abgesagt:** "Zufrieden mit der aktuellen RF", "kein Büro",
  "vor kurzem gewechselt", "Briefe zurückgekommen".
- Alles andere Kontaktierte zählt als **In Bearbeitung**.

## Laufender Betrieb

- **Status in Notion ändern → Dashboard aktualisiert sich von selbst**
  (spätestens nach ca. 30 Sekunden, wegen Zwischenspeicherung).
- **Neuen Kunden hinzufügen:**
  1. Neue Zeile in der Notion-Datenbank anlegen, die Seiten-ID kopieren
     (aus der URL der Notion-Seite).
  2. In `api/portal.js` bei `PAGE_IDS` einen neuen Eintrag ergänzen.
  3. In `build_live_pages.py` bei `CUSTOMERS` einen neuen Eintrag ergänzen
     und `python build_live_pages.py` ausführen – erzeugt die neue HTML-Seite.
  4. Änderungen committen und pushen (`git add -A`, `git commit -m "..."`,
     `git push`) – Vercel deployt automatisch neu.

## Lokal testen (optional)

Voraussetzung: Node.js ist installiert (bereits erledigt).

```bash
npm install -g vercel
vercel dev
```

Beim ersten Start fragt `vercel` nach Login (Browser öffnet sich) und nach
Verknüpfung mit dem Vercel-Projekt. Trage danach in einer lokalen `.env`-Datei
(siehe `.env.example`) deinen Notion-Key ein, dann kannst du unter
`http://localhost:3000` alles live testen, bevor du pusht.
