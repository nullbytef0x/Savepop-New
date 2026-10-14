"""Read Yappy's current videoLinks field instead of its retired link field."""

from yt_dlp.extractor.common import InfoExtractor
from yt_dlp.utils import ExtractorError, unified_timestamp, url_or_none


class SavePopYappyIE(InfoExtractor):
    _VALID_URL = r'https?://(?:www\.)?yappy\.media/video/(?P<id>\w+)'
    IE_NAME = 'savepop:yappy'

    def _real_extract(self, url):
        media_id = self._match_id(url)
        data = self._download_json(f'https://yappy.media/api/video/{media_id}', media_id)
        formats = [{
            'url': link,
            'ext': 'mp4',
            'format_id': label,
            'quality': {'sd': 0, 'hd': 1, 'fullHd': 2}.get(label, -1),
        } for label, link in (data.get('videoLinks') or {}).items() if url_or_none(link)]
        if url_or_none(data.get('link')):
            formats.append({'url': data['link'], 'ext': 'mp4', 'format_id': 'source'})
        if not formats:
            raise ExtractorError('No public video stream is available for this Yappy link', expected=True)
        audio = (data.get('audio') or {}).get('link')
        if url_or_none(audio):
            formats.append({'url': audio, 'ext': 'mp3', 'vcodec': 'none', 'format_id': 'audio'})
        return {
            'id': media_id,
            'title': data.get('description') or media_id,
            'description': data.get('description'),
            'thumbnail': url_or_none(data.get('thumbnail')),
            'timestamp': unified_timestamp(data.get('publishedAt')),
            'formats': formats,
        }
