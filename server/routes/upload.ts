import { Router } from 'express';
import multer from 'multer';
import Tesseract from 'tesseract.js';
import pdfParse from 'pdf-parse';

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images and PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only image files (PNG, JPG, JPEG) and PDF files are supported.'));
    }
  }
});

// Extract text from uploaded resume
router.post('/extract-text', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded'
      });
    }

    const file = req.file;
    let extractedText = '';

    if (file.mimetype === 'application/pdf') {
      // Extract text from PDF
      try {
        console.log('Starting PDF text extraction for file:', file.originalname);
        const pdfData = await pdfParse(file.buffer);
        extractedText = pdfData.text;
        console.log('PDF text extraction completed, extracted text length:', extractedText.length);
      } catch (pdfError) {
        console.error('PDF extraction error:', pdfError);
        return res.status(400).json({
          error: 'Failed to extract text from PDF. Please ensure the PDF is not password-protected and contains selectable text.'
        });
      }
    } else if (file.mimetype.startsWith('image/')) {
      // Extract text from image using OCR
      try {
        console.log('Starting OCR for file:', file.originalname);
        const { data: { text } } = await Tesseract.recognize(file.buffer, 'eng', {
          logger: m => console.log('OCR Progress:', m.status, m.progress) // Log OCR progress
        });
        extractedText = text;
        console.log('OCR completed, extracted text length:', extractedText.length);
      } catch (ocrError) {
        console.error('OCR error:', ocrError);
        return res.status(400).json({
          error: 'Failed to extract text from image. Please ensure the image is clear and readable.'
        });
      }
    }

    // Clean up the extracted text
    const cleanedText = extractedText
      .replace(/\n\s*\n/g, '\n') // Remove multiple empty lines
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim();

    if (!cleanedText || cleanedText.length < 50) {
      return res.status(400).json({
        error: 'Could not extract enough text from the file. Please ensure the resume is clear and readable, or try uploading a different format.'
      });
    }

    res.json({
      success: true,
      extractedText: cleanedText,
      fileName: file.originalname,
      fileSize: file.size,
      fileType: file.mimetype
    });

  } catch (error) {
    console.error('Text extraction error:', error);
    res.status(500).json({
      error: 'Failed to extract text from file. Please try again.',
      code: 'EXTRACTION_FAILED'
    });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'file-upload',
    timestamp: new Date().toISOString()
  });
});

export default router;
