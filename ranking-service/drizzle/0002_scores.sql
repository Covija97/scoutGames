CREATE TABLE ranking_scores (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 token TEXT NOT NULL UNIQUE,
 initials TEXT NOT NULL CHECK (length(initials) = 3),
 points INTEGER NOT NULL CHECK (points > 0),
 correct INTEGER NOT NULL CHECK (correct BETWEEN 1 AND 10)
);
