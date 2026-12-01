fn main() {
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&["echo_note", "complete_smoke"])
    )).expect("build context");
}
