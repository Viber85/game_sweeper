import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import artwork
import steamgriddb

IMAGE=b"\xff\xd8\xff"+b"test"
class ArtworkTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.home=Path(self.tmp.name)
        self.steam=self.home/".local/share/Steam"
        self.settings=self.home/"settings"
        self.service=artwork.Artwork(self.home,self.settings)
        self.steam.mkdir(parents=True)
    def test_custom_artwork_precedes_download(self):
        grid=self.steam/"userdata/12/config/grid"
        grid.mkdir(parents=True)
        (grid/"3456789012.png").write_bytes(b"\x89PNG\r\n\x1a\n"+b"test")
        with patch("artwork.download",side_effect=AssertionError("network")):
            r=self.service.get("3456789012","Nonsteam","non_steam","header")
        self.assertEqual(r["source"],"steam-local")
        self.assertTrue(r["url"].startswith("data:image/png;"))
    def test_hashed_local_hero(self):
        folder=self.steam/"appcache/librarycache/10"/("a"*40)
        folder.mkdir(parents=True)
        (folder/"library_hero.jpg").write_bytes(IMAGE)
        self.assertEqual(self.service.get("10","Game","steam","hero")["source"],"steam-local")
    def test_download_cached_and_clear_isolated(self):
        with patch("artwork.download",return_value=IMAGE) as download:
            self.assertEqual(self.service.get("10","Game","steam","header")["source"],"steam-cdn")
            self.assertEqual(self.service.get("10","Game","steam","header")["source"],"cache")
            self.assertEqual(download.call_count,1)
        unrelated=self.service.cache/"unrelated.txt"
        unrelated.write_text("keep")
        self.service.clear()
        self.assertTrue(unrelated.exists())
        self.assertEqual(self.service.status()["cache_bytes"],0)
    def test_unknown_does_not_hit_steam_cdn(self):
        with patch("artwork.download",side_effect=AssertionError("network")):
            self.assertIsNone(self.service.get("12","Unknown game (12)","unknown","header")["url"])
    def test_disabled_and_bad_id(self):
        self.service.set_enabled(False)
        with patch("artwork.local_art",side_effect=AssertionError("disabled")):
            self.assertIsNone(self.service.get("10","Game","steam","header")["url"])
            self.assertIsNone(self.service.get("../secret","Game","steam","header")["url"])
        self.assertFalse(artwork.Artwork(self.home,self.settings).status()["enabled"])
    def test_key_never_returned_and_nonsteam_fallback(self):
        key="a"*32
        with patch("steamgriddb.verify"):
            self.assertTrue(self.service.set_key(key)["has_key"])
        self.assertNotIn(key,str(self.service.status()))
        with patch("steamgriddb.lookup",return_value=["https://cdn.steamgriddb.com/image.png"]),patch("artwork.download",return_value=IMAGE):
            self.assertEqual(self.service.get("3456789012","Game","non_steam","header")["source"],"steamgriddb")
        self.service.set_key("")
        self.assertFalse(self.service.status()["has_key"])
    def test_local_symlink_rejected(self):
        cache=self.steam/"appcache/librarycache"
        cache.mkdir(parents=True)
        secret=self.home/"outside.jpg"
        secret.write_bytes(IMAGE)
        (cache/"10_header.jpg").symlink_to(secret)
        self.assertIsNone(artwork.local_art(self.home,"10","header"))
    def test_cache_cap(self):
        with patch("artwork.MAX_CACHE",len(IMAGE)+1),patch("artwork.download",return_value=IMAGE):
            self.service.get("10","One","steam","header")
            self.service.get("11","Two","steam","header")
        self.assertLessEqual(self.service.status()["cache_bytes"],len(IMAGE)+1)
    def test_exact_and_ambiguous_title(self):
        rows={"data":[{"name":"Game 2","id":2},{"name":"Game","id":1}]}
        self.assertEqual(steamgriddb.choose_game("Game",rows),1)
        rows["data"].append({"name":"Game","id":3})
        self.assertIsNone(steamgriddb.choose_game("Game",rows))
        self.assertFalse(artwork.allowed_image_url("https://evil.example/image.png"))
        self.assertFalse(artwork.allowed_image_url("https://cdn.steamgriddb.com.evil.example/image.png"))

if __name__=="__main__":
    unittest.main()
