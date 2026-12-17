<?php

namespace Tests\Feature;

use Tests\TestCase;

class AuthTest extends TestCase
{
    public function test_login_page_renders(): void
    {
        $this->get('/login')->assertOk();
    }

    public function test_register_page_renders(): void
    {
        $this->get('/register')->assertOk();
    }

    public function test_each_role_lands_on_its_home_page_after_login(): void
    {
        foreach ([1 => 'admin.pc', 2 => 'admin.billing', 3 => 'user.profile'] as $role => $route) {
            $akun = $this->makeAkun($role, "login{$role}user");
            $this->post('/login', ['username' => $akun->username, 'password' => 'password123'])
                ->assertRedirect(route($route));
            $this->assertSame($role, session('akses'));
            $this->post('/logout');
        }
    }

    public function test_wrong_password_is_rejected(): void
    {
        $akun = $this->makeAkun(3, 'wrongpwuser');
        $this->from('/login')->post('/login', ['username' => $akun->username, 'password' => 'nope'])
            ->assertRedirect('/login')->assertSessionHasErrors('username');
        $this->assertGuest();
    }

    public function test_login_requires_both_fields(): void
    {
        $this->post('/login', [])->assertSessionHasErrors(['username', 'password']);
    }

    public function test_logout_ends_the_session(): void
    {
        $this->loginAs(3);
        $this->post('/logout')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_register_creates_an_account(): void
    {
        $res = $this->post('/register', [
            'username' => 'newcustomer', 'name' => 'New Customer',
            'password' => 'password123', 'password_confirmation' => 'password123',
        ]);
        $res->assertStatus(302);
        $this->assertDatabaseHas('akun', ['username' => 'newcustomer']);
    }
}
