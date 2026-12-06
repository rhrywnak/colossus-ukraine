//! Health: the routes Ansible and the page call to see that the backend is up.

use axum::body::Body;
use axum::http::{Request, StatusCode};
use colossus_ukraine_backend::config::Config;
use colossus_ukraine_backend::router;
use http_body_util::BodyExt;
use tower::ServiceExt;

fn config() -> Config {
    Config::from_lookup(|_| None).expect("defaults are valid")
}

async fn get(path: &str) -> (StatusCode, Vec<u8>) {
    let request = Request::get(path).body(Body::empty()).expect("request");
    let response = router(config()).oneshot(request).await.expect("response");
    let status = response.status();
    let body = response
        .into_body()
        .collect()
        .await
        .expect("body")
        .to_bytes()
        .to_vec();
    (status, body)
}

#[tokio::test]
async fn liveness_answers_ok() {
    let (status, body) = get("/health").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body, b"ok");
}

#[tokio::test]
async fn status_names_the_release() {
    let (status, body) = get("/api/health").await;
    assert_eq!(status, StatusCode::OK);
    let json: serde_json::Value = serde_json::from_slice(&body).expect("json");
    assert_eq!(json["status"], "ok");
    assert_eq!(json["version"], env!("CARGO_PKG_VERSION"));
}

#[test]
fn a_bad_bind_address_names_the_setting() {
    let error = Config::from_lookup(|name| (name == "UKRAINE_BIND_ADDR").then(|| "nowhere".into()))
        .expect_err("refused");
    assert!(error.to_string().contains("UKRAINE_BIND_ADDR"));
}
