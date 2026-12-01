use serde::{Deserialize, Serialize};
#[derive(Debug, Serialize, Deserialize, PartialEq)]
#[serde(deny_unknown_fields)]
struct Note { id: String, title: String }

fn validate_note(note: Note) -> Result<Note, String> {
    if note.id.is_empty() || note.id.len() > 40 ||
        !note.id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-') ||
        note.title.trim().is_empty() || note.title.chars().count() > 120 {
        return Err("invalid note".into());
    }
    Ok(note)
}
#[tauri::command]
fn echo_note(note: Note) -> Result<Note, String> { validate_note(note) }
#[tauri::command]
fn complete_smoke() {
    println!("ACADEMY_TAURI_BRIDGE_SMOKE");
}
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![echo_note, complete_smoke])
        .run(tauri::generate_context!())
        .expect("native fixture runtime");
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn valid_and_invalid_dto() {
        assert!(validate_note(Note{id:"fixture-1".into(),title:"Note".into()}).is_ok());
        for id in ["", "../escape", "/absolute", "bad id"] {
            assert!(validate_note(Note{id:id.into(),title:"Note".into()}).is_err());
        }
        assert!(validate_note(Note{id:"one".into(),title:"x".repeat(121)}).is_err());
    }
    #[test]
    fn serde_rejects_unknown_fields_and_wrong_types() {
        assert!(serde_json::from_str::<Note>(r#"{"id":"one","title":"Note","admin":true}"#).is_err());
        assert!(serde_json::from_str::<Note>(r#"{"id":1,"title":"Note"}"#).is_err());
    }
}
