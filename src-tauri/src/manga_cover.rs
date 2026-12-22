use std::path::Path;
use tauri::http::{header, Request, Response, StatusCode};
use tauri::{Manager, Runtime, UriSchemeContext, UriSchemeResponder};

use crate::{http_client, percent_decode, API_TIMEOUT};

/// Relais des jaquettes MangaDex : `manga-cover://localhost/<oeuvre>/<fichier>`.
///
/// MangaDex refuse le hotlinking : une balise <img> pointant chez eux recoit une
/// page de verification au lieu de l'image. Leur documentation demande aux apps
/// tierces de relayer les requetes, avec un User-Agent honnete.
pub const SCHEME: &str = "manga-cover";

const COVERS: &str = "https://uploads.mangadex.org/covers";
const USER_AGENT: &str = "xingxing-debrid";

// Le chemin sert a la fois d'URL distante et de chemin de cache : seuls un id
// d'oeuvre et un nom de fichier simples passent.
fn parse_path(path: &str) -> Option<(String, String)> {
    let decoded = percent_decode(path.trim_start_matches('/'));
    let (manga, file) = decoded.split_once('/')?;
    let manga_ok = !manga.is_empty() && manga.chars().all(|c| c.is_ascii_hexdigit() || c == '-');
    let file_ok = file.starts_with(|c: char| c.is_ascii_alphanumeric())
        && file
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '.');
    (manga_ok && file_ok && content_type(file).is_some())
        .then(|| (manga.to_string(), file.to_string()))
}

fn content_type(file: &str) -> Option<&'static str> {
    match file.rsplit_once('.')?.1.to_ascii_lowercase().as_str() {
        "jpg" | "jpeg" => Some("image/jpeg"),
        "png" => Some("image/png"),
        "gif" => Some("image/gif"),
        "webp" => Some("image/webp"),
        _ => None,
    }
}

async fn download(manga: &str, file: &str) -> Option<Vec<u8>> {
    let res = http_client()
        .get(format!("{COVERS}/{manga}/{file}"))
        .header(header::USER_AGENT, USER_AGENT)
        .timeout(API_TIMEOUT)
        .send()
        .await
        .ok()?;
    // Une page HTML servie en 200 ne doit jamais finir dans le cache.
    let is_image = res
        .headers()
        .get(header::CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .is_some_and(|v| v.starts_with("image/"));
    if !res.status().is_success() || !is_image {
        return None;
    }
    Some(res.bytes().await.ok()?.to_vec())
}

// Ecriture puis renommage : une lecture concurrente ne voit jamais un fichier
// partiel. Le cache est facultatif, un echec d'ecriture est sans consequence.
fn write_cache(path: &Path, bytes: &[u8]) {
    static SEQ: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
    let Some(dir) = path.parent() else { return };
    let seq = SEQ.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    let tmp = dir.join(format!("{seq}.tmp"));
    let _ = std::fs::create_dir_all(dir)
        .and_then(|_| std::fs::write(&tmp, bytes))
        .and_then(|_| std::fs::rename(&tmp, path));
}

fn failure(status: StatusCode) -> Response<Vec<u8>> {
    let mut res = Response::new(Vec::new());
    *res.status_mut() = status;
    res
}

pub fn handle<R: Runtime>(
    ctx: UriSchemeContext<'_, R>,
    request: Request<Vec<u8>>,
    responder: UriSchemeResponder,
) {
    let Some((manga, file)) = parse_path(request.uri().path()) else {
        return responder.respond(failure(StatusCode::BAD_REQUEST));
    };
    let cache_dir = ctx.app_handle().path().app_cache_dir().ok();

    tauri::async_runtime::spawn(async move {
        let cached = cache_dir.map(|d| d.join("manga-covers").join(&manga).join(&file));
        let hit = cached.as_ref().and_then(|p| std::fs::read(p).ok());
        let bytes = match hit {
            Some(bytes) => bytes,
            None => {
                let Some(bytes) = download(&manga, &file).await else {
                    return responder.respond(failure(StatusCode::BAD_GATEWAY));
                };
                if let Some(path) = &cached {
                    write_cache(path, &bytes);
                }
                bytes
            }
        };
        let mut res = Response::new(bytes);
        if let Some(mime) = content_type(&file) {
            res.headers_mut()
                .insert(header::CONTENT_TYPE, header::HeaderValue::from_static(mime));
        }
        responder.respond(res);
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    const MANGA: &str = "f64f7752-f0b5-4a21-913c-e8b077e0b8b2";

    #[test]
    fn accepts_encoded_and_plain_paths() {
        let expected = Some((MANGA.to_string(), "b7a6-0370.png.256.jpg".to_string()));
        assert_eq!(
            parse_path(&format!("/{MANGA}%2Fb7a6-0370.png.256.jpg")),
            expected
        );
        assert_eq!(
            parse_path(&format!("/{MANGA}/b7a6-0370.png.256.jpg")),
            expected
        );
    }

    #[test]
    fn rejects_anything_else() {
        for path in [
            "/",
            "/cover.jpg",
            "/../cover.jpg",
            "/%2E%2E%2Fcover.jpg",
            "/abc/../cover.jpg",
            "/abc/%2E%2E%2Fcover.jpg",
            "/abc/sub/cover.jpg",
            "/abc/sub%5Ccover.jpg",
            "/abc/.jpg",
            "/abc/cover.jpg?x=1.jpg",
            "/abc/cover.html",
            "/abc/cover",
        ] {
            assert_eq!(parse_path(path), None, "{path}");
        }
    }

    #[test]
    fn cache_write_is_readable_and_leaves_no_temp_file() {
        let dir = std::env::temp_dir().join(format!("manga-cover-test-{}", std::process::id()));
        let path = dir.join("abc").join("cover.jpg");
        write_cache(&path, b"image");
        assert_eq!(std::fs::read(&path).unwrap(), b"image");
        assert_eq!(std::fs::read_dir(dir.join("abc")).unwrap().count(), 1);
        let _ = std::fs::remove_dir_all(&dir);
    }
}
