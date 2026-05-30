// Vercel Serverless Function for /api/history
let history = []; // Ephemeral in-memory history cache (fallback is localStorage on client side)

module.exports = (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method === 'GET') {
        return res.status(200).json(history);
    }

    if (req.method === 'POST') {
        let entry = req.body;
        if (typeof entry === 'string') {
            try {
                entry = JSON.parse(entry);
            } catch (e) {
                return res.status(400).json({ error: 'Invalid JSON body' });
            }
        }
        if (!entry || !entry.expression || !entry.result) {
            return res.status(400).json({ error: 'Invalid calculation entry' });
        }
        history.unshift(entry);
        if (history.length > 50) {
            history = history.slice(0, 50);
        }
        return res.status(200).json({ success: true, history });
    }

    if (req.method === 'DELETE') {
        history = [];
        return res.status(200).json({ success: true, history: [] });
    }

    return res.status(405).json({ error: 'Method not allowed' });
};
