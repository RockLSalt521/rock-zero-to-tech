import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient


class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # main 在导入时初始化表，先替换配置读取和连接，再加载应用。
        backend = str(Path(__file__).resolve().parents[1])
        cls.enterClassContext(patch.object(sys, "path", [backend, *sys.path]))
        cls.enterClassContext(
            patch.dict(os.environ, ALLOWED_ORIGINS="https://testserver")
        )
        cls.enterClassContext(patch("dotenv.load_dotenv", return_value=False))
        cls.enterClassContext(
            patch("dotenv.dotenv_values", return_value={"DATABASE_URL": "mock"})
        )
        cls.connect = cls.enterClassContext(patch("psycopg.connect"))
        import main

        cls.main = main

    def setUp(self):
        self.connect.reset_mock()
        self.conn = self.connect.return_value
        self.cursor = self.conn.cursor.return_value
        self.client = self.enterContext(
            TestClient(self.main.app, base_url="https://testserver")
        )

    def test_health_and_retired_profile(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})
        self.assertEqual(self.client.get("/api/profile").status_code, 404)
        self.connect.assert_not_called()

    def test_analysis_and_history_share_a_session(self):
        with patch.object(self.main, "SnowNLP") as model:
            model.return_value.sentiments = 0.75
            response = self.client.post("/api/analyze", json={"text": "你好"})
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertEqual(result["label"], "偏积极")
        self.assertEqual(result["pinyin"], "nǐ hǎo")
        self.assertNotIn("session_id", result)
        sid = response.cookies["session_id"]
        sql, params = self.cursor.execute.call_args.args
        self.assertIn("INSERT INTO history", sql)
        self.assertEqual(
            params, [sid, "你好", 0.75, "偏积极", "nǐ hǎo", result["created_at"]]
        )
        self.conn.commit.assert_called_once()

        record = {"id": 1, **result}
        self.cursor.execute.return_value.fetchall.return_value = [record]
        history = self.client.get("/api/history")
        self.assertEqual(history.json(), [record])
        sql, params = self.cursor.execute.call_args.args
        projection = sql.split(" FROM ")[0]
        self.assertNotIn("*", projection)
        self.assertNotIn("session_id", projection)
        self.assertIn("id", projection)
        self.assertIn("WHERE session_id = %s", sql)
        self.assertEqual(params, [sid, 10])

    def test_rejects_invalid_input_before_storage(self):
        for text in ("", "  \t\n", "字" * 2001):
            with self.subTest(length=len(text)):
                response = self.client.post("/api/analyze", json={"text": text})
                self.assertEqual(response.status_code, 422)
        for limit in (0, 51):
            with self.subTest(limit=limit):
                response = self.client.get("/api/history", params={"limit": limit})
                self.assertEqual(response.status_code, 422)
        self.connect.assert_not_called()

    def test_accepts_inclusive_bounds(self):
        with patch.object(self.main, "SnowNLP") as model:
            model.return_value.sentiments = 0.5
            response = self.client.post("/api/analyze", json={"text": "字" * 2000})
            self.assertEqual(response.status_code, 200)
        self.cursor.execute.return_value.fetchall.return_value = []
        for limit in (1, 50):
            with self.subTest(limit=limit):
                response = self.client.get("/api/history", params={"limit": limit})
                self.assertEqual(response.status_code, 200)
                self.assertEqual(self.cursor.execute.call_args.args[1][1], limit)
