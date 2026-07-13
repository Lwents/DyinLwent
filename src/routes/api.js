const express = require('express');
const router = express.Router();
const { Readable } = require('stream');
const douyinService = require('../services/douyinService');

// Download route
router.post('/download', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, error: 'Vui lòng cung cấp link video Douyin' });
  }

  const cleanUrl = douyinService.extractUrl(url);
  if (!cleanUrl) {
    return res.status(400).json({ success: false, error: 'Không tìm thấy link hợp lệ trong yêu cầu' });
  }

  console.log(`Processing URL: ${cleanUrl}`);

  // Bypass if it's already a direct video or CDN download link
  if (douyinService.isDirectMediaLink(cleanUrl)) {
    console.log('Detected direct video/CDN link, returning directly.');
    return res.json({
      success: true,
      type: 'video',
      title: 'Video tải trực tiếp',
      cover: '',
      videoUrl: `/api/video-proxy?url=${encodeURIComponent(cleanUrl)}`,
      originalVideoUrl: cleanUrl,
      qualities: [{
        name: 'Tải trực tiếp',
        url: `/api/video-proxy?url=${encodeURIComponent(cleanUrl)}`,
        originalUrl: cleanUrl
      }],
      author: {
        name: 'Lwent Media',
        avatar: ''
      }
    });
  }

  try {
    const result = await douyinService.parseVideo(cleanUrl);
    return res.json(result);
  } catch (error) {
    console.error('Download error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Video proxy route to force download and bypass CORS/Referer
router.get('/video-proxy', async (req, res) => {
  const videoUrl = req.query.url;
  if (!videoUrl) {
    return res.status(400).send('Thiếu link video');
  }

  try {
    console.log(`Proxying video: ${videoUrl.substring(0, 100)}...`);
    const response = await fetch(videoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });

    if (!response.ok) {
      throw new Error(`Phản hồi từ Douyin không hợp lệ: ${response.status} ${response.statusText}`);
    }

    res.setHeader('Content-Type', response.headers.get('content-type') || 'video/mp4');
    res.setHeader('Content-Disposition', 'attachment; filename="douyin_no_watermark.mp4"');
    
    const contentLength = response.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    
    const nodeReadable = Readable.fromWeb(response.body);
    nodeReadable.pipe(res);
  } catch (error) {
    console.error('Video proxy error:', error);
    res.status(500).send('Lỗi khi tải stream video: ' + error.message);
  }
});

// Image proxy route to force download and bypass CORS/Referer
router.get('/image-proxy', async (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl) {
    return res.status(400).send('Thiếu link hình ảnh');
  }

  try {
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/*',
      }
    });

    if (!response.ok) {
      throw new Error(`Lỗi tải ảnh: ${response.status} ${response.statusText}`);
    }

    res.setHeader('Content-Type', response.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Content-Disposition', 'attachment; filename="douyin_image.jpg"');
    
    const contentLength = response.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }

    const nodeReadable = Readable.fromWeb(response.body);
    nodeReadable.pipe(res);
  } catch (error) {
    console.error('Image proxy error:', error);
    res.status(500).send('Lỗi khi tải stream hình ảnh: ' + error.message);
  }
});

module.exports = router;
