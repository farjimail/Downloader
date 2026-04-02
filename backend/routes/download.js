const express = require('express');
const router = express.Router();
const videoDownloader = require('../services/videoDownloader');

/**
 * POST /api/download
 * Extract video information and download links from a URL
 */
router.post('/download', async (req, res) => {
  try {
    const { url } = req.body;

    // Validate input
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL is required'
      });
    }

    if (typeof url !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'URL must be a string'
      });
    }

    // Process the video URL
    const result = await videoDownloader.download(url);

    // Return successful response
    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Download error:', error.message);

    // Handle specific error types
    if (error.message.includes('Unsupported platform')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }

    if (error.message.includes('Invalid URL')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }

    if (error.message.includes('unavailable') || error.message.includes('private')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }

    // Generic error
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process video URL'
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
