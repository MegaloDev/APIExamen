export async function createMarketingDescription(course, instructor) {
  const { OPENAI_API_KEY, OPENAI_BASE_URL, OPENAI_MODEL } = process.env;
  if (!OPENAI_API_KEY || !OPENAI_BASE_URL || !OPENAI_MODEL) {
    const error = new Error('Service IA non configuré'); error.status = 503; throw error;
  }
  let response;
  try { response = await fetch(`${OPENAI_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: OPENAI_MODEL, temperature: 0.7, messages: [
      { role: 'system', content: 'Tu es un rédacteur marketing francophone. Rédige une description attractive en français, en 4 phrases maximum.' },
      { role: 'user', content: `Cours: ${course.title}. Durée: ${course.duration_hours} heures. Spécialité du formateur: ${instructor.specialty}. Rédige une description marketing de 4 phrases maximum.` }
    ] })
  }); } catch { const error = new Error('Fournisseur IA indisponible'); error.status = 503; throw error; }
  if (!response.ok) { const error = new Error('Fournisseur IA indisponible'); error.status = 503; throw error; }
  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content?.trim();
  if (!content) { const error = new Error('Réponse IA vide'); error.status = 503; throw error; }
  return content.split(/(?<=[.!?])\s+/).slice(0, 4).join(' ');
}
