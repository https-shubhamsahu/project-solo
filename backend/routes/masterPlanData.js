const generateExercises = (type, week) => {
    let repsMultiplier = week === 1 ? 1 : week === 2 ? 1.5 : 2;
    let sets = week === 1 ? 3 : week === 2 ? 4 : 5;
    let rest = week === 1 ? 90 : week === 2 ? 60 : 45;

    if (type === 'push') {
        return [
            { name: 'Push-ups', sets, reps: `${Math.floor(10 * repsMultiplier)}`, rest_seconds: rest, tips: 'Keep core tight' },
            { name: 'Dumbbell Shoulder Press', sets, reps: `${Math.floor(12 * repsMultiplier)}`, rest_seconds: rest, tips: 'Use 2-2.5kg dumbbells' },
            { name: 'Tricep Dips (on chair)', sets, reps: `${Math.floor(10 * repsMultiplier)}`, rest_seconds: rest, tips: 'Keep elbows tucked' },
        ];
    } else if (type === 'pull') {
        return [
            { name: 'Pull-ups / Negatives', sets, reps: `${Math.floor(5 * repsMultiplier)}`, rest_seconds: rest, tips: 'Use pull-up bar, control descent' },
            { name: 'Dumbbell Rows', sets, reps: `${Math.floor(12 * repsMultiplier)} per arm`, rest_seconds: rest, tips: 'Squeeze back at top' },
            { name: 'Superman Holds', sets, reps: '30 sec', rest_seconds: rest, tips: 'Lift chest and thighs off mat' },
        ];
    } else if (type === 'legs') {
        return [
            { name: 'Bodyweight Squats', sets, reps: `${Math.floor(20 * repsMultiplier)}`, rest_seconds: rest, tips: 'Go below parallel if possible' },
            { name: 'Lunges', sets, reps: `${Math.floor(10 * repsMultiplier)} per leg`, rest_seconds: rest, tips: 'Keep chest up' },
            { name: 'Plank', sets, reps: `${Math.floor(30 * repsMultiplier)} sec`, rest_seconds: rest, tips: 'Don’t let hips sag' },
        ];
    } else if (type === 'full') {
        return [
            { name: 'Burpees', sets, reps: `${Math.floor(10 * repsMultiplier)}`, rest_seconds: rest, tips: 'Pace yourself' },
            { name: 'Dumbbell Thrusters', sets, reps: `${Math.floor(12 * repsMultiplier)}`, rest_seconds: rest, tips: 'Squat into overhead press' },
            { name: 'Mountain Climbers', sets, reps: `${Math.floor(30 * repsMultiplier)} sec`, rest_seconds: rest, tips: 'Keep constant pace' },
        ];
    }
    return [];
};

const planDays = [];
const splitPattern = ['push', 'pull', 'legs', 'rest', 'push', 'pull', 'full'];
const phaseNames = ['Foundation', 'Intensity', 'Push limits'];

for (let i = 0; i < 21; i++) {
    let dayNumber = i + 1;
    let weekNumber = Math.ceil(dayNumber / 7);
    let type = splitPattern[i % 7];
    
    planDays.push({
        day: dayNumber,
        week: weekNumber,
        phase: phaseNames[weekNumber - 1],
        type: type,
        exercises: generateExercises(type, weekNumber)
    });
}

module.exports = planDays;
