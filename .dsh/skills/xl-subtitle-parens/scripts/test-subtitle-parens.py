#!/usr/bin/env python3
"""xl-subtitle-parens 纯函数正反例测试（不读写项目交付）。"""
from __future__ import annotations

import copy
import importlib.util
import sys
import unittest
from pathlib import Path


HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("resubtitle_inner_parens", HERE / "resubtitle_inner_parens.py")
m = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(m)


def make_wo() -> dict:
    return {
        "units": [{
            "id": "u1",
            "dialogues": [
                {"speaker": "林晚", "text": "别想了。", "kind": "spoken"},
                {"speaker": "林晚", "text": "但我心跳不听话。", "kind": "inner"},
                {"speaker": "林晚", "text": "（笑）", "kind": "message"},
            ],
            "subtitle": "别想了。\n但我心跳不听话。\n（笑）",
            "subtitleTimings": [
                {"speaker": "林晚", "text": "别想了。", "start": 1.0, "end": 2.0},
                {"speaker": "林晚·内心独白", "text": "但我心跳不听话。", "start": 2.0, "end": 4.0},
                {"speaker": "字幕", "text": "旧旁白不动。", "start": 4.0, "end": 4.5},
                {"speaker": "林晚（消息）", "text": "（笑）", "start": 4.5, "end": 5.0},
            ],
        }]
    }


def make_ass() -> str:
    return "\n".join([
        "[Events]",
        "Dialogue: 0,0:00:01.00,0:00:02.00,Default,,0,0,0,,{\\fad(120,120)}别想了。",
        "Dialogue: 0,0:00:02.00,0:00:04.00,Default,,0,0,0,,{\\fad(120,120)}但我心跳不听话。",
        "Dialogue: 0,0:00:04.50,0:00:05.00,Default,,0,0,0,,{\\fad(120,120)}（笑）",
        "",
    ])


class SubtitleParensTest(unittest.TestCase):
    def test_positive_only_inner_wrapped(self):
        wo = make_wo()
        new, newly, already = m.transform_workorder(wo, "01")
        self.assertEqual((newly, already), (1, 0))
        self.assertEqual(new["units"][0]["subtitle"], "别想了。\n（但我心跳不听话。）\n（笑）")
        ts = new["units"][0]["subtitleTimings"]
        self.assertEqual(ts[0]["text"], "别想了。")
        self.assertEqual(ts[1]["text"], "（但我心跳不听话。）")
        self.assertEqual(ts[2]["text"], "旧旁白不动。")
        self.assertEqual(ts[3]["text"], "（笑）")
        # dialogues 原文完全没变
        self.assertEqual(new["units"][0]["dialogues"], wo["units"][0]["dialogues"])
        self.assertEqual(m.original_inner_texts(new), ["但我心跳不听话。"])
        self.assertFalse(m.is_wrapped(new["units"][0]["dialogues"][1]["text"]))

    def test_ass_wraps_only_inner_keeps_tags(self):
        out = m.transform_ass(make_ass(), ["但我心跳不听话。"])
        lines = [x for x in out.splitlines() if x.startswith("Dialogue:")]
        self.assertTrue(lines[0].endswith("别想了。"))
        self.assertTrue(lines[1].endswith("{\\fad(120,120)}（但我心跳不听话。）"))
        self.assertTrue(lines[2].endswith("（笑）"))
        self.assertEqual(m.ass_texts(out), ["别想了。", "（但我心跳不听话。）", "（笑）"])

    def test_idempotent_already_wrapped(self):
        wo = make_wo()
        once, _, _ = m.transform_workorder(wo, "01")
        again, newly, already = m.transform_workorder(once, "01")
        self.assertEqual((newly, already), (0, 1))
        self.assertEqual(again, once)
        ass_once = m.transform_ass(make_ass(), ["但我心跳不听话。"])
        self.assertEqual(m.transform_ass(ass_once, ["但我心跳不听话。"]), ass_once)

    def test_partial_old_v2_is_completed(self):
        wo = make_wo()
        wo["units"][0]["dialogues"][1]["text"] = "但我心跳不听话。"
        wo["units"][0]["dialogues"].append({"speaker": "林晚", "text": "第二句。", "kind": "inner"})
        wo["units"][0]["subtitle"] = "别想了。\n（但我心跳不听话。）\n第二句。"
        wo["units"][0]["subtitleTimings"][1]["text"] = "（但我心跳不听话。）"
        wo["units"][0]["subtitleTimings"].append({"speaker": "林晚·内心独白", "text": "第二句。", "start": 5.0, "end": 6.0})
        new, newly, already = m.transform_workorder(wo, "01")
        self.assertEqual((newly, already), (1, 1))
        self.assertEqual(new["units"][0]["subtitleTimings"][1]["text"], "（但我心跳不听话。）")
        self.assertEqual(new["units"][0]["subtitleTimings"][4]["text"], "（第二句。）")

    def test_negative_inner_missing_from_timings(self):
        wo = make_wo()
        wo["units"][0]["subtitleTimings"] = [t for t in wo["units"][0]["subtitleTimings"] if "独白" not in t["speaker"]]
        with self.assertRaises(RuntimeError):
            m.transform_workorder(wo, "01")

    def test_negative_speaker_inner_without_kind(self):
        wo = make_wo()
        wo["units"][0]["dialogues"][1]["text"] = "别的句子。"
        with self.assertRaises(RuntimeError):
            m.transform_workorder(wo, "01")

    def test_negative_dialogue_text_already_wrapped(self):
        wo = make_wo()
        wo["units"][0]["dialogues"][1]["text"] = "（但我心跳不听话。）"
        with self.assertRaises(RuntimeError):
            m.transform_workorder(wo, "01")

    def test_negative_ass_missing_inner(self):
        with self.assertRaises(RuntimeError):
            m.transform_ass(make_ass(), ["这句话不在ASS里。"])

    def test_classify_counts(self):
        c = m.classify_timings(make_wo())
        self.assertEqual(c, {"inner": 1, "spoken": 1, "message": 1, "orphan_narration": 1, "other": 0})

    def test_ass_texts_strips_inline_tags(self):
        ass = "Dialogue: 1,0:00:00.30,0:00:05.00,Message,,0,0,0,,{\\b1}苏漫：{\\b0}吃了吗？\\N第二行\n"
        self.assertEqual(m.ass_texts(ass), ["苏漫：吃了吗？\\N第二行"])

    def test_message_display_text_and_render_false(self):
        """ch11 消息卡：ASS 对比用 displayText；render=false 的内嵌气泡 timing 不参与且不加括号。"""
        wo = make_wo()
        ts = wo["units"][0]["subtitleTimings"]
        ts[0].update({"kind": "message", "render": True, "sender": "苏漫",
                      "text": "吃了吗？", "displayText": "苏漫：吃了吗？\n第二行"})
        ts[3].update({"kind": "message", "render": False, "sender": "林晚", "embedded": "diegetic-bubble"})
        self.assertEqual(m.expected_ass_texts(wo), ["苏漫：吃了吗？\\N第二行", "但我心跳不听话。", "旧旁白不动。"])
        new, newly, already = m.transform_workorder(wo, "01")
        self.assertEqual((newly, already), (1, 0))
        self.assertEqual(new["units"][0]["subtitleTimings"][0]["text"], "吃了吗？")
        self.assertEqual(new["units"][0]["subtitleTimings"][0]["displayText"], "苏漫：吃了吗？\n第二行")
        self.assertEqual(new["units"][0]["subtitleTimings"][3]["text"], "（笑）")

    def test_preview_u_line_indexed_detection(self):
        prefix = f"ch{m.CHAPTER}_seg06_15s_preview"
        line_names = {f"{prefix}_u{k}.png" for k in range(1, 5)} | {f"{prefix}.png"}
        self.assertTrue(m.preview_u_line_indexed(line_names, "06", 3))
        unit_names = {f"ch{m.CHAPTER}_seg01_15s_preview_u{k}.png" for k in range(1, 4)}
        self.assertFalse(m.preview_u_line_indexed(unit_names, "01", 3))

    def test_split_inner_dialogue_wraps_each_timing_piece(self):
        """ch11 seg03 u3：一条独白原文拆成两条 timing，两句片段各自包括号，原文不动。"""
        wo = make_wo()
        u = wo["units"][0]
        u["dialogues"] = [
            {"speaker": "林晚", "text": "别想了。", "kind": "spoken"},
            {"speaker": "林晚", "text": "他的目光落在我脸上，像在等我再说点什么。", "kind": "inner"},
        ]
        u["subtitle"] = "别想了。\n他的目光落在我脸上，像在等我再说点什么。"
        u["subtitleTimings"] = [
            {"speaker": "林晚", "text": "别想了。", "start": 1.0, "end": 2.0},
            {"speaker": "林晚·内心独白", "text": "他的目光落在我脸上，", "start": 2.0, "end": 3.0},
            {"speaker": "林晚·内心独白", "text": "像在等我再说点什么。", "start": 3.0, "end": 4.0},
        ]
        new, newly, already = m.transform_workorder(wo, "03")
        self.assertEqual((newly, already), (2, 0))
        ts = new["units"][0]["subtitleTimings"]
        self.assertEqual(ts[1]["text"], "（他的目光落在我脸上，）")
        self.assertEqual(ts[2]["text"], "（像在等我再说点什么。）")
        self.assertEqual(new["units"][0]["subtitle"], "别想了。\n（他的目光落在我脸上，像在等我再说点什么。）")
        self.assertEqual(new["units"][0]["dialogues"], u["dialogues"])
        self.assertEqual(m.inner_timing_texts(wo), ["他的目光落在我脸上，", "像在等我再说点什么。"])
        ass = "\n".join([
            "Dialogue: 0,0:00:01.00,0:00:02.00,Default,,0,0,0,,{\\fad(120,120)}别想了。",
            "Dialogue: 0,0:00:02.00,0:00:03.00,Default,,0,0,0,,{\\fad(120,120)}他的目光落在我脸上，",
            "Dialogue: 0,0:00:03.00,0:00:04.00,Default,,0,0,0,,{\\fad(120,120)}像在等我再说点什么。",
        ]) + "\n"
        out = m.transform_ass(ass, m.inner_timing_texts(wo))
        self.assertEqual(m.ass_texts(out), ["别想了。", "（他的目光落在我脸上，）", "（像在等我再说点什么。）"])
        again, newly2, already2 = m.transform_workorder(new, "03")
        self.assertEqual(again, new)
        self.assertEqual((newly2, already2), (0, 2))


if __name__ == "__main__":
    unittest.main(verbosity=2)
