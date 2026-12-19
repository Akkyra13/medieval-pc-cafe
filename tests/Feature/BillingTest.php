<?php

namespace Tests\Feature;

use App\Models\SaldoWaktu;
use Illuminate\Support\Facades\DB;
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

    private function buyPayload($paket, array $override = []): array
    {
        return array_merge([
            'id_paket' => $paket->id_paket,
            'qty' => 1,
            'payment_method' => 'Tunai Kasir',
        ], $override);
    }

    public function test_customer_can_buy_a_package_and_gets_minutes(): void
    {
        $zona = $this->makeZona();
        $paket = $this->makePaket($zona, 2, 10000);
        $akun = $this->loginAs(3);

        $this->post('/beli-billing', $this->buyPayload($paket, ['qty' => 3]))
            ->assertRedirect(route('user.profile'));

        $this->assertDatabaseCount('transaksi', 1);
        $this->assertDatabaseHas('transaksi', [
            'id_akun_pelanggan' => $akun->id_akun,
            'total_bayar' => 30000,
            'metode_pembayaran' => 'Tunai Kasir',
            'status_pembayaran' => 'pending',
        ]);
        $this->assertDatabaseHas('detail_transaksi', [
            'id_paket' => $paket->id_paket,
            'qty' => 3,
            'durasi_beli_menit' => 360,
            'subtotal_harga' => 30000,
        ]);
        $this->assertSame(360, SaldoWaktu::findComposite($akun->id_akun, $zona->id_zona)->sisa_waktu_menit);
    }

    public function test_detail_row_links_to_trigger_generated_transaction_id(): void
    {
        $paket = $this->makePaket($this->makeZona());
        $this->loginAs(3);

        $this->post('/beli-billing', $this->buyPayload($paket));

        $id = DB::table('transaksi')->value('id_transaksi');
        $this->assertMatchesRegularExpression('/^TRX-\d{6}$/', $id);
        $this->assertDatabaseHas('detail_transaksi', ['id_transaksi' => $id]);
    }

    public function test_second_purchase_accumulates_minutes_and_gets_new_id(): void
    {
        $zona = $this->makeZona();
        $paket = $this->makePaket($zona, 1, 5000);
        $akun = $this->loginAs(3);

        $this->post('/beli-billing', $this->buyPayload($paket));
        $this->post('/beli-billing', $this->buyPayload($paket));

        $this->assertDatabaseCount('transaksi', 2);
        $this->assertSame(2, DB::table('transaksi')->distinct()->count('id_transaksi'));
        $this->assertSame(120, SaldoWaktu::findComposite($akun->id_akun, $zona->id_zona)->sisa_waktu_menit);
    }

    public function test_client_supplied_total_is_ignored(): void
    {
        $paket = $this->makePaket($this->makeZona(), 1, 5000);
        $this->loginAs(3);

        $this->post('/beli-billing', $this->buyPayload($paket, ['total_harga' => 1]));

        $this->assertDatabaseHas('transaksi', ['total_bayar' => 5000]);
    }

    public function test_every_payment_option_in_the_form_is_accepted(): void
    {
        $paket = $this->makePaket($this->makeZona());
        $this->loginAs(3);

        foreach (['QRIS Dinamis', 'Virtual Account', 'Tunai Kasir'] as $method) {
            $this->post('/beli-billing', $this->buyPayload($paket, ['payment_method' => $method]))
                ->assertSessionHasNoErrors();
        }
        $this->assertDatabaseCount('transaksi', 3);
    }

    public function test_invalid_purchase_input_is_rejected_and_writes_nothing(): void
    {
        $paket = $this->makePaket($this->makeZona());
        $this->loginAs(3);

        $cases = [
            'payment_method' => ['payment_method' => 'Bitcoin'],
            'qty' => ['qty' => 0],
            'qty ' => ['qty' => 11],
            ' qty' => ['qty' => 'abc'],
            'id_paket' => ['id_paket' => 999999],
        ];
        foreach ($cases as $field => $override) {
            $this->post('/beli-billing', $this->buyPayload($paket, $override))
                ->assertSessionHasErrors(trim($field));
        }
        $this->assertDatabaseCount('transaksi', 0);
        $this->assertDatabaseCount('detail_transaksi', 0);
        $this->assertDatabaseCount('saldo_waktu', 0);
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
