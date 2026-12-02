const crypto = require('crypto');
const express = require('express');
const router = express.Router();

const { getLeadDetails } = require('../services/metaService');
const { saveLead } = require('../services/leadService');
const { getIO } = require('../sockets/socket');

const verifySignature = (req) => {
    const appSecret = process.env.META_APP_SECRET;
    if (!appSecret || appSecret === 'your_app_secret') {
        return true;
    }

    const signature = req.headers['x-hub-signature-256'];
    if (!signature || !req.rawBody) {
        return false;
    }

    const expected = 'sha256=' + crypto
        .createHmac('sha256', appSecret)
        .update(req.rawBody)
        .digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);

    if (sigBuf.length !== expBuf.length) {
        return false;
    }

    return crypto.timingSafeEqual(sigBuf, expBuf);
};

router.get('/', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
});

router.post('/', async (req, res) => {
    try {
        if (!verifySignature(req)) {
            return res.sendStatus(403);
        }

        const body = req.body;

        if (body.object !== 'page') {
            return res.sendStatus(404);
        }

        for (const entry of body.entry || []) {
            for (const change of entry.changes || []) {
                if (change.field === 'leadgen' && change.value?.leadgen_id) {
                    const leadDetails = await getLeadDetails(change.value.leadgen_id);
                    const savedLead = saveLead(leadDetails);

                    if (savedLead) {
                        getIO().emit('new_lead', savedLead);
                    }
                }
            }
        }

        return res.status(200).send('EVENT_RECEIVED');
    } catch (error) {
        console.error('Webhook error:', error.message);
        return res.sendStatus(500);
    }
});

module.exports = router;
