<?php

namespace Tests\Feature;

use App\Models\SaldoWaktu;
use Tests\TestCase;

class BillingTest extends TestCase
{
    public function test_customer_billing_page_renders(): void
    {
        $this->makePaket($this->makeZona());
        $this->loginAs(3);
        $this->get('/beli-billing')->assertOk();
    }

    public function test_cashier_and_admin_billing_page_render(): void
    {
        $this->makePaket($this->makeZona());
        foreach ([1, 2] as $role) {
            $this->loginAs($role);
            $this->get('/admin/manajemen-billing')->assertOk();
        }
    }

    public function test_customer_can_buy_a_package_and_gets_minutes(): void
    {
        $zona = $this->makeZona();
        $paket = $this->makePaket($zona, 2, 10000);
        $akun = $this->loginAs(3);

        $this->post('/beli-billing', ['id_paket' => $paket->id_paket, 'metode_pembayaran' => 'Tunai'])
            ->assertRedirect(route('user.billing'));

        $this->assertDatabaseCount('transaksi', 1);
        $this->assertSame(120, SaldoWaktu::findComposite($akun->id_akun, $zona->id_zona)->sisa_waktu_menit);
    }

    public function test_buying_without_a_package_is_a_validation_error_not_a_crash(): void
    {
        $this->loginAs(3);
        $this->post('/beli-billing', [])->assertSessionHasErrors('id_paket');
    }

    public function test_admin_billing_crud_actions_are_implemented(): void
    {
        $zona = $this->makeZona();
        $this->loginAs(1);
        $this->post('/admin/manajemen-billing', [
            'id_zona' => $zona->id_zona, 'nama_paket' => 'Paket X', 'durasi_jam' => 3, 'harga_paket' => 12000,
        ]);
        $this->assertDatabaseHas('paket_billing', ['nama_paket' => 'Paket X']);
    }
}
