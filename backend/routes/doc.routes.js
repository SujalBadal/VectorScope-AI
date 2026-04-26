const express = require('express');
const router = express.Router();
const docController = require('../controllers/doc.controller');

router.post('/insert', docController.insertDoc);
router.get('/list', docController.listDocs);
router.delete('/delete/:id', docController.deleteDoc);
router.post('/ask', docController.askQuestion);

module.exports = router;
