
const axios = require('axios');

const getLeadDetails = async (leadId) => {
    try {
        const response = await axios.get(
            `https://graph.facebook.com/v22.0/${leadId}`,
            {
                params: {
                    access_token: process.env.META_ACCESS_TOKEN
                }
            }
        );

        const fields = response.data.field_data || [];

        const lead = {};

        fields.forEach((field) => {
            lead[field.name] = field.values?.[0] || '';
        });

        return {
            lead_id: response.data.id,
            name: lead.full_name || '',
            email: lead.email || '',
            phone: lead.phone_number || '',
            created_at: response.data.created_time || new Date().toISOString()
        };

    } catch (error) {
        console.error(
            'Error fetching Meta lead:',
            error.response?.data || error.message
        );

        throw error;
    }
};

module.exports = { getLeadDetails };
