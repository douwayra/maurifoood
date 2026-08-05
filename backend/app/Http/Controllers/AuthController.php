<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $fields = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
            'phone' => 'nullable|string',
            'role' => 'nullable|string|in:client,driver,restaurant_owner',
        ]);

        // Générer le code de confirmation
        $code = str_pad(random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
        $role = $fields['role'] ?? 'client';

        $user = User::create([
            'name' => $fields['name'],
            'email' => $fields['email'],
            'password' => Hash::make($fields['password']),
            'phone' => $fields['phone'] ?? null,
            'role' => $role,
            'verification_code' => $code,
            // Les comptes créés par l'admin (restaurant, chauffeur) sont pré-vérifiés pour la démo
            'email_verified_at' => $role !== 'client' ? now() : null,
        ]);

        if ($role === 'client') {
            // Envoyer l'email (simulé & réel si config OK)
            try {
                Mail::raw("Votre code de vérification MauriFood est : {$code}", function ($message) use ($user) {
                    $message->to($user->email)
                        ->subject("Code de vérification MauriFood - {$user->name}");
                });
            } catch (\Exception $e) {
                Log::warning("Impossible d'envoyer l'email de vérification à {$user->email}: " . $e->getMessage());
            }
            
            // Écrire le code de manière visible dans les logs Laravel pour le test local
            Log::info("Code de vérification généré pour {$user->email} : {$code}");

            return response([
                'message' => 'Vérification requise',
                'email' => $user->email,
                // Facultatif : renvoyer pour faciliter le test dans la console du navigateur
                'demo_code' => $code 
            ], 201);
        }

        // Pour les autres rôles (créés par l'admin), on crée un token directement
        $token = $user->createToken('maurifood_token')->plainTextToken;

        return response([
            'user' => $user,
            'token' => $token
        ], 201);
    }

    public function login(Request $request)
    {
        $fields = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        // Vérifier l'email
        $user = User::where('email', $fields['email'])->first();

        // Vérifier le mot de passe
        if (!$user || !Hash::check($fields['password'], $user->password)) {
            return response([
                'message' => 'Identifiants invalides.'
            ], 401);
        }

        // Vérifier si le compte client est vérifié
        if ($user->role === 'client' && is_null($user->email_verified_at)) {
            // Regénérer un code au cas où
            $code = str_pad(random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
            $user->verification_code = $code;
            $user->save();

            try {
                Mail::raw("Votre code de vérification MauriFood est : {$code}", function ($message) use ($user) {
                    $message->to($user->email)
                        ->subject("Code de vérification MauriFood - {$user->name}");
                });
            } catch (\Exception $e) {
                Log::warning("Impossible d'envoyer l'email: " . $e->getMessage());
            }

            Log::info("Code de vérification régénéré pour {$user->email} : {$code}");

            return response([
                'message' => 'Veuillez vérifier votre adresse email pour vous connecter.',
                'unverified' => true,
                'email' => $user->email,
                'demo_code' => $code
            ], 403);
        }

        $token = $user->createToken('maurifood_token')->plainTextToken;

        return response([
            'user' => $user,
            'token' => $token
        ], 200);
    }

    public function verifyEmail(Request $request)
    {
        $fields = $request->validate([
            'email' => 'required|email|exists:users,email',
            'code' => 'required|string|size:6',
        ]);

        $user = User::where('email', $fields['email'])
            ->where('verification_code', $fields['code'])
            ->first();

        if (!$user) {
            return response([
                'message' => 'Code de vérification incorrect ou expiré.'
            ], 400);
        }

        // Valider l'email
        $user->email_verified_at = now();
        $user->verification_code = null;
        $user->save();

        // Générer le token de session
        $token = $user->createToken('maurifood_token')->plainTextToken;

        return response([
            'message' => 'Email vérifié avec succès.',
            'user' => $user,
            'token' => $token
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response([
            'message' => 'Déconnecté avec succès.'
        ], 200);
    }

    public function me(Request $request)
    {
        return response($request->user(), 200);
    }
}
