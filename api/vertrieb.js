// Serverless function (Vercel) — GET /api/vertrieb
// Liest die Vertriebs-Datenbanken "Lead Liste" und "Fensterreinigung Kampagne"
// live aus Notion und gibt NUR Kennzahlen zurück (keine Firmennamen), damit
// die Seite auch bei bekannter URL nichts über einzelne Interessenten verrät.
// Der Notion-API-Key liegt nur server-seitig (NOTION_API_KEY).

const SOURCES = {
  leads: {
    label: 'Lead Liste',
    databaseId: '2ef4bff1-b831-80a6-86e4-ca5021aa2f36',
    classify: classifyLead,
  },
  fenster: {
    label: 'Fensterreinigung Kampagne',
    databaseId: '3454bff1-b831-8058-9fc0-d893f826035b',
    classify: classifyFenster,
  },
};

// Stufen, in die jeder Lead einsortiert wird
//   kunde       – gewonnen
//   bearbeitung – kontaktiert, Verkauf läuft noch (Rückmeldung, Nachfassen, Angebot ...)
//   abgesagt    – kontaktiert, aktuell kein Bedarf / nicht erreichbar
//   offen       – noch nie kontaktiert

const LEAD_LOST = ['Zufrieden mit der aktuellen RF', 'kein Büro', 'vor kurzem gewechselt'];
const LEAD_WARM_STATUS = ['aufgewärmt', 'sehr warm', 'Besichtigung'];

function classifyLead(props) {
  const sel = props['Auswählen']?.select?.name || null;
  const status = props['Lead Status']?.status?.name || null;
  const contactedAt = props['kontaktiert am ']?.date?.start || null;

  let stage;
  if (status === 'Kunde' || sel === 'Neukunde') {
    stage = 'kunde';
  } else {
    const contacted = Boolean(contactedAt) || (sel && sel !== 'Anrufen') || LEAD_WARM_STATUS.includes(status);
    if (!contacted) stage = 'offen';
    else if (LEAD_LOST.includes(sel)) stage = 'abgesagt';
    else stage = 'bearbeitung';
  }
  const detail = sel || (status && status !== 'kalt' ? status : 'ohne Vermerk');
  return { stage, contactedAt, detail };
}

function classifyFenster(props) {
  const sel = props['Auswählen']?.select?.name || null;
  const contactedAt = props['abgesendeter Brief ']?.date?.start || null;

  let stage;
  if (sel === 'Ausführung') stage = 'kunde';
  else if (sel === 'Briefe zurückgekommen') stage = 'abgesagt';
  else if (contactedAt || sel) stage = 'bearbeitung';
  else stage = 'offen';
  return { stage, contactedAt, detail: sel || null };
}

async function queryAll(databaseId, apiKey) {
  const rows = [];
  let cursor;
  do {
    const r = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cursor ? { page_size: 100, start_cursor: cursor } : { page_size: 100 }),
    });
    if (!r.ok) {
      const err = new Error(`notion_${r.status}`);
      err.status = r.status;
      throw err;
    }
    const data = await r.json();
    rows.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return rows;
}

function summarize(rows, classify) {
  const now = Date.now();
  const DAY = 86400000;
  const s = {
    total: 0, kontaktiert: 0, offen: 0, bearbeitung: 0, kunde: 0, abgesagt: 0,
    letzte30Tage: 0, letzterKontakt: null, details: {},
  };
  for (const row of rows) {
    if (row.archived || row.in_trash) continue;
    const { stage, contactedAt, detail } = classify(row.properties || {});
    s.total++;
    s[stage]++;
    if (stage !== 'offen') s.kontaktiert++;
    if (detail && stage !== 'offen') s.details[detail] = (s.details[detail] || 0) + 1;
    if (contactedAt) {
      if (!s.letzterKontakt || contactedAt > s.letzterKontakt) s.letzterKontakt = contactedAt;
      if (now - Date.parse(contactedAt) <= 30 * DAY) s.letzte30Tage++;
    }
  }
  return s;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.setHeader('X-Robots-Tag', 'noindex');

  const apiKey = process.env.NOTION_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'missing_notion_api_key' });
    return;
  }

  try {
    const entries = await Promise.all(
      Object.entries(SOURCES).map(async ([key, src]) => {
        const rows = await queryAll(src.databaseId, apiKey);
        return [key, { label: src.label, ...summarize(rows, src.classify) }];
      })
    );
    res.status(200).json({ updatedAt: new Date().toISOString(), sources: Object.fromEntries(entries) });
  } catch (err) {
    res.status(502).json({ error: 'notion_error', status: err.status || null, message: String(err.message || err) });
  }
};
