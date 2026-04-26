const express = require('express');
const router = express.Router();
const vectorsController = require('../controllers/vectors.controller');

router.get('/', vectorsController.getVectors);
router.post('/query', vectorsController.queryVectors);

module.exports = router;
