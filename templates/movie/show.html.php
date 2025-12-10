<?php
/** @var \App\Model\Movie $movie */
/** @var \App\Service\Router $router */

$title = "{$movie->getTitle()} ({$movie->getId()})";
$bodyClass = 'show';

ob_start(); ?>
    <h1><?= $movie->getTitle() ?></h1>
    <article>
        <p><strong>Description:</strong> <?= $movie->getDescription(); ?></p>
        <p><strong>Release Date:</strong> <?= $movie->getReleaseDate(); ?></p>
    </article>

    <ul class="action-list">
        <li><a href="<?= $router->generatePath('movie-index') ?>">Back to list</a></li>
        <li><a href="<?= $router->generatePath('movie-edit', ['id'=> $movie->getId()]) ?>">Edit</a></li>
    </ul>
<?php $main = ob_get_clean();
include __DIR__ . '/../base.html.php';
