const express = require('express');
const router = express.Router();
const Bid = require('../models/bid');

// Get all bids for an item
router.get('/item/:itemId', async (req, res) => {
    try {
        const bids = await Bid.find({ item: req.params.itemId }).populate('user');
        res.json(bids);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create new bid
router.post('/', async (req, res) => {
    const bid = new Bid({
        amount: req.body.amount,
        item: req.body.itemId,
        user: req.body.userId
    });

    try {
        const newBid = await bid.save();
        res.status(201).json(newBid);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;