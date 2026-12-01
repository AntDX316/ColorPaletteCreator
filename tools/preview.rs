mod assets;
use std::{error::Error, fs};
use tiny_http::{Header, Response, Server, StatusCode};

fn main() -> Result<(), Box<dyn Error + Send + Sync>> {
    let address = "127.0.0.1:4173";
    let server = Server::http(address)?;
    println!("http://{address}");
    for request in server.incoming_requests() {
        let path = request.url().split('?').next().unwrap_or("/");
        let name = if path == "/" {
            "index.html"
        } else {
            path.strip_prefix('/').unwrap_or("")
        };
        if !assets::FILES.contains(&name) {
            let _ = request.respond(Response::empty(StatusCode(404)));
            continue;
        }
        let Ok(bytes) = fs::read(name) else {
            let _ = request.respond(Response::empty(StatusCode(404)));
            continue;
        };
        let mime = match name.rsplit('.').next() {
            Some("html") => "text/html",
            Some("js") => "text/javascript",
            Some("css") => "text/css",
            Some("wasm") => "application/wasm",
            _ => "application/octet-stream",
        };
        let header = Header::from_bytes("Content-Type", mime).expect("static MIME type");
        let _ = request.respond(Response::from_data(bytes).with_header(header));
    }
    Ok(())
}
