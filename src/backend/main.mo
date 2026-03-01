import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";

actor {
  type LevelScore = {
    levelId : Nat;
    moves : Nat;
  };

  module LevelScore {
    public func compare(levelScore1 : LevelScore, levelScore2 : LevelScore) : Order.Order {
      Nat.compare(levelScore1.levelId, levelScore2.levelId);
    };
  };

  // Store user scores and completed levels
  let userScores = Map.empty<Principal, Map.Map<Nat, Nat>>();
  let completedLevels = Map.empty<Principal, List.List<Nat>>();

  // Save or update best score for a level
  public shared ({ caller }) func saveScore(levelId : Nat, moves : Nat) : async () {
    switch (userScores.get(caller)) {
      case (null) {
        let newScore = Map.singleton<Nat, Nat>(levelId, moves);
        userScores.add(caller, newScore);
      };
      case (?scores) {
        switch (scores.get(levelId)) {
          case (null) { scores.add(levelId, moves) };
          case (?bestMoves) {
            if (moves < bestMoves) {
              scores.add(levelId, moves);
            };
          };
        };
      };
    };
  };

  // Get all scores for current user
  public query ({ caller }) func getScores() : async [LevelScore] {
    switch (userScores.get(caller)) {
      case (null) { [] };
      case (?scores) {
        let iter = scores.entries();
        let mappedIter = iter.map(
          func((levelId, moves)) { { levelId; moves } }
        );
        mappedIter.toArray().sort();
      };
    };
  };

  // Mark level as completed
  public shared ({ caller }) func markLevelComplete(levelId : Nat) : async () {
    switch (completedLevels.get(caller)) {
      case (null) {
        let newList = List.singleton<Nat>(levelId);
        completedLevels.add(caller, newList);
      };
      case (?levels) {
        if (not levels.contains(levelId)) {
          levels.add(levelId);
        };
      };
    };
  };

  // Get completed levels for current user
  public query ({ caller }) func getCompletedLevels() : async [Nat] {
    switch (completedLevels.get(caller)) {
      case (null) { [] };
      case (?levels) {
        levels.toArray().sort();
      };
    };
  };
};
