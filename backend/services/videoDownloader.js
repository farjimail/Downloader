/**
 * Video Downloader Service
 * Handles video extraction from YouTube, Instagram, and Facebook
 */

const ytdl = require('ytdl-core');
const axios = require('axios');

class VideoDownloaderService {
  /**
   * Detect platform from URL
   * @param {string} url - Video URL
   * @returns {string} - Platform name
   */
  detectPlatform(url) {
    if (!url || typeof url !== 'string') {
      throw new Error('Invalid URL provided');
    }

    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
      return 'youtube';
    } else if (lowerUrl.includes('instagram.com')) {
      return 'instagram';
    } else if (lowerUrl.includes('facebook.com') || lowerUrl.includes('fb.watch')) {
      return 'facebook';
    } else {
      throw new Error('Unsupported platform. Please use YouTube, Instagram, or Facebook URLs.');
    }
  }

  /**
   * Validate URL format
   * @param {string} url - Video URL
   * @returns {boolean} - Is valid URL
   */
  isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Extract YouTube video info
   * @param {string} url - YouTube video URL
   * @returns {Promise<Object>} - Video info with download links
   */
  async downloadFromYouTube(url) {
    try {
      const info = await ytdl.getInfo(url);
      const videoDetails = info.videoDetails;
      
      // Filter formats that have both video and audio
      const formats = ytdl.filterFormats(info.formats, 'audioandvideo');
      
      // Group by quality
      const qualityMap = new Map();
      
      formats.forEach(format => {
        const quality = format.qualityLabel;
        if (quality && !qualityMap.has(quality)) {
          qualityMap.set(quality, {
            quality: quality,
            url: format.url,
            hasAudio: format.hasAudio,
            hasVideo: format.hasVideo
          });
        }
      });

      // Convert map to array and sort by quality
      const downloadLinks = Array.from(qualityMap.values())
        .filter(link => link.hasAudio && link.hasVideo)
        .sort((a, b) => {
          const aRes = parseInt(a.quality) || 0;
          const bRes = parseInt(b.quality) || 0;
          return bRes - aRes; // Higher quality first
        });

      if (downloadLinks.length === 0) {
        throw new Error('No downloadable formats found for this video');
      }

      return {
        title: videoDetails.title,
        thumbnail: videoDetails.thumbnails[videoDetails.thumbnails.length - 1].url,
        duration: videoDetails.lengthSeconds,
        author: videoDetails.author.name,
        platform: 'youtube',
        downloadLinks: downloadLinks.map(link => ({
          quality: link.quality,
          url: link.url
        }))
      };
    } catch (error) {
      if (error.message.includes('Video unavailable')) {
        throw new Error('This video is unavailable or has been removed');
      }
      if (error.message.includes('private')) {
        throw new Error('This video is private');
      }
      throw new Error(`YouTube download failed: ${error.message}`);
    }
  }

  /**
   * Extract Instagram video info
   * @param {string} url - Instagram reel/post URL
   * @returns {Promise<Object>} - Video info with download links
   */
  async downloadFromInstagram(url) {
    try {
      // Use RapidAPI for Instagram downloads (recommended for production)
      // For demo purposes, we'll use a fallback approach
      
      // Note: In production, you should use a proper Instagram downloader API
      // like RapidAPI's Instagram Downloader or similar services
      
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        },
        maxRedirects: 5
      });

      // Try to extract video URL from the page HTML
      // This is a simplified approach - Instagram frequently changes their structure
      const html = response.data;
      
      // Look for video URL patterns in the HTML
      const videoPatterns = [
        /"video_url":"([^"]+)"/,
        /"src":"([^"]+\.mp4[^"]*)"/,
        /video_src":"([^"]+)"/
      ];
      
      let videoUrl = null;
      for (const pattern of videoPatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          videoUrl = match[1].replace(/\\u0026/g, '&');
          break;
        }
      }

      if (!videoUrl) {
        throw new Error('Could not extract video URL from Instagram post. This may be a private account or unsupported content type.');
      }

      // Extract title from og:title meta tag
      const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/);
      const title = titleMatch ? titleMatch[1] : 'Instagram Video';

      // Extract thumbnail from og:image meta tag
      const thumbMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
      const thumbnail = thumbMatch ? thumbMatch[1] : '';

      return {
        title: title,
        thumbnail: thumbnail,
        platform: 'instagram',
        downloadLinks: [
          {
            quality: '720p',
            url: videoUrl
          }
        ]
      };
    } catch (error) {
      console.error('Instagram download error:', error.message);
      throw new Error(`Instagram download failed: ${error.message}. Note: Some Instagram videos may require authentication or may be from private accounts.`);
    }
  }

  /**
   * Extract Facebook video info
   * @param {string} url - Facebook video URL
   * @returns {Promise<Object>} - Video info with download links
   */
  async downloadFromFacebook(url) {
    try {
      // Convert to mobile version for easier scraping
      const mobileUrl = url
        .replace('www.facebook.com', 'mbasic.facebook.com')
        .replace('facebook.com', 'mbasic.facebook.com')
        .replace('web.facebook.com', 'mbasic.facebook.com');

      const response = await axios.get(mobileUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        },
        maxRedirects: 5
      });

      const html = response.data;
      
      // Look for video URL patterns in Facebook mobile HTML
      const videoPatterns = [
        /href="(https:\/\/video\.fbcdn\.net\/[^"]+\.mp4[^"]*)"/gi,
        /src="(https:\/\/video\.fbcdn\.net\/[^"]+\.mp4[^"]*)"/gi,
        /"playable_url":"([^"]+)"/gi,
        /"playable_url_quality_hd":"([^"]+)"/gi
      ];
      
      const downloadLinks = [];
      const foundUrls = new Set();
      
      for (const pattern of videoPatterns) {
        let match;
        while ((match = pattern.exec(html)) !== null) {
          const videoUrl = match[1].replace(/\\u0026/g, '&').replace(/\\"/g, '"');
          if (videoUrl && !foundUrls.has(videoUrl)) {
            foundUrls.add(videoUrl);
            // Determine quality based on pattern or URL
            const quality = pattern.toString().includes('hd') ? '1080p' : '720p';
            downloadLinks.push({
              quality: quality,
              url: videoUrl
            });
          }
        }
      }

      if (downloadLinks.length === 0) {
        throw new Error('Could not extract video URL from Facebook post. This may be a private video or unsupported content type.');
      }

      // Extract title
      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      const title = titleMatch ? titleMatch[1].replace('| Facebook', '').trim() : 'Facebook Video';

      // Extract thumbnail
      const thumbMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
      const thumbnail = thumbMatch ? thumbMatch[1] : '';

      return {
        title: title,
        thumbnail: thumbnail,
        platform: 'facebook',
        downloadLinks: downloadLinks
      };
    } catch (error) {
      console.error('Facebook download error:', error.message);
      throw new Error(`Facebook download failed: ${error.message}. Note: Some Facebook videos may require authentication or may be from private posts.`);
    }
  }

  /**
   * Main download method
   * @param {string} url - Video URL
   * @returns {Promise<Object>} - Video info with download links
   */
  async download(url) {
    // Validate URL
    if (!this.isValidUrl(url)) {
      throw new Error('Invalid URL format. Please provide a valid HTTP/HTTPS URL.');
    }

    // Detect platform
    const platform = this.detectPlatform(url);

    // Route to appropriate downloader
    switch (platform) {
      case 'youtube':
        return this.downloadFromYouTube(url);
      case 'instagram':
        return this.downloadFromInstagram(url);
      case 'facebook':
        return this.downloadFromFacebook(url);
      default:
        throw new Error('Unsupported platform');
    }
  }
}

module.exports = new VideoDownloaderService();
