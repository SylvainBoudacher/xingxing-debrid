import { Library } from "lucide-react";
import { setAppPref } from "@/lib/appPrefs";
import { useAppPrefs } from "@/lib/useAppPrefs";
import { SettingsPanel } from "../SettingsPanel";
import { FieldTitle, SettingRow, Toggle } from "../controls";

export function LibraryPanel() {
  const { autoWatchOnPlay } = useAppPrefs();

  return (
    <SettingsPanel
      icon={Library}
      title="Bibliothèque"
      subtitle="Marquage automatique des contenus vus."
    >
      <FieldTitle
        title="Marquage automatique"
        hint="Lorsque vous lancez un film ou un épisode depuis VLC, l'entrée peut être automatiquement cochée comme visionnée."
      />

      <SettingRow
        title="Marquer comme vu à la lecture"
        description="Coche l'épisode ou le film dès que vous cliquez sur le bouton VLC."
      >
        <Toggle checked={autoWatchOnPlay} onChange={(v) => setAppPref("autoWatchOnPlay", v)} />
      </SettingRow>
    </SettingsPanel>
  );
}
