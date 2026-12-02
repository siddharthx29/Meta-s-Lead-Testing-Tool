
require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');

const { initSocket } = require('./sockets/socket');

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));

initSocket(server);

const leadRoutes = require('./routes/leadRoutes');
const metaWebhook = require('./webhooks/metaWebhook');

app.use('/api/leads', leadRoutes);
app.use('/webhook', metaWebhook);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/privacy', (req, res) => {
    res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Privacy Policy - Lead Dashboard</title></head>
<body>
<h1>Privacy Policy</h1>
<p>Lead Dashboard collects lead contact details (name, email, phone number) submitted through Meta Lead Ads solely for lead management and customer follow-up.</p>
<p>We do not sell or share personal information with third parties. For questions or removal requests, contact nsb566@gmail.com.</p>
</body>
</html>`);
});

app.get('/terms', (req, res) => {
    res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Terms of Service - Lead Dashboard</title></head>
<body>
<h1>Terms of Service</h1>
<p>Lead Dashboard is provided for authorized business lead management and webhook notifications.</p>
<p>For support, contact nsb566@gmail.com.</p>
</body>
</html>`);
});

app.get('/data-deletion', (req, res) => {
    res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>User Data Deletion - Lead Dashboard</title></head>
<body>
<h1>User Data Deletion Instructions</h1>
<p>To request deletion of your lead data stored by Lead Dashboard, send an email to nsb566@gmail.com with your name, email address, or phone number. Requests are processed within 7 business days.</p>
</body>
</html>`);
});

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
