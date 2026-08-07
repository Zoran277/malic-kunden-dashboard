// Serverless function (Vercel) — GET /api/portal?slug=<kunde>
// Liest den aktuellen Status live aus der Notion-Datenbank "Kunden-Onboarding"
// und gibt ihn als JSON zurück. Der Notion-API-Key liegt NUR hier server-seitig
// als Umgebungsvariable (NOTION_API_KEY) — er wird nie an den Browser gesendet.

const PAGE_IDS = {
  'wendt': '3b3669d7-a67f-8121-ae32-e22e68331b6d',
  'sunshinefilm': '3b3669d7-a67f-819c-99cd-d37f7698b846',
  'endlichsommer': '3b3669d7-a67f-8136-82cf-e9e776c59e35',
  'wemarq': '3b3669d7-a67f-811b-98b2-c33b0e02f03f',
  'finanzierungsgalerie': '3b3669d7-a67f-810e-b348-cd468e450f3a',
  'bergedorf-bille': '3b5669d7-a67f-81b6-85f3-c91905d56290',
  'incylence': '3b4669d7-a67f-81ae-9d33-f2d714ab3e34',
  'wniemann': '3b4669d7-a67f-81ae-a302-ca06049dca75',
  'richter-treppenhaus': '3b4669d7-a67f-81e0-8546-d1e9a70028bf',
};

// Notion-Phase -> Index im Dashboard-Rail (0-5: Anfrage, Angebot, Vertrag, Objektübergabe, Ersteinsatz, Laufender Betrieb)
const PHASE_INDEX = {
  '1. Erstkontakt & Bedarf': 0,
  '2. Angebot': 1,
  '3. Vertrag': 2,
  '4. Schluesselübergabe': 3,
  '5. Reinigungsplan & Personal': 3,
  '6. Erstreinigung': 4,
  '7. Laufender Betrieb': 5,
};

function plainText(richTextArr) {
  return (richTextArr || []).map((r) => r.plain_text).join('');
}

function formatEuro(n) {
  if (n === null || n === undefined) return null;
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function formatDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');

  const slug = String(req.query.slug || '');
  const pageId = PAGE_IDS[slug];
  if (!pageId) {
    res.status(404).json({ error: 'unknown_slug', slug });
    return;
  }

  const apiKey = process.env.NOTION_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'missing_notion_api_key' });
    return;
  }

  try {
    const notionRes = await fetch(`https://api.notion.com/v1/pages/${pageId}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Notion-Version': '2022-06-28',
      },
    });

    if (!notionRes.ok) {
      res.status(502).json({ error: 'notion_error', status: notionRes.status });
      return;
    }

    const page = await notionRes.json();
    const props = page.properties || {};
    const phaseName = props['Phase']?.select?.name || null;
    const currentPhase = phaseName != null && phaseName in PHASE_INDEX ? PHASE_INDEX[phaseName] : 0;

    res.status(200).json({
      slug,
      phaseName,
      currentPhase,
      status: props['Status']?.select?.name || null,
      nextStep: plainText(props['Naechster Schritt']?.rich_text) || null,
      feeRaw: props['Verguetung (EUR netto/Monat)']?.number ?? null,
      fee: formatEuro(props['Verguetung (EUR netto/Monat)']?.number ?? null),
      startDate: formatDate(props['Startdatum']?.date?.start || null),
      updatedAt: page.last_edited_time,
    });
  } catch (err) {
    res.status(500).json({ error: 'server_error', message: String(err) });
  }
};
