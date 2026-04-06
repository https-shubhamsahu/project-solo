const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Plan, UserPlanProgress } = require('../models/Plan');
const User = require('../models/User');

const MASTER_PLAN_DATA = require('./masterPlanData');

// Ensure Master Plan exists
async function seedMasterPlan() {
    try {
        const count = await Plan.countDocuments({ isMasterPlan: true });
        if (count === 0) {
            // we need an admin or just find the first user
            const firstUser = await User.findOne();
            if (firstUser) {
                const masterPlan = new Plan({
                    title: "21-Day Arise Protocol",
                    description: "Body recomposition master plan. Fat loss + muscle building.",
                    creatorId: firstUser._id,
                    isMasterPlan: true,
                    isPublic: true,
                    days: MASTER_PLAN_DATA,
                    createdByAdmin: true,
                    followersCount: 0
                });
                await masterPlan.save();
                
                // Add initial progress for the master
                const masterProgress = new UserPlanProgress({
                    userId: firstUser._id,
                    planId: masterPlan._id,
                    completedDays: [],
                    isMasterProgress: true
                });
                await masterProgress.save();
                console.log('✅ Master Plan seeded');
            }
        }
    } catch (e) {
        console.error('Failed to seed master plan', e);
    }
}
// wait a bit for db connection then seed
setTimeout(seedMasterPlan, 5000);

// @route  GET /api/plans/master
// @desc   Get the master plan with user's progress and master's progress
// @access Private
router.get('/master', protect, async (req, res) => {
    try {
        const plan = await Plan.findOne({ isMasterPlan: true }).populate('creatorId', 'name username');
        if (!plan) return res.status(404).json({ success: false, message: 'Master Plan not found' });

        const userProgress = await UserPlanProgress.findOne({ userId: req.user.id, planId: plan._id });
        const masterProgress = await UserPlanProgress.findOne({ planId: plan._id, isMasterProgress: true });

        res.json({
            success: true,
            plan,
            userProgress: userProgress ? userProgress.completedDays.map(d => d.dayNumber) : [],
            masterProgress: masterProgress ? masterProgress.completedDays.map(d => d.dayNumber) : [],
            isFollowing: !!userProgress,
            isMasterUser: req.user.id.toString() === plan.creatorId._id.toString()
        });
    } catch (error) {
        console.error('Get master plan error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  POST /api/plans/:planId/clone
// @desc   Follow/clone a plan
// @access Private
router.post('/:planId/clone', protect, async (req, res) => {
    try {
        const planId = req.params.planId;
        const exists = await UserPlanProgress.findOne({ userId: req.user.id, planId });
        if (exists) {
            return res.status(400).json({ success: false, message: 'Already following this plan' });
        }

        const progress = new UserPlanProgress({
            userId: req.user.id,
            planId,
            completedDays: []
        });
        await progress.save();

        await Plan.findByIdAndUpdate(planId, { $inc: { followersCount: 1 } });

        res.json({ success: true, message: 'Successfully started plan' });
    } catch (error) {
        console.error('Clone plan error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route  POST /api/plans/:planId/progress
// @desc   Mark a day as complete
// @access Private
router.post('/:planId/progress', protect, async (req, res) => {
    try {
        const { planId } = req.params;
        const { dayNumber } = req.body;

        const plan = await Plan.findById(planId);
        if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

        const isMaster = (req.user.id.toString() === plan.creatorId.toString()) && plan.isMasterPlan;

        let progress = await UserPlanProgress.findOne({ 
            planId,
            ...(isMaster ? { isMasterProgress: true } : { userId: req.user.id })
        });

        if (!progress) {
            return res.status(400).json({ success: false, message: 'Must follow plan first' });
        }

        const alreadyDone = progress.completedDays.find(d => d.dayNumber === dayNumber);
        if (alreadyDone) {
            return res.status(400).json({ success: false, message: 'Day already completed' });
        }

        progress.completedDays.push({ dayNumber, completedAt: new Date() });
        await progress.save();

        // Optional: award XP for plan day completion
        if (!isMaster || (isMaster && progress.userId.toString() === req.user.id.toString())) {
            const user = await User.findById(req.user.id);
            user.xp += 100; 
            // Simplified XP logic 
            await user.save();
        }

        res.json({ success: true, message: 'Day completed', completedDays: progress.completedDays.map(d => d.dayNumber) });
    } catch (error) {
        console.error('Plan progress error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
