import { networkErrorMessage } from "@/lib/networkError";

/** "unknown" : erreur sans type (débridage, commande Rust renvoyant un texte). */
export type DownloadErrorKind =
  "cancelled" | "destination" | "link" | "server" | "network" | "unknown";

export interface DownloadError {
  kind: DownloadErrorKind;
  message: string;
}

export const DOWNLOAD_ERROR_TITLES: Record<DownloadErrorKind, string> = {
  cancelled: "Téléchargement annulé",
  destination: "Enregistrement impossible",
  link: "Lien expiré ou refusé",
  server: "Erreur du serveur",
  network: "Problème de connexion",
  unknown: "Échec du téléchargement",
};

// La commande Rust download_to_dir rejette avec { kind, message } ; le reste
// (autres commandes, erreurs JS) est ramené à la même forme.
export function toDownloadError(err: unknown): DownloadError {
  if (typeof err === "object" && err !== null && "kind" in err && !(err instanceof Error)) {
    return err as DownloadError;
  }
  return { kind: "unknown", message: networkErrorMessage(err) };
}
