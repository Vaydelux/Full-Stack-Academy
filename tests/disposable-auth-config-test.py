import pathlib
import runpy
import unittest
configure = runpy.run_path(str(pathlib.Path(__file__).resolve().parents[1] / "scripts/configure-disposable-auth.py"))["configure"]
class AuthConfigTest(unittest.TestCase):
    def test_settings_and_unchanged_sections(self):
        source = "[auth.email]\nenable_confirmations = false\n[auth.mfa.totp]\nenroll_enabled = false\nverify_enabled = false\n[db]\nport = 54322\n"
        result = configure(source)
        self.assertEqual(result.count(" = true"), 3)
        self.assertIn("[db]\nport = 54322\n", result)
        self.assertEqual(configure(result), result)
    def test_missing_section_fails(self):
        with self.assertRaises(AssertionError):
            configure("[auth.email]\nenable_confirmations = false\n")
if __name__ == "__main__":
    unittest.main()
