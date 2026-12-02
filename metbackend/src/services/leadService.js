
const db = require('../config/database');

const saveLead = (lead) => {
    const query = `
        INSERT OR IGNORE INTO leads
        (lead_id, name, email, phone, created_at)
        VALUES (?, ?, ?, ?, ?)
    `;

    const result = db.prepare(query).run(
        lead.lead_id,
        lead.name,
        lead.email,
        lead.phone,
        lead.created_at
    );

    if (result.changes === 0) {
        return null;
    }

    return db.prepare(
        'SELECT * FROM leads WHERE lead_id = ?'
    ).get(lead.lead_id);
};

const getAllLeads = () => {
    return db.prepare(
        'SELECT * FROM leads ORDER BY created_at DESC'
    ).all();
};

module.exports = {
    saveLead,
    getAllLeads
};
