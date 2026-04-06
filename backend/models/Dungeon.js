const mongoose = require('mongoose');

const dungeonSchema = new mongoose.Schema({
    name:        { type: String, required: true },
    description: { type: String, required: true },
    rank:        { type: String, enum: ['F','E','D','C','B','A','S'], default: 'F' },
    exercises: [{
        name:       String,
        sets:       Number,
        reps:       String, // e.g. "10-15" or "failure"
        restSeconds:Number
    }],
    xpReward:   { type: Number, required: true },
    statReward: {
        strength: { type: Number, default: 0 },
        agility:  { type: Number, default: 0 },
        stamina:  { type: Number, default: 0 },
        focus:    { type: Number, default: 0 }
    },
    estimatedMinutes: { type: Number, default: 30 },
    isGlobal: { type: Boolean, default: true }
});

// Per-user dungeon clear tracking
const userDungeonSchema = new mongoose.Schema({
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dungeonId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Dungeon', required: true },
    clearedAt:  { type: Date, default: Date.now },
    timeSpentMinutes: Number
});

const Dungeon     = mongoose.model('Dungeon', dungeonSchema);
const UserDungeon = mongoose.model('UserDungeon', userDungeonSchema);

module.exports = { Dungeon, UserDungeon };
