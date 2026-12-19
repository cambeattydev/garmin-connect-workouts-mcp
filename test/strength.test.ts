import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import { buildWorkoutPayload } from "../src/workout/payload";
import { resolveStrengthExercise } from "../src/workout/exercises";
import type { WorkoutData } from "../src/workout/types";

const fixture = JSON.parse(
  readFileSync(join(import.meta.dirname, "fixtures", "strength-reference-derived.json"), "utf8")
);

const strength = (steps: WorkoutData["steps"]): WorkoutData => ({ name: "Upper", sport: "strength", steps });

const steps = (w: WorkoutData) => buildWorkoutPayload(w).workoutSegments[0].workoutSteps;

describe("strength payload", () => {
  it("encodes warmup, weighted reps step and rest against the fixture", () => {
    const payload = buildWorkoutPayload(
      strength([
        { kind: "step", intensity: "warmup", duration: { type: "lapButton" } },
        {
          kind: "step",
          intensity: "active",
          duration: { type: "reps", value: 8 },
          exercise: "incline db press",
          weight: { value: 22.5, unit: "kg" },
        },
        { kind: "step", intensity: "rest", duration: { type: "time", value: 2, unit: "min" } },
      ])
    );
    expect(payload.sportType).toEqual(fixture.sportType);
    const out = payload.workoutSegments[0].workoutSteps;
    fixture.steps.forEach((fix: any, i: number) => {
      expect(out[i]).toMatchObject(fix);
    });
  });

  it("encodes a simple explicit-enum reps step without weight", () => {
    const [step] = steps(
      strength([
        {
          kind: "step",
          intensity: "active",
          duration: { type: "reps", value: 10 },
          exercise: { category: "ROW", exerciseName: "T_BAR_ROW" },
        },
      ])
    );
    expect(step.endCondition.conditionTypeKey).toBe("reps");
    expect(step.endConditionValue).toBe(10);
    expect(step.category).toBe("ROW");
    expect(step.exerciseName).toBe("T_BAR_ROW");
    expect(step.weightValue).toBeUndefined();
  });

  it.each([
    ["squat", "SQUAT"],
    ["Bench Press", "BENCH_PRESS"],
    ["pull-up", "PULL_UP"],
    ["overhead_press", "SHOULDER_PRESS"],
    ["deadlift", "DEADLIFT"],
    ["bent row", "ROW"],
    ["lateral raise", "LATERAL_RAISE"],
  ])("resolves alias %s to category %s", (alias, category) => {
    const [step] = steps(
      strength([{ kind: "step", intensity: "active", duration: { type: "reps", value: 5 }, exercise: alias }])
    );
    expect(step.category).toBe(category);
    expect(step.exerciseName).toBeTruthy();
  });

  it("resolves t bar row alias to the exact enum pair", () => {
    expect(resolveStrengthExercise("T-Bar Row")).toMatchObject({
      matched: true,
      mapping: { category: "ROW", exerciseName: "T_BAR_ROW" },
    });
  });

  it("rejects an unsupported alias with a clear error and suggestions", () => {
    const build = () =>
      buildWorkoutPayload(
        strength([
          { kind: "step", intensity: "active", duration: { type: "reps", value: 5 }, exercise: "bench pres machine" },
        ])
      );
    expect(build).toThrow(/Unsupported exercise alias: "bench pres machine"/);
    expect(build).toThrow(/Close matches: .*bench press/);
    const res = resolveStrengthExercise("zzz");
    expect(res.matched).toBe(false);
    expect(res.mapping).toBeNull();
  });

  it("requires an exercise on reps steps", () => {
    expect(() =>
      buildWorkoutPayload(strength([{ kind: "step", intensity: "active", duration: { type: "reps", value: 5 } }]))
    ).toThrow(/needs an `exercise`/);
  });

  it("rejects strength-only fields on other sports", () => {
    expect(() =>
      buildWorkoutPayload({
        name: "Run",
        sport: "running",
        steps: [{ kind: "step", intensity: "active", duration: { type: "reps", value: 5 }, exercise: "squat" }],
      })
    ).toThrow(/only valid on strength/);
  });
});
