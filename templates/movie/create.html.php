<?php
/** @var \App\Model\Movie $movie */
/** @var \App\Service\Router $router */

$title = 'Create Movie';
ob_start(); ?>
    <h1>Create Movie</h1>
    <form action="<?= $router->generatePath('movie-create') ?>" method="post">
        <?php require __DIR__ . DIRECTORY_SEPARATOR . '_form.html.php'; ?>
    </form>
    <a href="<?= $router->generatePath('movie-index') ?>">Back to list</a>
<?php $main = ob_get_clean();
include __DIR__ . '/../base.html.php';
