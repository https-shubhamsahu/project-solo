const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Quest, UserQuest } = require('../models/Quest');
const User = require('../models/User');

// Seed default quests (called once on first load)
const DEFAULT_QUESTS = [
    {
        title: 'Morning Push-ups',
        description: 'Complete 30 push-ups to wake up your muscles.',
        type: 'DAILY', difficulty: 'E',
        xpReward: 25, statReward: { strength: 1 }
    },
    {
        title: 'Daily Run',
        description: 'Run or walk for at least 2km outside.',
        type: 'DAILY', difficulty: 'E',
        xpReward: 50, statReward: { stamina: 1, agility: 1 }
    },
    {
        title: 'Mindfulness Session',
        description: 'Meditate or journal for 10 minutes.',
        type: 'DAILY', difficulty: 'E',
        xpReward: 30, statReward: { focus: 2 }
    },
    {
        title: '100 Squats',
        description: 'Complete 100 bodyweight squats throughout the day.',
        type: 'DAILY', difficulty: 'D',
        xpReward: 45, statReward: { strength: 1, agility: 1 }
    },
    {
        title: 'Plank Challenge',
        description: 'Hold a plank for a cumulative total of 3 minutes.',
        type: 'DAILY', difficulty: 'D',
        xpReward: 35, statReward: { stamina: 1, strength: 1 }
    },
    {
        title: 'Weekly Long Run',
        description: 'Run at least 5km in one session.',
        type: 'WEEKLY', difficulty: 'C',
        xpReward: 150, statReward: { stamina: 3, agility: 2 }
    },
    {
        title: 'Weekly Strength Test',
        description: 'Complete 5 sets of push-ups, squats, and lunges to failure.',
        type: 'WEEKLY', difficulty: 'C',
        xpReward: 200, statReward: { strength: 3, stamina: 1 }
    },
];

async function seedQuests() {
    const count = await Quest.countDocuments({ isGlobal: true });
    if (count === 0) {
        await Quest.insertMany(DEFAULT_QUESTS.map(q => ({ ...q, isGlobal: true })));
        console.log('✅ Default quests seeded');
    }
}
seedQuests().catch(console.error);

// Helper: today's date string YYYY-MM-DD
function todayStr() {
    return new Date().toISOString().split('T')[0];
}

// @route  GET /api/quests
// @desc   Get today's daily quests + weekly quests with completion status
// @access Private
router.get('/', protect, async (req, res) => {
    try {
        const quests = await Quest.find({ isGlobal: true });
        const today = todayStr();

        // Get user's completions for today (daily) and this week (weekly)
        const completions = await UserQuest.find({
            userId: req.user.id,
            assignedDate: { $gte: getWeekStart() }
        });

        const completionMap = {};
        completions.forEach(c => {
            completionMap[`${c.questId}_${c.assignedDate}`] = c;
        });

        const result = quests.map(q => {
            const dateKey = q.type === 'WEEKLY' ? getWeekStart() : today;
            const key = `${q._id}_${dateKey}`;
            const completion = completionMap[key];
            return {
                id: q._id,
                title: q.title,
                description: q.description,
                type: q.type,
                difficulty: q.difficulty,
                xpReward: q.xpReward,
                statReward: q.statReward,
                completed: !!(completion && completion.completed),
                completedAt: completion?.completedAt || null
            };
        });

        res.json({ success: true, quests: result });
    } catch (error) {
        console.error('Get quests error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  POST /api/quests/:id/complete
// @desc   Mark a quest as complete, award XP + stats
// @access Private
router.post('/:id/complete', protect, async (req, res) => {
    try {
        const quest = await Quest.findById(req.params.id);
        if (!quest) return res.status(404).json({ success: false, message: 'Quest not found' });

        const today = todayStr();
        const dateKey = quest.type === 'WEEKLY' ? getWeekStart() : today;

        // Check if already completed
        const existing = await UserQuest.findOne({
            userId: req.user.id,
            questId: quest._id,
            assignedDate: dateKey
        });

        if (existing?.completed) {
            return res.status(400).json({ success: false, message: 'Quest already completed' });
        }

        // Record completion
        await UserQuest.findOneAndUpdate(
            { userId: req.user.id, questId: quest._id, assignedDate: dateKey },
            { completed: true, completedAt: new Date() },
            { upsert: true, new: true }
        );

        // Award XP to user
        const user = await User.findById(req.user.id);
        user.xp += quest.xpReward;
        user.totalXp = (user.totalXp || 0) + quest.xpReward;

        // Handle leveling
        while (user.xp >= user.xpToNextLevel) {
            user.xp -= user.xpToNextLevel;
            user.level += 1;
            user.xpToNextLevel = Math.floor(user.xpToNextLevel * 1.5);
            user.checkRankUp();
        }

        // Award stats
        if (quest.statReward.strength) user.stats.strength += quest.statReward.strength;
        if (quest.statReward.agility)  user.stats.agility  += quest.statReward.agility;
        if (quest.statReward.stamina)  user.stats.stamina  += quest.statReward.stamina;
        if (quest.statReward.focus)    user.stats.focus    += quest.statReward.focus;

        // Update streak
        await user.updateStreak();
        await user.save();

        res.json({
            success: true,
            message: 'Quest completed!',
            xpGained: quest.xpReward,
            statReward: quest.statReward,
            user: {
                id: user._id, level: user.level, rank: user.rank,
                xp: user.xp, xpToNextLevel: user.xpToNextLevel,
                stats: user.stats, streak: user.streak, titles: user.titles
            }
        });
    } catch (error) {
        console.error('Complete quest error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  GET /api/quests/history
// @desc   Get user's quest completion history
// @access Private
router.get('/history', protect, async (req, res) => {
    try {
        const history = await UserQuest.find({ userId: req.user.id, completed: true })
            .populate('questId', 'title xpReward type')
            .sort({ completedAt: -1 })
            .limit(30);
        res.json({ success: true, history });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

function getWeekStart() {
    const now = new Date();
    const day = now.getDay(); // 0=Sun
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.setDate(diff)).toISOString().split('T')[0];
}

module.exports = router;
