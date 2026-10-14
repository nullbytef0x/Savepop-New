"""Support Newgrounds' current public audio player (audio/load JSON).

The bundled upstream extractor still looks for embedController in the page,
then incorrectly sends audio IDs to the portal video endpoint.
"""

from yt_dlp.extractor.common import InfoExtractor
from yt_dlp.utils import ExtractorError, float_or_none, url_or_none


class NewgroundsAudioIE(InfoExtractor):
    _VALID_URL = r'https?://(?:www\.)?newgrounds\.com/audio/listen/(?P<id>\d+)(?:[/?#]|$)'
    IE_NAME = 'newgrounds:audio'

    def _real_extract(self, url):
        media_id = self._match_id(url)
        data = self._download_json(
            f'https://www.newgrounds.com/audio/load/{media_id}', media_id,
            headers={'Referer': url, 'X-Requested-With': 'XMLHttpRequest'},
        )
        formats = [{
            'url': source['src'],
            'format_id': f'audio-{index}',
            'vcodec': 'none',
        } for index, source in enumerate(data.get('sources') or [])
            if isinstance(source, dict) and url_or_none(source.get('src'))]
        if not formats:
            raise ExtractorError('No public audio stream is available for this track', expected=True)
        return {
            'id': media_id,
            'title': data.get('title') or media_id,
            'uploader': data.get('author'),
            'duration': float_or_none(data.get('duration')),
            'thumbnail': url_or_none(data.get('icon_url')),
            'formats': formats,
        }
