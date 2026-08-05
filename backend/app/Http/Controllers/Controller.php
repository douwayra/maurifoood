<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;

class Controller extends BaseController
{
    use AuthorizesRequests, ValidatesRequests;

    public function broadcastEvent($channel, $event, $data)
    {
        try {
            \Illuminate\Support\Facades\Http::post('http://127.0.0.1:3000/broadcast', [
                'channel' => $channel,
                'event' => $event,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning("WebSocket broadcast failed: " . $e->getMessage());
        }
    }
}
