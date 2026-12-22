import type { DebridModal } from "@/lib/debrid";
import { toastNetworkError } from "@/lib/networkError";
import type { SearchResult } from "@/lib/search";
import { sendReleaseToDebrid } from "@/lib/sendRelease";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface UseReleaseSenderOptions {
  getC411Key: () => string;
  getAllDebridKey: () => string;
  onOpenLibrary: () => void;
}

/** Envoi d'un résultat de recherche brute vers AllDebrid. */
export function useReleaseSender({
  getC411Key,
  getAllDebridKey,
  onOpenLibrary,
}: UseReleaseSenderOptions) {
  // Position, dans la liste affichée, du résultat en cours d'envoi.
  const [sendingIndex, setSendingIndex] = useState<number | null>(null);
  const [libraryIndex, setLibraryIndex] = useState<number | null>(null);
  const [debridModal, setDebridModal] = useState<DebridModal | null>(null);

  useEffect(() => {
    if (!debridModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDebridModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [debridModal]);

  async function send(result: SearchResult, index: number, addToLibrary = false) {
    if (sendingIndex !== null || libraryIndex !== null) return;
    if (!getAllDebridKey()) {
      toast.error("Clé AllDebrid manquante. Configurez-la dans les paramètres.");
      return;
    }

    if (!result.magnet && !result.guid) {
      toast.error("GUID du torrent introuvable.");
      return;
    }

    const setBusy = addToLibrary ? setLibraryIndex : setSendingIndex;
    setBusy(index);
    try {
      const sent = await sendReleaseToDebrid(
        {
          infoHash: result.guid,
          title: result.title,
          magnet: result.magnet,
          provider: result.magnet ? "nyaa" : "c411",
          category: result.category,
          size: result.size,
        },
        getAllDebridKey(),
        getC411Key(),
      );

      const pending = sent.ready ? "" : " (en cours de débridage)";
      if (addToLibrary) {
        toast.success(`Ajouté à la bibliothèque : ${sent.name}${pending}`, {
          action: { label: "Voir", onClick: onOpenLibrary },
        });
      } else if (sent.ready) {
        setDebridModal({ torrentName: sent.name, files: sent.files });
      } else {
        toast.success(`Envoyé vers AllDebrid : ${sent.name}${pending}`);
      }
    } catch (err) {
      toastNetworkError(err, () => send(result, index, addToLibrary));
    } finally {
      setBusy(null);
    }
  }

  return {
    sendingIndex,
    libraryIndex,
    debridModal,
    closeDebridModal: () => setDebridModal(null),
    send,
  };
}
