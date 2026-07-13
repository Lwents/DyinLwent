const btch = require('btch-downloader');

/**
 * Extracts the first URL found in a text block.
 * Users often copy the entire share text from the Douyin app.
 * @param {string} text - The input text containing the URL
 * @returns {string|null} - The extracted URL, or null if not found
 */
const extractUrl = (text) => {
  const urlRegex = /(https?:\/\/[^\s]+)/;
  const match = text.match(urlRegex);
  return match ? match[0] : null;
};

/**
 * Checks if a URL points directly to a video/media file or a CDN download link.
 * @param {string} url - The URL to check
 * @returns {boolean} - True if it's a direct media link
 */
const isDirectMediaLink = (url) => {
  return url.includes('.mp4') || 
         url.includes('snapcdn.app') || 
         url.includes('douyinvod.com') || 
         url.includes('tiktokcdn.com');
};

/**
 * Main parser that coordinates fetching media details from Douyin.
 * Tries multiple methods for maximum reliability (redundancy).
 * @param {string} cleanUrl - The cleaned Douyin sharing URL
 * @returns {Promise<Object>} - The normalized media data object
 */
async function parseVideo(cleanUrl) {
  // Method 1: btch-downloader
  try {
    console.log('Attempting Method 1 (btch-downloader)...');
    const response = await btch.douyin(cleanUrl);
    
    if (response && response.status && response.result) {
      let data = response.result;
      if (response.result.data) {
        data = response.result.data;
      }
      console.log('Method 1 success:', JSON.stringify(data).substring(0, 200));
      
      const title = data.title || data.desc || 'Video Douyin';
      const cover = data.thumbnail || data.cover || '';
      
      let videoUrl = '';
      let musicUrl = '';
      let qualities = [];
      
      // Parse qualities from links array (new btch-downloader API format)
      if (Array.isArray(data.links) && data.links.length > 0) {
        data.links.forEach(l => {
          if (l.url && (l.url.includes('.mp4') || (l.quality && (l.quality.toLowerCase().includes('quality 1') || l.quality.toLowerCase().includes('quality 2'))))) {
            let label = l.quality;
            if (label.toLowerCase() === 'quality 1') label = 'Chất lượng 1 (SD)';
            if (label.toLowerCase() === 'quality 2') label = 'Chất lượng 2 (HD)';
            qualities.push({
              name: label,
              url: `/api/video-proxy?url=${encodeURIComponent(l.url)}`,
              originalUrl: l.url
            });
          }
        });
      }
      
      // Fallback to older keys if qualities list is empty
      if (qualities.length === 0) {
        if (data.video && typeof data.video === 'string') videoUrl = data.video;
        else if (data.url && typeof data.url === 'string') videoUrl = data.url;
        else if (data.play && typeof data.play === 'string') videoUrl = data.play;
        else if (data.play_addr && data.play_addr.url_list && data.play_addr.url_list[0]) {
          videoUrl = data.play_addr.url_list[0];
        }
        
        if (videoUrl) {
          qualities.push({
            name: 'Mặc định (Không Logo)',
            url: `/api/video-proxy?url=${encodeURIComponent(videoUrl)}`,
            originalUrl: videoUrl
          });
        }
      } else {
        // Set default videoUrl as the first item in qualities
        videoUrl = qualities[0].originalUrl;
      }

      if (Array.isArray(data.links) && data.links.length > 0) {
        const audioLinks = data.links.filter(l => l.url && (l.url.includes('.mp3') || (l.quality && l.quality.toLowerCase().includes('quality 3'))));
        if (audioLinks.length > 0) {
          musicUrl = audioLinks[0].url;
        } else if (data.links[2] && data.links[2].url) {
          musicUrl = data.links[2].url;
        }
      }
      
      if (!musicUrl) {
        musicUrl = data.music || (data.music_info ? data.music_info.play_url : '');
      }

      let images = [];
      if (Array.isArray(data.images)) {
        images = data.images;
      } else if (data.images && typeof data.images === 'object') {
        images = Object.values(data.images);
      }

      const authorName = data.author ? (data.author.nickname || data.author.unique_id) : 'Douyin Creator';
      const authorAvatar = data.author ? data.author.avatar : '';

      if (videoUrl || images.length > 0) {
        return {
          success: true,
          type: images.length > 0 ? 'image' : 'video',
          title,
          cover,
          videoUrl: videoUrl ? `/api/video-proxy?url=${encodeURIComponent(videoUrl)}` : null,
          originalVideoUrl: videoUrl || null,
          musicUrl,
          images: images.map(img => `/api/image-proxy?url=${encodeURIComponent(img)}`),
          originalImages: images,
          qualities,
          author: {
            name: authorName,
            avatar: authorAvatar
          }
        };
      }
    }
  } catch (err) {
    console.error('Method 1 Error:', err.message);
  }

  // Method 2: Direct TikWM API (Very stable for Douyin)
  try {
    console.log('Attempting Method 2 (TikWM API)...');
    const tikwmResponse = await fetch(`https://api.tikwm.com/api/?url=${encodeURIComponent(cleanUrl)}`);
    if (tikwmResponse.ok) {
      const data = await tikwmResponse.json();
      if (data && data.code === 0 && data.data) {
        const videoData = data.data;
        console.log('Method 2 success:', videoData.id);

        const title = videoData.title || 'Video Douyin';
        const cover = videoData.cover || '';
        const playUrl = videoData.play || '';
        const hdplayUrl = videoData.hdplay || '';
        const wmplayUrl = videoData.wmplay || '';
        const musicUrl = videoData.music || '';
        const authorName = videoData.author ? (videoData.author.nickname || videoData.author.unique_id) : 'Douyin Creator';
        const authorAvatar = videoData.author ? videoData.author.avatar : '';
        
        let images = [];
        if (Array.isArray(videoData.images)) {
          images = videoData.images;
        }

        let qualities = [];
        if (playUrl) {
          qualities.push({
            name: 'Không Logo (SD)',
            url: `/api/video-proxy?url=${encodeURIComponent(playUrl)}`,
            originalUrl: playUrl
          });
        }
        if (hdplayUrl) {
          qualities.push({
            name: 'Không Logo (HD)',
            url: `/api/video-proxy?url=${encodeURIComponent(hdplayUrl)}`,
            originalUrl: hdplayUrl
          });
        }
        if (wmplayUrl) {
          qualities.push({
            name: 'Có Logo (Thường)',
            url: `/api/video-proxy?url=${encodeURIComponent(wmplayUrl)}`,
            originalUrl: wmplayUrl
          });
        }

        const videoUrl = playUrl || wmplayUrl || hdplayUrl;
        if (qualities.length === 0 && videoUrl) {
          qualities.push({
            name: 'Mặc định',
            url: `/api/video-proxy?url=${encodeURIComponent(videoUrl)}`,
            originalUrl: videoUrl
          });
        }

        return {
          success: true,
          type: images.length > 0 ? 'image' : 'video',
          title,
          cover,
          videoUrl: videoUrl ? `/api/video-proxy?url=${encodeURIComponent(videoUrl)}` : null,
          originalVideoUrl: videoUrl || null,
          musicUrl,
          images: images.map(img => `/api/image-proxy?url=${encodeURIComponent(img)}`),
          originalImages: images,
          qualities,
          author: {
            name: authorName,
            avatar: authorAvatar
          }
        };
      }
    }
  } catch (err) {
    console.error('Method 2 Error:', err.message);
  }

  // Method 3: Backup TikWM Endpoint
  try {
    console.log('Attempting Method 3 (TikWM Backup)...');
    const backupResponse = await fetch(`https://tikwm.com/api/?url=${encodeURIComponent(cleanUrl)}`);
    if (backupResponse.ok) {
      const data = await backupResponse.json();
      if (data && data.code === 0 && data.data) {
        const videoData = data.data;
        console.log('Method 3 success:', videoData.id);

        const title = videoData.title || 'Video Douyin';
        const cover = videoData.cover || '';
        const playUrl = videoData.play || '';
        const hdplayUrl = videoData.hdplay || '';
        const wmplayUrl = videoData.wmplay || '';
        const musicUrl = videoData.music || '';
        const authorName = videoData.author ? (videoData.author.nickname || videoData.author.unique_id) : 'Douyin Creator';
        const authorAvatar = videoData.author ? videoData.author.avatar : '';
        
        let images = [];
        if (Array.isArray(videoData.images)) {
          images = videoData.images;
        }

        let qualities = [];
        if (playUrl) {
          qualities.push({
            name: 'Không Logo (SD)',
            url: `/api/video-proxy?url=${encodeURIComponent(playUrl)}`,
            originalUrl: playUrl
          });
        }
        if (hdplayUrl) {
          qualities.push({
            name: 'Không Logo (HD)',
            url: `/api/video-proxy?url=${encodeURIComponent(hdplayUrl)}`,
            originalUrl: hdplayUrl
          });
        }
        if (wmplayUrl) {
          qualities.push({
            name: 'Có Logo (Thường)',
            url: `/api/video-proxy?url=${encodeURIComponent(wmplayUrl)}`,
            originalUrl: wmplayUrl
          });
        }

        const videoUrl = playUrl || wmplayUrl || hdplayUrl;
        if (qualities.length === 0 && videoUrl) {
          qualities.push({
            name: 'Mặc định',
            url: `/api/video-proxy?url=${encodeURIComponent(videoUrl)}`,
            originalUrl: videoUrl
          });
        }

        return {
          success: true,
          type: images.length > 0 ? 'image' : 'video',
          title,
          cover,
          videoUrl: videoUrl ? `/api/video-proxy?url=${encodeURIComponent(videoUrl)}` : null,
          originalVideoUrl: videoUrl || null,
          musicUrl,
          images: images.map(img => `/api/image-proxy?url=${encodeURIComponent(img)}`),
          originalImages: images,
          qualities,
          author: {
            name: authorName,
            avatar: authorAvatar
          }
        };
      }
    }
  } catch (err) {
    console.error('Method 3 Error:', err.message);
  }

  // If all methods fail, throw error
  throw new Error('Không thể tải hoặc phân tích video này. Douyin có thể đã chặn hoặc link không hợp lệ.');
}

module.exports = {
  extractUrl,
  isDirectMediaLink,
  parseVideo
};
