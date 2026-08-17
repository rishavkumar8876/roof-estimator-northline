import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { getPublicConfig } from '../controllers/configController.js';
import { createEstimate } from '../controllers/estimateController.js';
import { login } from '../controllers/authController.js';

const router = Router();

router.get('/config', asyncHandler(getPublicConfig));
router.post('/estimate', asyncHandler(createEstimate));
router.post('/auth/login', asyncHandler(login));

export default router;
