<?php

namespace Tests\Feature;

use App\Models\Akun;
use Tests\TestCase;

class AkunTest extends TestCase
{
    public function test_admin_account_page_renders(): void
    {
        $this->loginAs(1);
        $this->get('/admin/manajemen-akun')->assertOk();
    }

    public function test_admin_can_create_a_customer_account(): void
    {
        $this->loginAs(1);
        $this->post('/admin/manajemen-akun', [
            'username' => 'customer01', 'password' => 'password123',
            'name' => 'Customer Satu', 'phone' => '0812345678901',
        ])->assertRedirect(route('admin.akun'));
        $this->assertDatabaseHas('akun', ['username' => 'customer01', 'id_akses' => 3]);
        $this->assertNotSame('password123', Akun::where('username', 'customer01')->value('password'));
    }

    public function test_create_account_validates_input(): void
    {
        $this->loginAs(1);
        $this->post('/admin/manajemen-akun', ['username' => 'ab', 'password' => 'short'])
            ->assertSessionHasErrors(['username', 'password']);
    }

    public function test_duplicate_username_is_rejected(): void
    {
        $this->loginAs(1);
        $this->makeAkun(3, 'dupuser01');
        $this->post('/admin/manajemen-akun', [
            'username' => 'dupuser01', 'password' => 'password123', 'name' => 'Dup Dup',
        ])->assertSessionHasErrors('username');
    }

    public function test_admin_can_update_name_and_phone(): void
    {
        $this->loginAs(1);
        $target = $this->makeAkun(3, 'target001');
        $this->put('/admin/manajemen-akun/' . $target->id_akun, ['name' => 'Nama Baru Ok', 'phone' => '0899999999999'])
            ->assertRedirect(route('admin.akun'));
        $this->assertDatabaseHas('akun', ['id_akun' => $target->id_akun, 'nama' => 'Nama Baru Ok']);
    }

    public function test_admin_can_delete_an_account(): void
    {
        $this->loginAs(1);
        $target = $this->makeAkun(3, 'target002');
        $this->delete('/admin/manajemen-akun/' . $target->id_akun)->assertRedirect(route('admin.akun'));
        $this->assertDatabaseMissing('akun', ['id_akun' => $target->id_akun]);
    }

    public function test_topup_route_does_something(): void
    {
        $this->loginAs(1);
        $target = $this->makeAkun(3, 'target003');
        // route is named admin.akun.topup but AkunController@show is an empty stub
        $res = $this->get('/admin/manajemen-akun/' . $target->id_akun);
        $this->assertNotSame('', $res->getContent(), 'top-up page returns an empty body (show() not implemented)');
    }
}
