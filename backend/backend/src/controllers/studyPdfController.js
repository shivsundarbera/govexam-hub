import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import StudyPdf from '../models/StudyPdf.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';
import {
  canDownloadPremiumPdfs,
  loadUserWithMembership,
  buildMembershipSummary,
} from '../services/membershipService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '../../uploads/study-pdfs');

export const listStudyPdfs = asyncHandler(async (req, res) => {
  let user = req.user;
  if (user) user = await loadUserWithMembership(user._id);

  const pdfs = await StudyPdf.find({ isPublished: true }).sort({ order: 1, year: -1 }).lean();
  const canDownload = user ? canDownloadPremiumPdfs(user) : false;

  const data = pdfs.map((pdf) => ({
    _id: pdf._id,
    title: pdf.title,
    description: pdf.description,
    category: pdf.category,
    examCategories: pdf.examCategories,
    year: pdf.year,
    fileSize: pdf.fileSize,
    canDownload,
    requiresLogin: !user,
    requiresMembership: user ? !canDownload : true,
  }));

  sendSuccess(res, {
    pdfs: data,
    access: {
      loggedIn: !!user,
      canDownload,
      membership: user ? buildMembershipSummary(user) : null,
    },
  });
});

export const downloadStudyPdf = asyncHandler(async (req, res) => {
  const user = await loadUserWithMembership(req.user._id);
  if (!canDownloadPremiumPdfs(user)) {
    return sendError(
      res,
      'Premium membership required to download study PDFs. Upgrade your plan to access.',
      403,
      'UPGRADE_REQUIRED',
      [{ membership: buildMembershipSummary(user) }]
    );
  }

  const pdf = await StudyPdf.findById(req.params.id);
  if (!pdf?.isPublished) return sendError(res, 'PDF not found', 404);

  const filePath = path.join(uploadDir, pdf.filename);
  if (!fs.existsSync(filePath)) return sendError(res, 'File not available on server', 404);

  const safeName = pdf.title.replace(/[^\w\s.-]/g, '').trim() || 'study-material';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}.pdf"`);
  fs.createReadStream(filePath).pipe(res);
});
