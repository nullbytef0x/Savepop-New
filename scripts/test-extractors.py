"""Regression checks for source schemas that broke real downloads.

Run with the app's Python environment from the repository/app working directory.
"""
import sys
import subprocess
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path.cwd() / "yt-dlp-plugins" / "savepop"))
from yt_dlp import YoutubeDL
from yt_dlp.utils import ExtractorError
from yt_dlp_plugins.extractor.newgrounds_audio import NewgroundsAudioIE
from yt_dlp_plugins.extractor.yappy_video import SavePopYappyIE


class ExtractorSchemas(unittest.TestCase):
    def test_cli_discovers_bundled_plugins(self):
        # --list-extractors exits before CLI plugin initialization. This
        # offline command constructs the engine and reports loaded plugins.
        result = subprocess.run([
            sys.executable, "-m", "yt_dlp", "--verbose", "--plugin-dirs",
            str(Path.cwd() / "yt-dlp-plugins"), "--list-impersonate-targets",
        ], text=True, capture_output=True, check=True)
        self.assertIn("Extractor Plugins: NewgroundsAudioIE, SavePopYappyIE", result.stderr)

    def test_newgrounds_audio_uses_audio_api_and_marks_audio_only(self):
        ie = NewgroundsAudioIE(YoutubeDL({"quiet": True}))
        data = {"title": "Test track", "duration": 143, "sources": [
            {"src": "https://audio.ngfiles.com/549000/549479_B7---BusMode.mp3", "type": "audio/mpeg"},
        ]}
        with patch.object(ie, "_download_json", return_value=data) as request:
            result = ie._real_extract("https://www.newgrounds.com/audio/listen/549479")
        self.assertEqual(request.call_args.args[0], "https://www.newgrounds.com/audio/load/549479")
        self.assertEqual(result["formats"][0]["vcodec"], "none")
        self.assertEqual(result["duration"], 143)

    def test_yappy_recovers_video_when_legacy_link_is_null(self):
        ie = SavePopYappyIE(YoutubeDL({"quiet": True}))
        data = {"link": None, "videoLinks": {"sd": "https://example.com/video.mp4"},
                "audio": {"link": "https://example.com/sound.mp3"}}
        with patch.object(ie, "_download_json", return_value=data):
            result = ie._real_extract("https://yappy.media/video/47fea6d8586f48d1a0cf96a7342aabd2")
        self.assertTrue(any(f["ext"] == "mp4" for f in result["formats"]))
        self.assertTrue(any(f.get("vcodec") == "none" for f in result["formats"]))

    def test_yappy_does_not_return_only_the_soundtrack_for_missing_video(self):
        ie = SavePopYappyIE(YoutubeDL({"quiet": True}))
        with patch.object(ie, "_download_json", return_value={"audio": {"link": "https://example.com/sound.mp3"}}):
            with self.assertRaises(ExtractorError):
                ie._real_extract("https://yappy.media/video/47fea6d8586f48d1a0cf96a7342aabd2")

    def test_newgrounds_rejects_missing_public_stream(self):
        ie = NewgroundsAudioIE(YoutubeDL({"quiet": True}))
        with patch.object(ie, "_download_json", return_value={"sources": []}):
            with self.assertRaises(ExtractorError):
                ie._real_extract("https://www.newgrounds.com/audio/listen/549479")


if __name__ == "__main__":
    unittest.main()
