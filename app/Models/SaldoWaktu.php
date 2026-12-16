<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class SaldoWaktu extends Model
{
    protected $table = 'saldo_waktu';
    protected $primaryKey = 'id_akun';
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = [
        'id_akun',
        'id_zona',
        'sisa_waktu_menit',
    ];

    /**
     * Mengunci kondisi WHERE pada kedua kolom composite key
     * setiap kali Eloquent menjalankan save(), update(), atau delete().
     */
    protected function setKeysForSaveQuery($query): Builder
    {
        return $query
            ->where('id_akun', '=', $this->getAttribute('id_akun'))
            ->where('id_zona', '=', $this->getAttribute('id_zona'));
    }

    /**
     * Helper pengganti SaldoWaktu::find() untuk mencari data berdasarkan 2 key.
     */
    public static function findComposite(int $idAkun, int $idZona): ?self
    {
        return self::where('id_akun', $idAkun)
            ->where('id_zona', $idZona)
            ->first();
    }

    public function akun()
    {
        return $this->belongsTo(Akun::class, 'id_akun', 'id_akun');
    }

    public function zona()
    {
        return $this->belongsTo(Zona::class, 'id_zona', 'id_zona');
    }
}
