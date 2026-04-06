const mongoose = require('mongoose');

const questSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: {
        type: String,
        enum: ['DAILY', 'WEEKLY', 'PENALTY', 'SPECIAL'],
        default: 'DAILY'
    },
    difficulty: {
        type: String,
        enum: ['E', 'D', 'C', 'B', 'A', 'S'],
        default: 'E'
    },
    xpReward: { type: Number, required: true, min: 0 },
    statReward: {
        strength: { type: Number, default: 0 },
        agility:  { type: Number, default: 0 },
        stamina:  { type: Number, default: 0 },
        focus:    { type: Number, default: 0 }
    },
    isGlobal: { type: Boolean, default: true }, // system-defined quests
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
});

// Per-user quest completion tracking
const userQuestSchema = new mongoose.Schema({
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    questId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Quest', required: true },
    completed:   { type: Boolean, default: false },
    completedAt: { type: Date },
    assignedDate:{ type: String } // "YYYY-MM-DD" for daily reset tracking
});

userQuestSchema.index({ userId: 1, questId: 1, assignedDate: 1 }, { unique: true });

const Quest    = mongoose.model('Quest', questSchema);
const UserQuest = mongoose.model('UserQuest', userQuestSchema);

module.exports = { Quest, UserQuest };
