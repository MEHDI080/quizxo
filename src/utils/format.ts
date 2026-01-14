export function formatDateTime(ts: number): string {
  // Validation robuste du timestamp
  if (!ts || typeof ts !== 'number' || isNaN(ts)) {
    return 'Date inconnue';
  }
  
  try {
    const d = new Date(ts);
    
    // Vérifier si la date est valide
    if (isNaN(d.getTime())) {
      return 'Date inconnue';
    }
    
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch (error) {
    return 'Date inconnue';
  }
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}
