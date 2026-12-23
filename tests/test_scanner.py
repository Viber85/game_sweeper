"""Run with python -m unittest discover -s tests -v."""
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

from scanner import discover_libraries, scan, directory_bytes, storage_kind


class ScannerTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.home = Path(self.tmp.name) / "home"
        self.steam = self.home / ".local/share/Steam"
        self.apps = self.steam / "steamapps"
        self.apps.mkdir(parents=True)
        self.cache = self.home / "gamesweep/known_titles.json"

    def test_installed_and_candidate_and_cache(self):
        (self.apps / "appmanifest_1091500.acf").write_text(
            '"AppState" { "appid" "1091500" "name" "Cyberpunk 2077" }')
        prefix = self.apps / "compatdata/1091500/pfx"
        prefix.mkdir(parents=True)
        (prefix / "dummy").write_bytes(b"x" * 15)
        other = self.apps / "shadercache/123456"
        other.mkdir(parents=True)
        (other / "cache").write_bytes(b"y" * 37)
        result = scan(self.home, self.cache)
        self.assertEqual(len(result["disks"]), 1)
        self.assertEqual(result["disks"][0]["library"], str(self.steam))
        self.assertGreater(result["disks"][0]["total"], 0)
        by_id = {row["id"]: row for row in result["entries"]}
        self.assertEqual(by_id["1091500"]["status"], "installed")
        self.assertEqual(by_id["1091500"]["name"], "Cyberpunk 2077")
        self.assertEqual(by_id["1091500"]["bytes"], 15)
        self.assertEqual(by_id["123456"]["status"], "candidate")
        self.assertEqual(by_id["123456"]["bytes"], 37)
        (self.apps / "appmanifest_1091500.acf").unlink()
        new = scan(self.home, self.cache)
        self.assertEqual(
            next(x for x in new["entries"] if x["id"] == "1091500")["name"],
            "Cyberpunk 2077")

    def test_storage_labels_do_not_guess_sd_from_mount_name(self):
        with patch("scanner.Path.resolve", side_effect=OSError("unavailable")):
            self.assertEqual(storage_kind(Path("/run/media/deck/card/steamapps"), 1), "removable")
            self.assertEqual(storage_kind(self.apps, 1), "internal")

    def test_storage_labels_use_real_block_device(self):
        with patch("scanner.Path.resolve", return_value=Path("/sys/devices/pci/nvme/nvme0n1/nvme0n1p2")):
            self.assertEqual(storage_kind(self.apps, 1), "ssd")
            self.assertEqual(storage_kind(Path("/run/media/deck/drive/steamapps"), 1), "removable")
        with patch("scanner.Path.resolve", return_value=Path("/sys/devices/mmc_host/mmcblk0/mmcblk0p1")):
            self.assertEqual(storage_kind(Path("/run/media/deck/card/steamapps"), 1), "microsd")
            self.assertEqual(storage_kind(self.apps, 1), "internal")

    def test_external_library_unavailable_prevents_candidate(self):
        (self.apps / "libraryfolders.vdf").write_text(
            '"libraryfolders" { "1" { "path" "/missing/extra-library" } }')
        (self.apps / "compatdata/3000").mkdir(parents=True)
        result = scan(self.home, self.cache)
        self.assertEqual(result["entries"][0]["status"], "review")
        self.assertTrue(result["missing_libraries"])

    def test_do_not_follow_symlink(self):
        outside = Path(self.tmp.name) / "outside"
        outside.mkdir()
        (outside / "large").write_bytes(b"a" * 1000)
        folder = self.apps / "compatdata/1234"
        folder.mkdir(parents=True)
        (folder / "link").symlink_to(outside, target_is_directory=True)
        result = scan(self.home, self.cache)
        self.assertEqual(result["entries"][0]["bytes"], 0)

    def test_nonsteam_like_id_is_review(self):
        (self.apps / "compatdata/3456789012").mkdir(parents=True)
        result = scan(self.home, self.cache)
        self.assertEqual(result["entries"][0]["status"], "review")

    def test_targeted_scan_measures_only_selected_game(self):
        for appid in ("123", "456"):
            for category in ("compatdata", "shadercache"):
                folder = self.apps / category / appid
                folder.mkdir(parents=True)
                (folder / "data").write_bytes(b"x" * 10)
        with patch("scanner.directory_bytes", wraps=directory_bytes) as measured:
            result = scan(self.home, self.cache, selection=(str(self.steam), "123"))
            self.assertEqual([row["id"] for row in result["entries"]], ["123"])
            self.assertEqual(result["entries"][0]["bytes"], 20)
            self.assertEqual(measured.call_count, 2)
            self.assertTrue(all(call.args[0].name == "123" for call in measured.call_args_list))
        with patch("scanner.directory_bytes", side_effect=AssertionError("Unexpected size walk")):
            result = scan(self.home, self.cache, selection=(str(self.steam), "123"), measure=False)
            self.assertEqual(result["entries"][0]["prefix_path"], str(self.apps / "compatdata/123"))
            self.assertEqual(result["entries"][0]["bytes"], 0)

    def test_targeted_scan_preserves_global_classification(self):
        other = Path(self.tmp.name) / "external"
        (other / "steamapps").mkdir(parents=True)
        (self.apps / "libraryfolders.vdf").write_text('"libraryfolders" { "1" { "path" "' + str(other) + '" } }')
        manifest = other / "steamapps/appmanifest_123.acf"
        manifest.write_text('"AppState" { "appid" "123" "name" "Other library" }')
        (self.apps / "compatdata/123").mkdir(parents=True)
        first = scan(self.home, self.cache, selection=(str(self.steam), "123"), measure=False)
        self.assertEqual(first["entries"][0]["status"], "installed")
        manifest.unlink()
        second = scan(self.home, self.cache, selection=(str(self.steam), "123"), measure=False)
        self.assertEqual(second["entries"][0]["status"], "candidate")
        (other / "steamapps").rmdir()
        third = scan(self.home, self.cache, selection=(str(self.steam), "123"), measure=False)
        self.assertTrue(third["missing_libraries"])
        self.assertEqual(third["entries"][0]["status"], "review")

    def test_linked_category_is_not_scanned(self):
        outside = Path(self.tmp.name) / "outside"
        (outside / "123").mkdir(parents=True)
        (self.apps / "compatdata").symlink_to(outside, target_is_directory=True)
        result = scan(self.home, self.cache)
        self.assertEqual(result["entries"], [])

    def test_missing_steam_returns_empty(self):
        libraries, missing = discover_libraries(self.home / "other")
        self.assertEqual(libraries, [])
        self.assertEqual(missing, [])


if __name__ == "__main__":
    unittest.main()
