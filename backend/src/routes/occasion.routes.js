const express = require('express');
const controller = require('../controllers/occasion.controller');
const auth = require('../middleware/auth.middleware');
const {
  pickAllowedFields,
  validateObjectId,
  validateDateField,
} = require('../middleware/validateOccasion');

const router = express.Router();
router.use(auth);

router.route('/')
  .get(controller.listOccasions)
  .post(pickAllowedFields, validateDateField, controller.createOccasion);

router.route('/:id')
  .get(validateObjectId, controller.getOccasion)
  .put(validateObjectId, pickAllowedFields, validateDateField, controller.updateOccasion)
  .delete(validateObjectId, controller.deleteOccasion);

module.exports = router;
