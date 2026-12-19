import type { ExerciseRef } from "./types.js";

/**
 * Friendly exercise name -> Garmin exercise category/name pair.
 *
 * Ported from the pranciskus/garmin-workouts-mcp alias table. Garmin's own
 * enum values are UPPER_SNAKE_CASE strings (they follow the FIT SDK exercise
 * tables). Keys must already be in normalized form (see `normalizeAlias`).
 *
 * Not yet confirmed against a payload captured from Garmin's own client:
 * every entry from "squat" through "lateral raise" in the second block was
 * added here (not in the reference table) and uses FIT SDK names from memory.
 * Verify with a live round-trip before trusting them.
 */
export const EXERCISE_ALIASES = {
  // --- ported from the reference implementation ---
  "bench press": { category: "BENCH_PRESS", exerciseName: "BENCH_PRESS" },
  "flat db press": { category: "BENCH_PRESS", exerciseName: "DUMBBELL_BENCH_PRESS" },
  "dumbbell bench press": { category: "BENCH_PRESS", exerciseName: "DUMBBELL_BENCH_PRESS" },
  "incline db press": { category: "BENCH_PRESS", exerciseName: "INCLINE_DUMBBELL_BENCH_PRESS" },
  "incline dumbbell bench press": { category: "BENCH_PRESS", exerciseName: "INCLINE_DUMBBELL_BENCH_PRESS" },
  "hack squat": { category: "SQUAT", exerciseName: "BARBELL_HACK_SQUAT" },
  "leg press": { category: "SQUAT", exerciseName: "LEG_PRESS" },
  "romanian deadlift": { category: "DEADLIFT", exerciseName: "BARBELL_STRAIGHT_LEG_DEADLIFT" },
  rdl: { category: "DEADLIFT", exerciseName: "BARBELL_STRAIGHT_LEG_DEADLIFT" },
  "seated hamstring curl": { category: "LEG_CURL", exerciseName: "LEG_CURL" },
  "leg curl": { category: "LEG_CURL", exerciseName: "LEG_CURL" },
  // Category CRUNCH for leg extensions is as in the reference table; it looks odd.
  "leg extension": { category: "CRUNCH", exerciseName: "LEG_EXTENSIONS" },
  "leg extensions": { category: "CRUNCH", exerciseName: "LEG_EXTENSIONS" },
  "t bar row": { category: "ROW", exerciseName: "T_BAR_ROW" },
  "seated cable row": { category: "ROW", exerciseName: "SEATED_CABLE_ROW" },
  row: { category: "ROW", exerciseName: "ROW" },
  "lat pulldown": { category: "PULL_UP", exerciseName: "LAT_PULLDOWN" },
  "wide grip lat pulldown": { category: "PULL_UP", exerciseName: "WIDE_GRIP_LAT_PULLDOWN" },
  "pull up": { category: "PULL_UP", exerciseName: "PULL_UP" },
  "seated db shoulder press": { category: "SHOULDER_PRESS", exerciseName: "SEATED_DUMBBELL_SHOULDER_PRESS" },
  // "SHOULDER_PRESS"/"SHOULDER_PRESS" is NOT a real Garmin enum - verified
  // live 2026-12-21: 200 OK but came back with an empty exerciseName.
  // Points "shoulder press" at the verified standing DB variant instead.
  "shoulder press": { category: "SHOULDER_PRESS", exerciseName: "ALTERNATING_DUMBBELL_SHOULDER_PRESS" },
  "db shoulder press": { category: "SHOULDER_PRESS", exerciseName: "ALTERNATING_DUMBBELL_SHOULDER_PRESS" },
  "dumbbell shoulder press": { category: "SHOULDER_PRESS", exerciseName: "ALTERNATING_DUMBBELL_SHOULDER_PRESS" },
  "ez bar skull crusher": { category: "TRICEPS_EXTENSION", exerciseName: "LYING_EZ_BAR_TRICEPS_EXTENSION" },
  "skull crusher": { category: "TRICEPS_EXTENSION", exerciseName: "LYING_EZ_BAR_TRICEPS_EXTENSION" },
  "ez bar curl": { category: "CURL", exerciseName: "STANDING_EZ_BAR_BICEPS_CURL" },
  "db bicep curl": { category: "CURL", exerciseName: "STANDING_ALTERNATING_DUMBBELL_CURLS" },
  "dumbbell curl": { category: "CURL", exerciseName: "STANDING_ALTERNATING_DUMBBELL_CURLS" },
  "db lateral raise": { category: "LATERAL_RAISE", exerciseName: "LEANING_DUMBBELL_LATERAL_RAISE" },
  "dumbbell lateral raise": { category: "LATERAL_RAISE", exerciseName: "LEANING_DUMBBELL_LATERAL_RAISE" },
  "seated calf raise": { category: "CALF_RAISE", exerciseName: "SEATED_CALF_RAISE" },
  "cable crunch": { category: "CRUNCH", exerciseName: "KNEELING_CABLE_CRUNCH" },
  crunch: { category: "CRUNCH", exerciseName: "CRUNCH" },

  // --- added here; names unverified (see note above) ---
  squat: { category: "SQUAT", exerciseName: "BARBELL_BACK_SQUAT" },
  "back squat": { category: "SQUAT", exerciseName: "BARBELL_BACK_SQUAT" },
  deadlift: { category: "DEADLIFT", exerciseName: "BARBELL_DEADLIFT" },
  "overhead press": { category: "SHOULDER_PRESS", exerciseName: "OVERHEAD_BARBELL_PRESS" },
  "bent row": { category: "ROW", exerciseName: "ROW" },
  "bent over row": { category: "ROW", exerciseName: "ROW" },
  "lateral raise": { category: "LATERAL_RAISE", exerciseName: "LEANING_DUMBBELL_LATERAL_RAISE" },

  // Verified live 2026-12-18 against a real GHD/glute-ham-raise substitute
  // (user had no leg curl machine): "GOOD_MORNING" is the only hip-hinge
  // LEG_CURL exerciseName confirmed to round-trip. Candidates that sounded
  // plausible but are NOT real Garmin enums - "GLUTE_HAM_RAISE" and
  // "NORDIC_HAMSTRING_CURL" - were silently accepted by the create API
  // (200 OK) but came back with an EMPTY exerciseName on fetch, i.e. Garmin
  // drops unknown exerciseName values without erroring. Never trust a
  // 200 OK alone for a new enum guess - always fetch the created workout
  // back and confirm exerciseName is non-empty before trusting it.
  "ghd raise": { category: "LEG_CURL", exerciseName: "GOOD_MORNING" },
  "glute ham raise": { category: "LEG_CURL", exerciseName: "GOOD_MORNING" },
  "good morning": { category: "LEG_CURL", exerciseName: "GOOD_MORNING" },

  // Verified live 2026-12-21 (same round-trip method as above).
  "reverse flye": { category: "FLYE", exerciseName: "REVERSE_FLYE" },
  "push up": { category: "PUSH_UP", exerciseName: "PUSH_UP" },
  "push ups": { category: "PUSH_UP", exerciseName: "PUSH_UP" },
  "db floor press": { category: "BENCH_PRESS", exerciseName: "DUMBBELL_FLOOR_PRESS" },
  "dumbbell floor press": { category: "BENCH_PRESS", exerciseName: "DUMBBELL_FLOOR_PRESS" },
} as const satisfies Record<string, ExerciseRef>;

export type ExerciseAlias = keyof typeof EXERCISE_ALIASES;
export type KnownExerciseCategory = (typeof EXERCISE_ALIASES)[ExerciseAlias]["category"];
export type KnownExerciseName = (typeof EXERCISE_ALIASES)[ExerciseAlias]["exerciseName"];

/** Lowercase, treat `-`/`_` as spaces, collapse whitespace. */
export function normalizeAlias(value: string): string {
  return value.trim().toLowerCase().replace(/[-_]/g, " ").split(/\s+/).filter(Boolean).join(" ");
}

export interface ExerciseResolution {
  query: string;
  normalizedQuery: string;
  matched: boolean;
  mapping: ExerciseRef | null;
  suggestions: { alias: string; mapping: ExerciseRef }[];
}

const aliasEntries = Object.entries(EXERCISE_ALIASES) as [string, ExerciseRef][];

/** Look up a friendly name. Never throws; unmatched queries get suggestions. */
export function resolveStrengthExercise(query: string): ExerciseResolution {
  const normalizedQuery = normalizeAlias(query);
  const direct = Object.hasOwn(EXERCISE_ALIASES, normalizedQuery)
    ? (EXERCISE_ALIASES as Record<string, ExerciseRef>)[normalizedQuery]
    : undefined;
  if (direct) {
    return { query, normalizedQuery, matched: true, mapping: { ...direct }, suggestions: [] };
  }

  const tokens = normalizedQuery.split(" ").filter(Boolean);
  const suggestions = aliasEntries
    .filter(([alias]) => {
      if (!tokens.length) return false;
      const aliasTokens = alias.split(" ");
      return tokens.some((t) => aliasTokens.includes(t)) || alias.includes(normalizedQuery);
    })
    .slice(0, 5)
    .map(([alias, mapping]) => ({ alias, mapping: { ...mapping } }));

  return { query, normalizedQuery, matched: false, mapping: null, suggestions };
}

/**
 * Resolve a step's `exercise` field - either a friendly alias or an explicit
 * Garmin category/exerciseName pair - into the pair to send. Throws a clear
 * error for an alias that isn't in the table.
 */
export function resolveExerciseRef(exercise: string | ExerciseRef): ExerciseRef {
  if (typeof exercise !== "string") {
    return { category: exercise.category, exerciseName: exercise.exerciseName };
  }
  const result = resolveStrengthExercise(exercise);
  if (result.mapping) return result.mapping;

  const close = result.suggestions.map((s) => s.alias);
  throw new Error(
    `Unsupported exercise alias: "${exercise}". ` +
      "Use resolve_supported_strength_exercise to look one up, or pass an explicit {category, exerciseName} pair of Garmin enum values." +
      (close.length ? ` Close matches: ${close.join(", ")}.` : "")
  );
}
