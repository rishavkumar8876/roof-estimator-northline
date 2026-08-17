import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireOwnerAuth } from '../middleware/auth.js';
import { listLeads, getAdminConfig, updateConfig } from '../controllers/adminController.js';

const router = Router();

router.use(requireOwnerAuth);
router.get('/leads', asyncHandler(listLeads));
router.get('/config', asyncHandler(getAdminConfig));
router.put('/config', asyncHandler(updateConfig));

export default router;
