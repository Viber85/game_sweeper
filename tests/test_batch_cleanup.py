import asyncio
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import sys
import types
sys.modules.setdefault("decky",types.ModuleType("decky"))
from batch_cleanup import prepare_batch,execute_game,CONFIRM,INSTALLED_CONFIRM
from cleanup import CleanupError
from saves import SaveError
from main import Plugin

class BatchTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.home=Path(self.tmp.name)
        self.apps=self.home/".local/share/Steam/steamapps"
        self.apps.mkdir(parents=True)
        self.library=str(self.apps.parent)
        self.cache=self.home/"settings/known_titles.json"
    def game(self,appid,installed=False):
        prefix=self.apps/"compatdata"/appid
        shader=self.apps/"shadercache"/appid
        prefix.mkdir(parents=True);shader.mkdir(parents=True)
        (prefix/"file").write_bytes(b"p"*13);(shader/"file").write_bytes(b"s"*7)
        if installed:
            (self.apps/("appmanifest_"+appid+".acf")).write_text('"AppState" { "appid" "'+appid+'" "name" "Game" }')
        return prefix,shader
    def select(self,*ids):
        return [{"appid":i,"library":self.library} for i in ids]
    def test_preview_and_shader_only(self):
        p,s=self.game("111")
        other,_=self.game("222")
        plan=prepare_batch(self.home,self.cache,self.select("111"),"shader",False,True)
        self.assertEqual(plan["rows"][0]["shader_bytes"],7)
        self.assertEqual(plan["rows"][0]["prefix_bytes"],0)
        with patch("batch_cleanup.create_backup",side_effect=AssertionError("shader backup")):
            r=execute_game(self.home,self.cache,plan["plans"][0],True)
        self.assertEqual(r["state"],"completed")
        self.assertTrue(p.exists());self.assertFalse(s.exists());self.assertTrue(other.exists())
    def test_backup_failure_skips_both(self):
        p,s=self.game("111")
        plan=prepare_batch(self.home,self.cache,self.select("111"),"all",False,True)
        with patch("batch_cleanup.create_backup",side_effect=SaveError("no saves")):
            r=execute_game(self.home,self.cache,plan["plans"][0],True)
        self.assertEqual(r["state"],"skipped")
        self.assertTrue(p.exists());self.assertTrue(s.exists())
    def test_successful_backup_before_delete(self):
        p,s=self.game("111")
        plan=prepare_batch(self.home,self.cache,self.select("111"),"all",False,True)
        def backup(*args):
            self.assertTrue(p.exists());self.assertTrue(s.exists())
            return {"id":"snapshot","count":1}
        with patch("batch_cleanup.create_backup",side_effect=backup):
            r=execute_game(self.home,self.cache,plan["plans"][0],True)
        self.assertEqual(r["state"],"completed")
        self.assertEqual(r["backup_id"],"snapshot")
        self.assertFalse(p.exists());self.assertFalse(s.exists())
    def test_registered_and_review(self):
        self.game("111",True);self.game("3456789012")
        data=prepare_batch(self.home,self.cache,self.select("111","3456789012"),"all",False,False)
        self.assertFalse(any(r["ready"] for r in data["rows"]))
        data=prepare_batch(self.home,self.cache,self.select("111","3456789012"),"all",True,False)
        self.assertTrue(data["installed"]);self.assertEqual(len(data["plans"]),1)
    def test_changed_classification(self):
        p,s=self.game("111")
        data=prepare_batch(self.home,self.cache,self.select("111"),"all",True,False)
        (self.apps/"appmanifest_111.acf").write_text('"AppState" { "appid" "111" "name" "New" }')
        r=execute_game(self.home,self.cache,data["plans"][0],False)
        self.assertEqual(r["state"],"skipped")
        self.assertTrue(p.exists());self.assertTrue(s.exists())
    def test_inode_change(self):
        p,s=self.game("111")
        data=prepare_batch(self.home,self.cache,self.select("111"),"all",False,False)
        p.rename(p.with_name("old"));p.mkdir()
        r=execute_game(self.home,self.cache,data["plans"][0],False)
        self.assertEqual(r["state"],"failed")
        self.assertTrue(p.exists());self.assertTrue(s.exists())
    def test_duplicate_rejected(self):
        self.game("111")
        with self.assertRaises(CleanupError):
            prepare_batch(self.home,self.cache,self.select("111","111"),"all",False,False)
    def test_token_sequence_cancel_and_registered_ack(self):
        p,s=self.game("111",True);p2,s2=self.game("222")
        plugin=Plugin();plugin.home=self.home;plugin.cache_path=self.cache
        plugin.lock=asyncio.Lock();plugin.pending_batch=None
        async def run():
            data=await plugin.prepare_batch_cleanup(self.select("111","222"),"shader",True,False)
            self.assertTrue(data["ok"])
            token=data["token"]
            self.assertFalse((await plugin.batch_cleanup_step(token,0,CONFIRM))["ok"])
            self.assertFalse((await plugin.batch_cleanup_step(token,1,INSTALLED_CONFIRM))["ok"])
            self.assertTrue(s.exists());self.assertTrue(s2.exists())
            self.assertTrue((await plugin.batch_cleanup_step(token,0,INSTALLED_CONFIRM))["ok"])
            self.assertFalse((await plugin.batch_cleanup_step(token,0,INSTALLED_CONFIRM))["ok"])
            await plugin.cancel_batch_cleanup(token)
            self.assertFalse((await plugin.batch_cleanup_step(token,1,INSTALLED_CONFIRM))["ok"])
            self.assertFalse(s.exists());self.assertTrue(s2.exists());self.assertTrue(p.exists());self.assertTrue(p2.exists())
        asyncio.run(run())

if __name__=="__main__":
    unittest.main()
