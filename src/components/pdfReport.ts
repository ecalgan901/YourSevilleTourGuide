import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

type Stop = {
  id: string;
  title: string;
  description?: string | null;
};

type TourReportData = {
  name: string;
  stops: Stop[];
  appLogoUri?: string;
};

export async function generateTourPdf(report: TourReportData) {
  try {
    // 1) Comprobar si se puede compartir (evita crasheos en web, etc.)
    const canShare = await Sharing.isAvailableAsync();

    // 2) Construir HTML simple y robusto (sin mini-imágenes por parada)
    const stopsHtml = report.stops
      .map(
        (stop, index) => `
          <div style="margin-bottom:16px; padding:8px; border-bottom:1px solid #ddd;">
            <div>
              <div style="font-weight:bold; font-size:14px; margin-bottom:4px;">
                ${index + 1}. ${stop.title}
              </div>
              <div style="font-size:12px; color:#555;">
                ${stop.description || ""}
              </div>
            </div>
          </div>
        `,
      )
      .join("");

    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
              padding: 24px;
            }
            h1 {
              font-size: 20px;
              margin-bottom: 8px;
            }
            .subtitle {
              color: #666;
              font-size: 12px;
              margin-bottom: 16px;
            }
          </style>
        </head>
        <body>
          <div style="display:flex; align-items:center; margin-bottom:16px;">
            ${
              report.appLogoUri
                ? `<img src="${report.appLogoUri}" style="width:48px; height:48px; border-radius:12px; margin-right:12px;" />`
                : ""
            }
            <div>
              <h1>${report.name}</h1>
              <div class="subtitle">Informe del tour generado desde YourSevilleTourGuide</div>
            </div>
          </div>

          <h2 style="font-size:16px; margin-bottom:8px;">Paradas visitadas</h2>
          ${stopsHtml || "<p>No hay paradas registradas.</p>"}
        </body>
      </html>
    `;

    // 3) Generar PDF
    const { uri } = await Print.printToFileAsync({ html });

    // 4) Compartir / guardar PDF
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Informe - ${report.name}`,
      });
    }

    return uri; // por si quieres guardarlo o mostrar un mensaje
  } catch (error) {
    console.error("Error generando PDF", error);
    throw error;
  }
}