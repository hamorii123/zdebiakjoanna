<?php
/** @var $movie ?\App\Model\Movie */
?>

<div class="form-group">
    <label for="title">Title</label>
    <input type="text" id="title" name="movie[title]" value="<?= $movie ? $movie->getTitle() : '' ?>">
</div>

<div class="form-group">
    <label for="description">Description</label>
    <textarea id="description" name="movie[description]"><?= $movie ? $movie->getDescription() : '' ?></textarea>
</div>

<div class="form-group">
    <label for="release_date">Release Date</label>
    <input type="date" id="release_date" name="movie[release_date]" value="<?= $movie ? $movie->getReleaseDate() : '' ?>">
</div>

<div class="form-group">
    <input type="submit" value="Submit">
</div>
