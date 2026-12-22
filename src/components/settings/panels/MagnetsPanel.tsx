import { Magnet } from "lucide-react";
import { setAppPref } from "@/lib/appPrefs";
import { useAppPrefs } from "@/lib/useAppPrefs";
import { SettingsPanel } from "../SettingsPanel";
import { FieldTitle, PanelDivider, SettingRow, Toggle } from "../controls";

export function MagnetsPanel() {
  const prefs = useAppPrefs();

  return (
    <SettingsPanel
      icon={Magnet}
      title="Magnets et fichiers"
      subtitle="Filtrage des fichiers .nfo et suppression."
    >
      <FieldTitle
        title="Fichiers .nfo"
        hint="Un fichier .nfo est un petit fichier texte ajouté par les teams de release pour décrire le contenu (qualité, langue, source). Il n'est pas nécessaire pour regarder vos films et séries."
      />

      <div className="space-y-3">
        <SettingRow
          title="Ne pas afficher les fichiers .nfo"
          description="Les masque dans la liste des fichiers d'un magnet."
        >
          <Toggle checked={prefs.hideNfoFiles} onChange={(v) => setAppPref("hideNfoFiles", v)} />
        </SettingRow>

        <SettingRow
          title="Ne pas télécharger les fichiers .nfo"
          description={'Les exclut des téléchargements groupés ("Tout télécharger").'}
        >
          <Toggle
            checked={prefs.skipNfoDownload}
            onChange={(v) => setAppPref("skipNfoDownload", v)}
          />
        </SettingRow>
      </div>

      <PanelDivider />

      <FieldTitle
        title="Suppression"
        hint="Une fenêtre de confirmation s'affiche avant de retirer un magnet de votre compte AllDebrid."
      />

      <SettingRow
        title="Confirmer avant suppression"
        description="Désactivez pour supprimer immédiatement, sans fenêtre de confirmation."
      >
        <Toggle checked={prefs.confirmDelete} onChange={(v) => setAppPref("confirmDelete", v)} />
      </SettingRow>
    </SettingsPanel>
  );
}
