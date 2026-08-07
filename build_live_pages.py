# -*- coding: utf-8 -*-
"""Generiert die statischen HTML-Huellen fuer das Live-Dashboard.
Diese Seiten laden ihren Status live von /api/portal?slug=... (siehe api/portal.js).
Ausfuehren mit: python build_live_pages.py
"""
import os

HERE = os.path.dirname(__file__)

TEMPLATE = """<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<div class="wrap">

  <div class="top">
    <div class="brand">
      <img class="brand-logo" src="assets/logo.png" alt="Malic Service Group" />
      <div class="brand-sub mono">{object_title}</div>
    </div>
    <div class="updated">
      Stand<br><b class="mono" id="updatedValue">{fallback_updated}</b>
      <div class="live-badge" id="liveBadge">○ Lade Live-Stand...</div>
    </div>
  </div>

  <div class="rail-card">
    <div class="rail-title">Ihr Weg zum Reinigungspartner</div>
    <div class="rail">
      <div class="rail-fill" id="railFill"></div>
      <button class="stop" data-i="0"><div class="dot mono">1</div><div class="stop-label">Anfrage</div></button>
      <button class="stop" data-i="1"><div class="dot mono">2</div><div class="stop-label">Angebot</div></button>
      <button class="stop" data-i="2"><div class="dot mono">3</div><div class="stop-label">Vertrag</div></button>
      <button class="stop" data-i="3"><div class="dot mono">4</div><div class="stop-label">Objekt&shy;übergabe</div></button>
      <button class="stop" data-i="4"><div class="dot mono">5</div><div class="stop-label">Ersteinsatz</div></button>
      <button class="stop" data-i="5"><div class="dot mono">6</div><div class="stop-label">Laufender&nbsp;Betrieb</div></button>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <h2 id="phaseTitle"></h2>
      <p class="hint" id="phaseHint"></p>
      <div id="taskList"></div>
    </div>

    <div>
      <div class="card">
        <h2>Status</h2>
        <div class="stat-row"><span>Aktuelle Phase</span><b class="mono" id="statPhase"></b></div>
        <div class="stat-row"><span>Start der Zusammenarbeit</span><b class="mono" id="startDateValue">{fallback_start}</b></div>
        <div class="stat-row"><span>Vereinbarte Vergütung</span><b class="mono" id="feeValue">{fallback_fee}</b></div>
        <div class="stat-row"><span>Nächster Schritt</span><b id="nextStepValue" style="text-align:right;max-width:55%;font-family:'Inter';font-weight:600;">{fallback_next_step}</b></div>
      </div>
      <div class="card contact-card">
        <h2>Ihr Ansprechpartner</h2>
        <div class="contact-person">
          <div class="avatar">ZM</div>
          <div>
            <strong style="font-size:14px;display:block;">Zoran Malic</strong>
            <span class="contact-role">Malic Service Group · Inhaber</span>
          </div>
        </div>
        <div class="contact-actions">
          <a class="btn" href="tel:+4915202726027">Anrufen</a>
          <button class="btn ghost" id="msgBtn" type="button" aria-expanded="false" aria-controls="msgChoices">Nachricht senden</button>
          <div class="msg-choices" id="msgChoices" hidden>
            <a class="btn-chip" href="mailto:zoran@malicservicegroup.de?subject=Onboarding%20{object_title_url}">✉️ E-Mail</a>
            <a class="btn-chip" href="https://wa.me/4915202726027?text=Hallo%20Zoran%2C%20ich%20habe%20eine%20Frage%20zu%20{object_title_url}" target="_blank" rel="noopener">💬 WhatsApp</a>
          </div>
        </div>
      </div>
    </div>
  </div>

  <footer>Malic Service Group · Gebäudereinigung & Hausmeisterservice · Hamburg</footer>
</div>

<script src="assets/dashboard.js"></script>
<script>
  initDashboard({slug_json}, {fallback_phase});
</script>
</body>
</html>
"""

# slug, title, object_title, fallback_phase (0-5), fallback_next_step, fallback_fee, fallback_start, fallback_updated
CUSTOMERS = [
    dict(slug="wendt", title="Onboarding · Rechtsanwältin Wendt", object_title="Kanzlei Wendt · Sand 19, Hamburg",
         fallback_phase=5, fallback_next_step="Keine offenen Schritte – laufender Betrieb", fallback_fee="138,64 € netto / Monat",
         fallback_start="01.08.2026"),
    dict(slug="sunshinefilm", title="Onboarding · SUNSHINE FILM", object_title="SUNSHINE FILM Deicke & Reh GbR",
         fallback_phase=4, fallback_next_step="Erstreinigung durchführen & Feedback einholen", fallback_fee="168,07 € netto / Monat",
         fallback_start="01.06.2026"),
    dict(slug="endlichsommer", title="Onboarding · endlichsommer", object_title="endlichsommer – werbung in bester gesellschaft mbH",
         fallback_phase=5, fallback_next_step="Keine offenen Schritte – laufender Betrieb", fallback_fee="241,96 € netto / Monat",
         fallback_start="01.08.2026"),
    dict(slug="wemarq", title="Onboarding · WE:MARQ", object_title="WE:MARQ GmbH",
         fallback_phase=3, fallback_next_step="Schlüsselübergabe vereinbaren", fallback_fee="217,76 € netto / Monat",
         fallback_start="01.06.2026"),
    dict(slug="finanzierungsgalerie", title="Onboarding · FinanzierungsGalerie Nord", object_title="FinanzierungsGalerie Nord GmbH",
         fallback_phase=3, fallback_next_step="Schlüsselübergabe Ende August (30./31.08.)", fallback_fee="427,01 € netto / Monat",
         fallback_start="—"),
    dict(slug="bergedorf-bille", title="Onboarding · Bergedorf Bille – Schellingstraße", object_title="Bergedorf Bille · Treppenhausreinigung Schellingstraße",
         fallback_phase=5, fallback_next_step="Keine offenen Schritte – laufender Betrieb", fallback_fee="1.079,65 € brutto / Monat",
         fallback_start="01.06.2026"),
    dict(slug="incylence", title="Onboarding · Incylence", object_title="Incylence oHG",
         fallback_phase=5, fallback_next_step="Keine offenen Schritte – laufender Betrieb", fallback_fee="470,70 € brutto / Monat",
         fallback_start="01.05.2026"),
    dict(slug="wniemann", title="Onboarding · W. Niemann Überseetransporte", object_title="W. Niemann Überseetransporte",
         fallback_phase=5, fallback_next_step="Keine offenen Schritte – laufender Betrieb", fallback_fee="593,05 € brutto / Monat",
         fallback_start="01.05.2026"),
    dict(slug="richter-treppenhaus", title="Onboarding · Treppenhausreinigung Fr. Richter", object_title="Treppenhausreinigung · Fr. Richter, O'Swaldstraße",
         fallback_phase=5, fallback_next_step="Keine offenen Schritte – laufender Betrieb", fallback_fee="350,00 € netto / Monat",
         fallback_start="01.08.2026"),
]

for cfg in CUSTOMERS:
    object_title_url = cfg['object_title'].replace(' ', '%20').replace('&', 'und')
    html = TEMPLATE.format(
        title=cfg['title'],
        object_title=cfg['object_title'],
        object_title_url=object_title_url,
        fallback_phase=cfg['fallback_phase'],
        fallback_next_step=cfg['fallback_next_step'],
        fallback_fee=cfg['fallback_fee'],
        fallback_start=cfg['fallback_start'],
        fallback_updated="wird geladen...",
        slug_json='"' + cfg['slug'] + '"',
    )
    out_path = os.path.join(HERE, f"{cfg['slug']}.html")
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print('wrote', out_path)

# Kleine interne Uebersichtsseite
index_links = '\n'.join(
    f'      <li><a href="{c["slug"]}.html">{c["object_title"]}</a></li>' for c in CUSTOMERS
)
index_html = f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<title>Malic Service Group – Kunden-Dashboards</title>
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<div class="wrap">
  <div class="top">
    <div class="brand">
      <img class="brand-logo" src="assets/logo.png" alt="Malic Service Group" />
      <div class="brand-sub mono">Interne Übersicht – nicht für Kunden gedacht</div>
    </div>
  </div>
  <div class="card">
    <h2>Alle Kunden-Dashboards</h2>
    <ul style="line-height:2;">
{index_links}
    </ul>
  </div>
</div>
</body>
</html>
"""
with open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(index_html)
print('wrote index.html')
