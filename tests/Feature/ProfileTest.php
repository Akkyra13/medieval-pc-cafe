<?php

namespace Tests\Feature;

use App\Models\Akun;
use App\Models\SaldoWaktu;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    public function test_profile_page_renders(): void
    {
        $this->loginAs(3);
        $this->get('/profile')->assertOk();
    }

    public function test_profile_page_renders_with_time_balance(): void
    {
        $zona = $this->makeZona();
        $akun = $this->loginAs(3);
        SaldoWaktu::create(['id_akun' => $akun->id_akun, 'id_zona' => $zona->id_zona, 'sisa_waktu_menit' => 90]);
        $this->get('/profile')->assertOk();
    }

    public function test_password_can_be_changed(): void
    {
        $akun = $this->loginAs(3);
        $this->put('/profile/' . $akun->id_akun, [
            'current_password' => 'password123',
            'password' => 'newpassword9', 'password_confirmation' => 'newpassword9',
        ])->assertRedirect(route('user.profile'));
        $this->assertTrue(Hash::check('newpassword9', Akun::find($akun->id_akun)->password));
    }

    public function test_password_change_needs_the_correct_current_password(): void
    {
        $akun = $this->loginAs(3);
        $this->put('/profile/' . $akun->id_akun, [
            'current_password' => 'wrong',
            'password' => 'newpassword9', 'password_confirmation' => 'newpassword9',
        ])->assertSessionHasErrors('current_password');
    }
}
