<?php

namespace Tests;

use App\Models\Akun;
use App\Models\PaketBilling;
use App\Models\Zona;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        DB::table('hak_akses')->insert([
            ['id_akses' => 1, 'nama_hak_akses' => 'admin'],
            ['id_akses' => 2, 'nama_hak_akses' => 'kasir'],
            ['id_akses' => 3, 'nama_hak_akses' => 'pelanggan'],
        ]);
    }

    protected function makeAkun(int $role, string $username = null, string $password = 'password123'): Akun
    {
        return Akun::create([
            'id_akses' => $role,
            'username' => $username ?? "user{$role}x" . uniqid(),
            'password' => Hash::make($password),
            'nama' => "Nama Role {$role}",
            'notelp' => '0812345678901',
        ]);
    }

    /** Log in as a user the way LoginController does (auth + session('akses')). */
    protected function loginAs(int $role): Akun
    {
        $akun = $this->makeAkun($role);
        $this->actingAs($akun)->withSession(['akses' => $role]);
        return $akun;
    }

    protected function makeZona(string $nama = 'Casual'): Zona
    {
        return Zona::create(['nama_zona' => $nama]);
    }

    protected function makePaket(Zona $zona, int $jam = 1, int $harga = 5000): PaketBilling
    {
        return PaketBilling::create([
            'id_zona' => $zona->id_zona,
            'nama_paket' => "Paket {$jam} jam",
            'durasi_jam' => $jam,
            'harga_paket' => $harga,
            'status_aktif' => true,
        ]);
    }
}
