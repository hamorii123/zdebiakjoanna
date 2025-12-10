CREATE TABLE movie
(
    id INTEGER NOT NULL
        CONSTRAINT movie_pk PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    release_date TEXT
);
