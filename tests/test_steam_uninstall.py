"""Steam uninstall simulation; no real Steam commands or user files touched."""
import asyncio
import shutil
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

sys.modules.setdefault("decky", types.ModuleType("decky"))
from cleanup import CleanupError
from main import Plugin
from manual_saves import select_manual_save_folder
import steam_uninstall


class SteamUninstallTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.apps = self.home / ".local/share/Steam/steamapps"
        self.library = str(self.apps.parent)
        self.cache = self.home / "settings/known_titles.json"
        self.appid = "654321"
        self.prefix = self.apps / "compatdata" / self.appid
        self.shader = self.apps / "shadercache" / self.appid
        self.install = self.apps / "common" / "Example"
        self.manifest = self.apps / f"appmanifest_{self.appid}.acf"
        self.save = self.prefix / "pfx/drive_c/users/steamuser/Documents/Example/saves/slot.sav"
        self.save.parent.mkdir(parents=True)
        self.save.write_bytes(b"important")
        self.shader.mkdir(parents=True)
        (self.shader / "cache").write_bytes(b"shader")
        self.install.mkdir(parents=True)
        (self.install / "game.exe").write_bytes(b"game")
        self.manifest.write_text('"AppState" { "appid" "654321" "name" "Example" "StateFlags" "4" "installdir" "Example" }')
        select_manual_save_folder(self.cache, self.library, self.appid, self.prefix,
                                  "users/steamuser/Documents/Example/saves")
        rules = patch("saves._load_rules", return_value={"schema": 1, "by_steam_id": {}, "by_name": {}})
        rules.start()
        self.addCleanup(rules.stop)

    def plan(self):
        return steam_uninstall.prepare(self.home, self.cache, self.library, self.appid)

    def native_removed(self):
        self.manifest.unlink()
        shutil.rmtree(self.install)

    def finish(self, plan):
        return steam_uninstall.finish(self.home, self.cache, plan)

    def test_backup_before_any_uninstall_and_cancel_does_not_clean(self):
        plan = self.plan()
        self.assertTrue(self.install.exists())
        self.assertTrue(self.manifest.exists())
        self.assertEqual(self.save.read_bytes(), b"important")
        self.assertFalse(self.finish(plan)["done"])
        self.assertTrue(self.shader.exists())
        self.assertTrue(Path(plan["snapshot"]["backup_folder"], plan["snapshot"]["id"], "files", self.save.relative_to(self.prefix)).is_file())

    def test_confirmed_steam_removal_cleans_exact_targets(self):
        plan = self.plan()
        other = self.apps / "compatdata/999"
        other.mkdir()
        (other / "keep").write_text("safe")
        self.native_removed()
        result = self.finish(plan)
        self.assertTrue(result["done"])
        self.assertEqual(result["removed_kinds"], ["prefix", "shader"])
        self.assertFalse(self.prefix.exists())
        self.assertFalse(self.shader.exists())
        self.assertEqual((other / "keep").read_text(), "safe")

    def test_steam_already_removed_prefix_and_shader(self):
        plan = self.plan()
        self.native_removed()
        shutil.rmtree(self.prefix)
        shutil.rmtree(self.shader)
        result = self.finish(plan)
        self.assertTrue(result["done"])
        self.assertEqual(result["already_removed"], ["prefix", "shader"])
        self.assertEqual(result["bytes"], 0)

    def test_manifest_removed_but_installation_exists(self):
        plan = self.plan()
        self.manifest.unlink()
        self.assertFalse(self.finish(plan)["done"])
        self.assertTrue(self.prefix.exists())
        self.assertTrue(self.shader.exists())

    def test_backup_error_never_prepares_uninstall(self):
        with patch("steam_uninstall.create_backup", side_effect=ValueError("Backup failed")):
            with self.assertRaisesRegex(ValueError, "Backup failed"):
                self.plan()
        self.assertTrue(self.manifest.exists())
        self.assertTrue(self.save.exists())

    def test_corrupt_backup_stops_cleanup(self):
        plan = self.plan()
        self.native_removed()
        archive = Path(plan["snapshot"]["backup_folder"], plan["snapshot"]["id"], "files", self.save.relative_to(self.prefix))
        archive.write_bytes(b"corrupted")
        with self.assertRaisesRegex(CleanupError, "checksum"):
            self.finish(plan)
        self.assertTrue(self.prefix.exists())
        self.assertTrue(self.shader.exists())

    def test_recreated_folder_refused(self):
        plan = self.plan()
        self.native_removed()
        self.shader.rename(self.shader.with_name("old"))
        self.shader.mkdir()
        with self.assertRaisesRegex(CleanupError, "changed"):
            self.finish(plan)
        self.assertTrue(self.prefix.exists())

    def test_new_app_manifest_refused(self):
        plan = self.plan()
        self.native_removed()
        self.manifest.write_text('"AppState" { "appid" "654321" }')
        self.assertFalse(self.finish(plan)["done"])
        self.assertTrue(self.prefix.exists())

    def test_offline_library_after_uninstall(self):
        plan = self.plan()
        self.native_removed()
        (self.apps / "libraryfolders.vdf").write_text('"libraryfolders" { "1" { "path" "/unavailable/microSD" } }')
        with self.assertRaisesRegex(CleanupError, "offline"):
            self.finish(plan)
        self.assertTrue(self.prefix.exists())

    def test_manifest_change_during_backup(self):
        original = steam_uninstall.create_backup
        def changing(*args):
            result = original(*args)
            self.manifest.write_text(self.manifest.read_text() + "\n")
            return result
        with patch("steam_uninstall.create_backup", side_effect=changing):
            with self.assertRaisesRegex(CleanupError, "changed"):
                self.plan()
        self.assertTrue(self.install.exists())

    def test_missing_backup_after_uninstall(self):
        plan = self.plan()
        self.native_removed()
        shutil.rmtree(Path(plan["snapshot"]["backup_folder"], plan["snapshot"]["id"]))
        with self.assertRaisesRegex(ValueError, "Backup unavailable"):
            self.finish(plan)
        self.assertTrue(self.shader.exists())
        self.assertTrue(self.prefix.exists())

    def test_running_game_refused(self):
        with patch("steam_uninstall._running_app_or_prefix", return_value=True):
            with self.assertRaisesRegex(CleanupError, "Close"):
                self.plan()

    def test_wrong_library_or_manifest_state_refused(self):
        self.manifest.write_text('"AppState" { "appid" "654321" "name" "Example" "StateFlags" "2" "installdir" "Example" }')
        with self.assertRaisesRegex(CleanupError, "fully installed"):
            self.plan()

    def test_token_cancel_and_one_use(self):
        plugin = Plugin()
        plugin.home, plugin.cache_path, plugin.lock = self.home, self.cache, asyncio.Lock()
        plugin.pending_uninstall = None
        async def run():
            refused = await plugin.prepare_steam_uninstall(self.library, self.appid, "wrong")
            self.assertFalse(refused["ok"])
            plan = await plugin.prepare_steam_uninstall(self.library, self.appid, "UNINSTALL_AND_CLEANUP")
            self.assertTrue(plan["ok"], plan)
            p = await plugin.pending_steam_uninstall()
            self.assertEqual(p["token"], plan["token"])
            self.assertFalse((await plugin.finish_steam_uninstall("wrong"))["ok"])
            await plugin.cancel_steam_uninstall(plan["token"])
            self.assertFalse((await plugin.finish_steam_uninstall(plan["token"]))["ok"])
            self.assertTrue(self.prefix.exists())
            plan = await plugin.prepare_steam_uninstall(self.library, self.appid, "UNINSTALL_AND_CLEANUP")
            self.native_removed()
            result = await plugin.finish_steam_uninstall(plan["token"])
            self.assertTrue(result.get("done"), result)
            self.assertFalse((await plugin.finish_steam_uninstall(plan["token"]))["ok"])
        asyncio.run(run())
