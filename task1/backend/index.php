<?php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . (getenv('CORS_ORIGIN') ?: 'http://localhost:5173'));
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require __DIR__ . '/inc/connection.php';

function sendResponse($statusCode, $body = null)
{
    http_response_code($statusCode);

    if ($body !== null) {
        echo json_encode($body, JSON_UNESCAPED_UNICODE);
    }

    exit;
}

function getRequestBody()
{
    $body = json_decode(file_get_contents('php://input') ?: '{}', true);

    if (!is_array($body) || array_is_list($body)) {
        sendResponse(400, ['error' => 'A JSON object is required']);
    }

    return $body;
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    sendResponse(204);
}

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

if (!preg_match('#/tasks(?:/(\d+))?/?$#', $path, $matches)) {
    sendResponse(404, ['error' => 'Route not found']);
}

$taskId = isset($matches[1]) ? (int)$matches[1] : null;

try {
    if ($taskId === null) {
        if ($method === 'GET') {
            $tasks = $database
                ->query('SELECT * FROM tasks ORDER BY created_at DESC')
                ->fetchAll();

            sendResponse(200, $tasks);
        }

        if ($method === 'POST') {
            $input = getRequestBody();
            $title = trim($input['title'] ?? '');

            if ($title === '') {
                sendResponse(422, ['error' => 'Title is required']);
            }

            $statement = $database->prepare(
                'INSERT INTO tasks (title, description, status, priority, due_date, user_id)
                 VALUES (?, ?, ?, ?, ?, 1)'
            );

            $statement->execute([
                $title,
                trim($input['description'] ?? '') ?: null,
                in_array($input['status'] ?? '', ['todo', 'in-progress', 'done'], true)
                    ? $input['status']
                    : 'todo',
                in_array($input['priority'] ?? '', ['low', 'medium', 'high'], true)
                    ? $input['priority']
                    : 'medium',
                $input['due_date'] ?: null
            ]);

            $statement = $database->prepare('SELECT * FROM tasks WHERE id = ?');
            $statement->execute([(int)$database->lastInsertId()]);

            sendResponse(201, $statement->fetch());
        }

        sendResponse(405, ['error' => 'Method not allowed']);
    }

    $statement = $database->prepare('SELECT * FROM tasks WHERE id = ?');
    $statement->execute([$taskId]);
    $task = $statement->fetch();

    if (!$task) {
        sendResponse(404, ['error' => 'Task not found']);
    }

    if ($method === 'GET') {
        sendResponse(200, $task);
    }

    if ($method === 'PATCH') {
        $input = getRequestBody();
        $changes = [];

        foreach (['title', 'description', 'status', 'priority', 'due_date'] as $field) {
            if (array_key_exists($field, $input)) {
                $changes[$field] = $input[$field];
            }
        }

        if (isset($changes['title'])) {
            $changes['title'] = trim($changes['title']);

            if ($changes['title'] === '') {
                sendResponse(422, ['error' => 'Title is required']);
            }
        }

        if (isset($changes['description'])) {
            $changes['description'] = trim($changes['description']) ?: null;
        }

        if (empty($changes)) {
            sendResponse(400, ['error' => 'Nothing to update']);
        }

        $assignments = implode(
            ', ',
            array_map(fn($field) => "$field = ?", array_keys($changes))
        );

        $statement = $database->prepare(
            "UPDATE tasks SET $assignments WHERE id = ?"
        );
        $statement->execute([...array_values($changes), $taskId]);

        $statement = $database->prepare('SELECT * FROM tasks WHERE id = ?');
        $statement->execute([$taskId]);

        sendResponse(200, $statement->fetch());
    }

    if ($method === 'DELETE') {
        $statement = $database->prepare('DELETE FROM tasks WHERE id = ?');
        $statement->execute([$taskId]);

        sendResponse(204);
    }

    sendResponse(405, ['error' => 'Method not allowed']);
} catch (PDOException $error) {
    sendResponse(500, ['error' => 'Server error']);
}
