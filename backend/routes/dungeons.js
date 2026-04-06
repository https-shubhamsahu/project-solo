const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Dungeon, UserDungeon } = require('../models/Dungeon');
const User = require('../models/User');

// Seed default dungeons
const DEFAULT_DUNGEONS = [
    {
        name: 'The Beginner\'s Cave',
        description: 'Your first test. A simple dungeon for those who dare to begin.',
        rank: 'F',
        estimatedMinutes: 20,
        xpReward: 80,
        statReward: { strength: 1, stamina: 1 },
        exercises: [
            { name: 'Push-ups', sets: 3, reps: '10', restSeconds: 60 },
            { name: 'Bodyweight Squats', sets: 3, reps: '15', restSeconds: 60 },
            { name: 'Plank Hold', sets: 3, reps: '30 seconds', restSeconds: 45 }
        ]
    },
    {
        name: 'Shadow Sprint Gate',
        description: 'Channel your inner hunter. Speed and endurance are your weapons.',
        rank: 'F',
        estimatedMinutes: 25,
        xpReward: 100,
        statReward: { agility: 2, stamina: 1 },
        exercises: [
            { name: 'High Knees', sets: 4, reps: '30 seconds', restSeconds: 30 },
            { name: 'Jump Squats', sets: 3, reps: '12', restSeconds: 60 },
            { name: 'Mountain Climbers', sets: 3, reps: '20', restSeconds: 45 }
        ]
    },
    {
        name: 'Iron Will Chamber',
        description: 'Only the disciplined survive. Pure strength, no shortcuts.',
        rank: 'E',
        estimatedMinutes: 35,
        xpReward: 150,
        statReward: { strength: 3, stamina: 1 },
        exercises: [
            { name: 'Diamond Push-ups', sets: 4, reps: '8', restSeconds: 90 },
            { name: 'Pike Push-ups', sets: 3, reps: '10', restSeconds: 90 },
            { name: 'Tricep Dips', sets: 3, reps: '12', restSeconds: 60 },
            { name: 'Wide Push-ups', sets: 3, reps: 'failure', restSeconds: 90 }
        ]
    },
    {
        name: 'Endurance Labyrinth',
        description: 'A dungeon that breaks the weak. Your stamina will be forged.',
        rank: 'E',
        estimatedMinutes: 40,
        xpReward: 180,
        statReward: { stamina: 3, agility: 1 },
        exercises: [
            { name: 'Burpees', sets: 5, reps: '10', restSeconds: 60 },
            { name: 'Jump Lunges', sets: 4, reps: '12', restSeconds: 60 },
            { name: 'Box Jumps (or Jump Squats)', sets: 3, reps: '15', restSeconds: 90 },
            { name: 'Running in Place', sets: 3, reps: '60 seconds', restSeconds: 30 }
        ]
    },
    {
        name: 'The Mental Fortress',
        description: 'Your mind is the greatest dungeon. Conquer it.',
        rank: 'D',
        estimatedMinutes: 30,
        xpReward: 200,
        statReward: { focus: 4, strength: 1 },
        exercises: [
            { name: 'Slow Breathing (4-7-8)', sets: 5, reps: '3 cycles', restSeconds: 30 },
            { name: 'Wall Sit Hold', sets: 4, reps: '60 seconds', restSeconds: 60 },
            { name: 'Slow Negative Push-ups', sets: 3, reps: '8', restSeconds: 90 },
            { name: 'Mindful Stretching', sets: 1, reps: '10 minutes', restSeconds: 0 }
        ]
    },
    {
        name: 'S-Rank Shadow Trial',
        description: 'The trial reserved for the truly elite. Finish if you can.',
        rank: 'S',
        estimatedMinutes: 60,
        xpReward: 500,
        statReward: { strength: 5, agility: 3, stamina: 4, focus: 3 },
        exercises: [
            { name: '100 Push-ups (any variation)', sets: 1, reps: '100 total', restSeconds: 0 },
            { name: '100 Squats', sets: 1, reps: '100 total', restSeconds: 0 },
            { name: '100 Sit-ups', sets: 1, reps: '100 total', restSeconds: 0 },
            { name: '10km Run (or 60min cardio)', sets: 1, reps: '1', restSeconds: 0 }
        ]
    }
];

async function seedDungeons() {
    const count = await Dungeon.countDocuments({ isGlobal: true });
    if (count === 0) {
        await Dungeon.insertMany(DEFAULT_DUNGEONS.map(d => ({ ...d, isGlobal: true })));
        console.log('✅ Default dungeons seeded');
    }
}
seedDungeons().catch(console.error);

// @route  GET /api/dungeons
// @desc   Get all dungeons with user's clear count
// @access Private
router.get('/', protect, async (req, res) => {
    try {
        const dungeons = await Dungeon.find({ isGlobal: true }).sort({ rank: 1 });
        const userClears = await UserDungeon.find({ userId: req.user.id });

        const clearMap = {};
        userClears.forEach(c => {
            clearMap[c.dungeonId.toString()] = (clearMap[c.dungeonId.toString()] || 0) + 1;
        });

        const result = dungeons.map(d => ({
            id: d._id,
            name: d.name,
            description: d.description,
            rank: d.rank,
            exercises: d.exercises,
            xpReward: d.xpReward,
            statReward: d.statReward,
            estimatedMinutes: d.estimatedMinutes,
            clearCount: clearMap[d._id.toString()] || 0
        }));

        res.json({ success: true, dungeons: result });
    } catch (error) {
        console.error('Get dungeons error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  GET /api/dungeons/:id
// @desc   Get single dungeon details
// @access Private
router.get('/:id', protect, async (req, res) => {
    try {
        const dungeon = await Dungeon.findById(req.params.id);
        if (!dungeon) return res.status(404).json({ success: false, message: 'Dungeon not found' });
        const clears = await UserDungeon.countDocuments({ userId: req.user.id, dungeonId: dungeon._id });
        res.json({ success: true, dungeon: { ...dungeon.toObject(), clearCount: clears } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  POST /api/dungeons/custom/clear
// @desc   Mark custom dungeon as cleared, award custom XP + stats
// @access Private
router.post('/custom/clear', protect, async (req, res) => {
    try {
        const { xpReward, stats, name } = req.body;
        const user = await User.findById(req.user.id);

        // Limit custom XP to prevent exploiting (e.g., max 1000 per clear)
        const awardedXp = Math.min(Number(xpReward) || 100, 1000);
        
        user.xp += awardedXp;
        user.totalXp = (user.totalXp || 0) + awardedXp;

        while (user.xp >= user.xpToNextLevel) {
            user.xp -= user.xpToNextLevel;
            user.level += 1;
            user.xpToNextLevel = Math.floor(user.xpToNextLevel * 1.5);
            user.checkRankUp();
        }

        // Award custom stats ("ALL +5")
        const allBoost = stats?.find(s => s.stat === 'ALL')?.boost || 5;
        user.stats.strength += allBoost;
        user.stats.agility  += allBoost;
        user.stats.stamina  += allBoost;
        user.stats.focus    += allBoost;

        await user.updateStreak();
        await user.save();

        res.json({
            success: true,
            message: `Custom Dungeon cleared: ${name || 'Custom Workout'}!`,
            xpGained: awardedXp,
            statReward: { strength: allBoost, agility: allBoost, stamina: allBoost, focus: allBoost },
            user: {
                id: user._id, level: user.level, rank: user.rank,
                xp: user.xp, xpToNextLevel: user.xpToNextLevel,
                stats: user.stats, streak: user.streak, titles: user.titles
            }
        });
    } catch (error) {
        console.error('Clear custom dungeon error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  POST /api/dungeons/:id/clear
// @desc   Mark dungeon as cleared, award XP + stats
// @access Private
router.post('/:id/clear', protect, async (req, res) => {
    try {
        const dungeon = await Dungeon.findById(req.params.id);
        if (!dungeon) return res.status(404).json({ success: false, message: 'Dungeon not found' });

        const { timeSpentMinutes } = req.body;

        // Check user rank is high enough (optional gate)
        const rankOrder = ['F','E','D','C','B','A','S'];
        const user = await User.findById(req.user.id);
        const userRankIdx   = rankOrder.indexOf(user.rank);
        const dungeonRankIdx = rankOrder.indexOf(dungeon.rank);

        if (dungeonRankIdx > userRankIdx + 1) {
            return res.status(403).json({
                success: false,
                message: `Your rank (${user.rank}) is too low for this dungeon (${dungeon.rank})`
            });
        }

        // Record the clear
        await UserDungeon.create({
            userId: req.user.id,
            dungeonId: dungeon._id,
            timeSpentMinutes: timeSpentMinutes || dungeon.estimatedMinutes
        });

        // Award XP
        user.xp += dungeon.xpReward;
        user.totalXp = (user.totalXp || 0) + dungeon.xpReward;

        while (user.xp >= user.xpToNextLevel) {
            user.xp -= user.xpToNextLevel;
            user.level += 1;
            user.xpToNextLevel = Math.floor(user.xpToNextLevel * 1.5);
            user.checkRankUp();
        }

        // Award stats
        if (dungeon.statReward.strength) user.stats.strength += dungeon.statReward.strength;
        if (dungeon.statReward.agility)  user.stats.agility  += dungeon.statReward.agility;
        if (dungeon.statReward.stamina)  user.stats.stamina  += dungeon.statReward.stamina;
        if (dungeon.statReward.focus)    user.stats.focus    += dungeon.statReward.focus;

        await user.updateStreak();
        await user.save();

        res.json({
            success: true,
            message: `Dungeon cleared: ${dungeon.name}!`,
            xpGained: dungeon.xpReward,
            statReward: dungeon.statReward,
            user: {
                id: user._id, level: user.level, rank: user.rank,
                xp: user.xp, xpToNextLevel: user.xpToNextLevel,
                stats: user.stats, streak: user.streak, titles: user.titles
            }
        });
    } catch (error) {
        console.error('Clear dungeon error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
