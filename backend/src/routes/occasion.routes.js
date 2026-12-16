const express = require('express');
const L = require('../middleware/rateLimiter.js');
const { checkEventQuota } = require('../middleware/eventQuota.js');
const controller = require('../controllers/occasion.controller');
const auth = require('../middleware/auth.middleware');
const {
  pickAllowedFields,
  validateObjectId,
  validateDateField,
} = require('../middleware/validateOccasion');

const router = express.Router();
router.use(L.writeIpBackstop);
router.use(auth);

router.route('/')
  .get(L.readUserLimiter,controller.listOccasions)
  .post(L.createBurstLimiter,        // 3. per-user rate limits
    L.createHourlyLimiter,
    pickAllowedFields,
    validateDateField,
    checkEventQuota,
     controller.createOccasion);

router.route('/:id')
  .get(L.readUserLimiter,validateObjectId, controller.getOccasion)
  .put(L.modifyLimiter,validateObjectId, pickAllowedFields, validateDateField, controller.updateOccasion)
  .delete(L.modifyLimiter,validateObjectId, controller.deleteOccasion);

module.exports = router;
