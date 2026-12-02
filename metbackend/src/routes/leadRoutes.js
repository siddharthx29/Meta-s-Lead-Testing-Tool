
const express = require('express');
const router = express.Router();

const {
    fetchLeads,
    createLead,
    createTestLead
} = require('../controllers/leadController');

router.get('/', fetchLeads);
router.post('/', createLead);
router.post('/test-lead', createTestLead);

module.exports = router;
