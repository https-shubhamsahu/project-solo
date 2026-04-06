const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
    name: { type: String, required: true },
    sets: { type: Number, required: true },
    reps: { type: String, required: true },
    rest_seconds: { type: Number, required: true },
    tips: { type: String }
});

const daySchema = new mongoose.Schema({
    day: { type: Number, required: true },
    week: { type: Number, required: true },
    phase: { type: String, required: true },
    type: { type: String, enum: ['push', 'pull', 'legs', 'full', 'rest'], required: true },
    exercises: [exerciseSchema]
});

const planSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isMasterPlan: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true },
    days: [daySchema],
    followersCount: { type: Number, default: 0 },
    createdByAdmin: { type: Boolean, default: false }
}, { timestamps: true });

// Schema to track individual user progress against a plan
const userProgressSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    completedDays: [{
        dayNumber: Number,
        completedAt: { type: Date, default: Date.now }
    }],
    isMasterProgress: { type: Boolean, default: false } // Only true for the admin/owner tracking their own master plan
}, { timestamps: true });

const Plan = mongoose.model('Plan', planSchema);
const UserPlanProgress = mongoose.model('UserPlanProgress', userProgressSchema);

module.exports = { Plan, UserPlanProgress };
