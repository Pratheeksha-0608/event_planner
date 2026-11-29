const express = require('express');
const controller = require('../controllers/occasion.controller');
const {
  pickAllowedFields,
  validateObjectId,
  validateDateField,
} = require('../middleware/validateOccasion');

const router = express.Router();

router.route('/')
  .get(controller.listOccasions)
  .post(pickAllowedFields, validateDateField, controller.createOccasion);

router.route('/:id')
  .get(validateObjectId, controller.getOccasion)
  .put(validateObjectId, pickAllowedFields, validateDateField, controller.updateOccasion)
  .delete(validateObjectId, controller.deleteOccasion);

module.exports = router;
