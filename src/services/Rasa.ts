type RasaRestMessage = {
  recipient_id?: string;
  text?: string;
  image?: string;
  buttons?: Array<{ title: string; payload: string }>;
  custom?: unknown;
};

const DEFAULT_RASA_URL =
  "https://vigilant-journey-wr5q7xrg4649hggw5-5005.app.github.dev/webhooks/rest/webhook";

function getRasaUrl() {
  // Expo: variables públicas EXPO_PUBLIC_* (p.ej. EXPO_PUBLIC_RASA_URL)
  const fromEnv = process.env.EXPO_PUBLIC_RASA_URL;
  return (fromEnv && fromEnv.trim()) || DEFAULT_RASA_URL;
}

async function readResponseBodySafely(res: Response) {
  // `res.json()` revienta con "Unexpected end of input" si el body viene vacío.
  // Leer como texto nos permite validar y dar errores más útiles.
  try {
    return await res.text();
  } catch {
    return "";
  }
}

export const sendMessageToRasa = async (message: string): Promise<string[]> => {
  const url = getRasaUrl();

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: "mobile-user",
        message,
      }),
    });

    const raw = await readResponseBodySafely(res);

    if (!res.ok) {
      const snippet = raw?.trim() ? ` — ${raw.trim().slice(0, 250)}` : "";
      throw new Error(`HTTP ${res.status} ${res.statusText}${snippet}`);
    }

    if (!raw || !raw.trim()) {
      // Caso típico del error que estabas viendo: body vacío.
      return ["Rasa respondió vacío (sin JSON). Revisa que el endpoint sea correcto."];
    }

    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      throw new Error(
        `Respuesta no-JSON desde Rasa (${res.headers.get("content-type") ?? "sin content-type"}): ${raw
          .trim()
          .slice(0, 250)}`,
      );
    }

    if (!Array.isArray(data)) {
      return [
        `Respuesta inesperada de Rasa (no es array): ${typeof data === "string" ? data : raw
          .trim()
          .slice(0, 250)}`,
      ];
    }

    const texts = (data as RasaRestMessage[])
      .map((msg) => (typeof msg?.text === "string" ? msg.text : ""))
      .filter(Boolean);

    return texts.length > 0 ? texts : ["(Rasa respondió, pero sin texto)"];
  } catch (error) {
    console.error("Error conectando con Rasa:", error);
    return [
      `Error conectando con Rasa (${url}). ` +
        `Asegúrate de que el servidor esté levantado y accesible (puerto 5005) y que tengas habilitado el canal REST.`,
    ];
  }
};
