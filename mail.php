<?php
// mail.php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Метод не разрешен']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    $input = $_POST;
}

$type = $input['type'] ?? '';
$name = trim($input['name'] ?? '');
$phone = trim($input['phone'] ?? '');
$email = trim($input['email'] ?? '');
$message = trim($input['message'] ?? '');
$vehicleType = $input['vehicleType'] ?? '';
$days = $input['days'] ?? '';
$services = $input['services'] ?? [];
$total = $input['total'] ?? '';

$errors = [];

if (empty($phone)) {
    $errors[] = 'Телефон обязателен для заполнения';
}

if ($type === 'corporate') {
    if (empty($name)) {
        $errors[] = 'Название компании обязательно';
    }
    if (empty($email)) {
        $errors[] = 'Email обязателен для заполнения';
    }
    if (empty($message)) {
        $errors[] = 'Описание техники обязательно';
    }
}

if (!empty($errors)) {
    echo json_encode(['success' => false, 'message' => implode(', ', $errors)]);
    exit;
}

$to = 'timursailing70@gmail.com';
$subject = $type === 'corporate' ? 'Запрос коммерческого предложения' : 'Заявка на бронирование места';

if ($type === 'corporate') {
    $emailBody = "
    <h2>Запрос коммерческого предложения</h2>
    <p><strong>Компания:</strong> $name</p>
    <p><strong>Телефон:</strong> $phone</p>
    <p><strong>Email:</strong> $email</p>
    <p><strong>Описание:</strong></p>
    <p>$message</p>
    <p><em>Дата отправки: " . date('d.m.Y H:i') . "</em></p>
    ";
} else {
    $servicesText = empty($services) ? 'Не выбраны' : implode(', ', $services);
    
    $emailBody = "
    <h2>Заявка на бронирование места</h2>
    <p><strong>Тип транспорта:</strong> $vehicleType</p>
    <p><strong>Срок хранения:</strong> $days дней</p>
    <p><strong>Дополнительные услуги:</strong> $servicesText</p>
    <p><strong>Итоговая стоимость:</strong> $total</p>
    <p><strong>Телефон для связи:</strong> $phone</p>
    <p><em>Дата отправки: " . date('d.m.Y H:i') . "</em></p>
    ";
}

$headers = "MIME-Version: 1.0" . "\r\n";
$headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
$headers .= "From: noreply@stoyanka-parking.ru" . "\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

if (mail($to, $subject, $emailBody, $headers)) {
    echo json_encode([
        'success' => true, 
        'message' => $type === 'corporate' 
            ? 'Запрос отправлен! Мы подготовим КП и свяжемся с вами.' 
            : 'Заявка отправлена! Мы свяжемся с вами для подтверждения.'
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Ошибка отправки. Попробуйте позже.']);
}
?>