"""Configure only a fresh disposable CLI project's Auth test settings."""
import pathlib
import re
import sys
import tomllib

def configure(text):
    for section, keys in (("auth.mfa.totp", ("enroll_enabled", "verify_enabled")),
                          ("auth.email", ("enable_confirmations",))):
        match = re.search(r"(?ms)^\[" + re.escape(section) + r"\][ \t]*\n(.*?)(?=^\[|\Z)", text)
        assert match, "Missing pinned CLI configuration section: " + section
        body = match.group(1)
        for key in keys:
            body, count = re.subn(r"(?m)^" + key + r"[ \t]*=[ \t]*(?:false|true)[ \t]*$", key + " = true", body)
            assert count == 1, "Unexpected config key: " + key
        text = text[:match.start(1)] + body + text[match.end(1):]
    cfg = tomllib.loads(text)
    assert cfg["auth"]["mfa"]["totp"]["enroll_enabled"]
    assert cfg["auth"]["mfa"]["totp"]["verify_enabled"]
    assert cfg["auth"]["email"]["enable_confirmations"]
    return text

if __name__ == "__main__":
    assert len(sys.argv) == 2
    p = pathlib.Path(sys.argv[1]).resolve(strict=True)
    assert p.name == "config.toml" and p.parent.name == "supabase"
    assert p.parent.parent.name.startswith("academy-supabase.")
    p.write_text(configure(p.read_text()))
