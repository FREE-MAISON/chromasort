import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LevelScore {
    moves: bigint;
    levelId: bigint;
}
export interface backendInterface {
    getCompletedLevels(): Promise<Array<bigint>>;
    getScores(): Promise<Array<LevelScore>>;
    markLevelComplete(levelId: bigint): Promise<void>;
    saveScore(levelId: bigint, moves: bigint): Promise<void>;
}
