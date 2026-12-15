use std::io::ErrorKind;
use std::path::Path;

// Nature de l'echec d'un telechargement. Le front en deduit le titre affiche et
// decide s'il faut arreter le lot (Destination).
#[derive(Debug, PartialEq, Clone, Copy, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum DownloadErrorKind {
    Cancelled,
    Destination,
    Link,
    Server,
    Network,
}

#[derive(Debug, serde::Serialize)]
pub struct DownloadError {
    pub kind: DownloadErrorKind,
    pub message: String,
}

impl DownloadError {
    fn new(kind: DownloadErrorKind, message: impl Into<String>) -> Self {
        Self {
            kind,
            message: message.into(),
        }
    }

    pub fn cancelled() -> Self {
        Self::new(DownloadErrorKind::Cancelled, "Téléchargement annulé.")
    }

    pub fn destination(message: impl Into<String>) -> Self {
        Self::new(DownloadErrorKind::Destination, message)
    }

    // Reponse HTTP en erreur du serveur de fichiers. Distinct de http_err : un
    // 403 vient ici du lien, pas de la cle API.
    pub fn from_status(status: u16) -> Self {
        match status {
            401 | 403 => Self::new(
                DownloadErrorKind::Link,
                format!("AllDebrid a refusé l'accès au fichier (HTTP {status}). Le lien a peut-être expiré ou votre adresse IP a changé (VPN). Relancez le téléchargement."),
            ),
            404 | 410 => Self::new(
                DownloadErrorKind::Link,
                format!("Le fichier n'est plus disponible à cette adresse (HTTP {status}). Relancez le téléchargement pour obtenir un nouveau lien."),
            ),
            429 => Self::new(
                DownloadErrorKind::Server,
                "Trop de téléchargements simultanés (HTTP 429). Patientez un peu puis réessayez.",
            ),
            500..=599 => Self::new(
                DownloadErrorKind::Server,
                format!("Le serveur de téléchargement est temporairement indisponible (HTTP {status}). Réessayez plus tard."),
            ),
            _ => Self::new(
                DownloadErrorKind::Server,
                format!("Le serveur de téléchargement a renvoyé une réponse inattendue (HTTP {status})."),
            ),
        }
    }

    pub fn from_network(e: reqwest::Error) -> Self {
        let e = e.without_url();
        eprintln!("[telechargement] erreur reseau : {e:?}");
        let message = if e.is_timeout() {
            "Le serveur de téléchargement ne répond plus (délai dépassé). Réessayez."
        } else if e.is_connect() {
            "Impossible de joindre le serveur de téléchargement. Vérifiez votre connexion."
        } else {
            "La connexion a été coupée pendant le téléchargement. Vérifiez votre connexion puis réessayez."
        };
        Self::new(DownloadErrorKind::Network, message)
    }

    pub fn from_write(dir: &Path, e: std::io::Error) -> Self {
        let dir = dir.display();
        Self::destination(match e.kind() {
            ErrorKind::StorageFull => {
                format!("Le disque est plein : {dir}. Libérez de l'espace ou changez de dossier.")
            }
            ErrorKind::PermissionDenied => {
                format!("L'application n'a pas le droit d'écrire dans {dir}.")
            }
            ErrorKind::NotFound => {
                format!("Le dossier {dir} est introuvable. Le disque a peut-être été débranché.")
            }
            _ => format!("Impossible d'écrire dans {dir} : {e}"),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn status_maps_to_kind_and_keeps_code() {
        for (status, kind) in [
            (403, DownloadErrorKind::Link),
            (404, DownloadErrorKind::Link),
            (429, DownloadErrorKind::Server),
            (503, DownloadErrorKind::Server),
            (418, DownloadErrorKind::Server),
        ] {
            let err = DownloadError::from_status(status);
            assert_eq!(err.kind, kind);
            assert!(err.message.contains(&status.to_string()));
        }
    }

    #[test]
    fn full_disk_is_a_destination_error() {
        let err = DownloadError::from_write(Path::new("/films"), ErrorKind::StorageFull.into());
        assert_eq!(err.kind, DownloadErrorKind::Destination);
        assert!(err.message.contains("plein"));
    }

    #[test]
    fn serialized_shape_matches_frontend() {
        let json = serde_json::to_value(DownloadError::cancelled()).unwrap();
        assert_eq!(json["kind"], "cancelled");
        assert!(json["message"].is_string());
    }
}
