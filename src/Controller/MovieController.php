<?php
namespace App\Controller;

use App\Exception\NotFoundException;
use App\Model\Movie;
use App\Service\Router;
use App\Service\Templating;

class MovieController
{
    public function indexAction(Templating $templating, Router $router): ?string
    {
        $movies = Movie::findAll();
        return $templating->render('movie/index.html.php', [
            'movies' => $movies,
            'router' => $router,
        ]);
    }

    public function createAction(?array $requestPost, Templating $templating, Router $router): ?string
    {
        if ($requestPost) {
            $movie = Movie::fromArray($requestPost);
            $movie->save();
            $router->redirect($router->generatePath('movie-index'));
            return null;
        } else {
            $movie = new Movie();
        }

        return $templating->render('movie/create.html.php', [
            'movie' => $movie,
            'router' => $router,
        ]);
    }

    public function editAction(int $movieId, ?array $requestPost, Templating $templating, Router $router): ?string
    {
        $movie = Movie::find($movieId);
        if (! $movie) {
            throw new NotFoundException("Missing movie with id $movieId");
        }

        if ($requestPost) {
            $movie->fill($requestPost);
            $movie->save();
            $router->redirect($router->generatePath('movie-index'));
            return null;
        }

        return $templating->render('movie/edit.html.php', [
            'movie' => $movie,
            'router' => $router,
        ]);
    }

    public function showAction(int $movieId, Templating $templating, Router $router): ?string
    {
        $movie = Movie::find($movieId);
        if (! $movie) {
            throw new NotFoundException("Missing movie with id $movieId");
        }

        return $templating->render('movie/show.html.php', [
            'movie' => $movie,
            'router' => $router,
        ]);
    }

    public function deleteAction(int $movieId, Router $router): ?string
    {
        $movie = Movie::find($movieId);
        if (! $movie) {
            throw new NotFoundException("Missing movie with id $movieId");
        }

        $movie->delete();
        $router->redirect($router->generatePath('movie-index'));
        return null;
    }
}
