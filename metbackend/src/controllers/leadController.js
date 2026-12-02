
const { getAllLeads, saveLead } = require('../services/leadService');
const { getIO } = require('../sockets/socket');

const fetchLeads = (req, res) => {
    try {
        const leads = getAllLeads();
        res.status(200).json(leads);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createLead = (req, res) => {
    try {
        const { lead_id, name, email, phone, created_at } = req.body;

        if (!lead_id) {
            return res.status(400).json({
                message: 'Lead ID is required'
            });
        }

        const lead = saveLead({
            lead_id,
            name: name || '',
            email: email || '',
            phone: phone || '',
            created_at: created_at || new Date().toISOString()
        });

        if (!lead) {
            return res.status(409).json({
                message: 'Lead already exists'
            });
        }

        getIO().emit('new_lead', lead);

        res.status(201).json(lead);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const sampleLeads = [
    { name: 'Rohan Kulkarni', email: 'rohan.kulkarni@gmail.com', phone: '9876543210' },
    { name: 'Priya Menon', email: 'priya.menon@gmail.com', phone: '9845012345' },
    { name: 'Aarav Nair', email: 'aarav.nair@gmail.com', phone: '9820123456' },
    { name: 'Ananya Iyer', email: 'ananya.iyer@gmail.com', phone: '9811234567' },
    { name: 'Karthik Sharma', email: 'karthik.sharma@gmail.com', phone: '9898765432' }
];

const createTestLead = (req, res) => {
    try {
        const sample = sampleLeads[Math.floor(Math.random() * sampleLeads.length)];
        const lead = {
            lead_id: `LEAD_${Date.now()}`,
            name: sample.name,
            email: sample.email,
            phone: sample.phone,
            created_at: new Date().toISOString()
        };

        const savedLead = saveLead(lead);

        if (!savedLead) {
            return res.status(409).json({
                message: 'Lead already exists'
            });
        }

        getIO().emit('new_lead', savedLead);

        res.status(201).json({
            message: 'Test lead created successfully',
            lead: savedLead
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    fetchLeads,
    createLead,
    createTestLead
};
