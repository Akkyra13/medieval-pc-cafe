<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sesi_bermain', function (Blueprint $table) {
            $table->id('id_sesi');
            $table->char('id_pc', 5);
            $table->foreignId('id_akun')->constrained('akun', 'id_akun')->cascadeOnDelete();
            $table->dateTime('waktu_login');
            $table->dateTime('waktu_logout')->nullable();
            $table->integer('durasi_terpakai_menit')->nullable();

            $table->foreign('id_pc')->references('id_pc')->on('pc')->restrictOnDelete();
        });

        // 1. Function untuk sinkronisasi status_pc otomatis
        DB::unprepared("
            CREATE OR REPLACE FUNCTION fn_sync_status_pc()
            RETURNS TRIGGER AS \$\$
            DECLARE
                v_status CHAR(1);
            BEGIN
                -- Sesi baru dimulai (waktu_logout masih NULL)
                IF TG_OP = 'INSERT' AND NEW.waktu_logout IS NULL THEN
                    SELECT status_pc INTO v_status
                    FROM pc
                    WHERE id_pc = NEW.id_pc
                    FOR UPDATE;

                    IF v_status = 'M' THEN
                        RAISE EXCEPTION 'PC % sedang dalam status Maintenance!', NEW.id_pc;
                    END IF;

                    IF EXISTS (
                        SELECT 1 FROM sesi_bermain
                        WHERE id_pc = NEW.id_pc
                          AND waktu_logout IS NULL
                          AND id_sesi <> NEW.id_sesi
                    ) THEN
                        RAISE EXCEPTION 'PC % sedang digunakan (Occupied)!', NEW.id_pc;
                    END IF;

                    UPDATE pc
                    SET status_pc = 'O'
                    WHERE id_pc = NEW.id_pc;

                -- Sesi selesai (waktu_logout diisi)
                ELSIF TG_OP = 'UPDATE' AND OLD.waktu_logout IS NULL AND NEW.waktu_logout IS NOT NULL THEN
                    UPDATE pc
                    SET status_pc = 'A'
                    WHERE id_pc = NEW.id_pc;

                -- Sesi aktif dihapus sebelum logout
                ELSIF TG_OP = 'DELETE' AND OLD.waktu_logout IS NULL THEN
                    UPDATE pc
                    SET status_pc = 'A'
                    WHERE id_pc = OLD.id_pc;
                END IF;

                RETURN COALESCE(NEW, OLD);
            END;
            \$\$ LANGUAGE plpgsql;
        ");

        // 2. Pasang Trigger AFTER INSERT/UPDATE/DELETE pada sesi_bermain
        DB::unprepared("
            CREATE TRIGGER trg_sync_status_pc
            AFTER INSERT OR UPDATE OR DELETE ON sesi_bermain
            FOR EACH ROW
            EXECUTE FUNCTION fn_sync_status_pc();
        ");
    }

    public function down(): void
    {
        DB::unprepared('DROP TRIGGER IF EXISTS trg_sync_status_pc ON sesi_bermain;');
        DB::unprepared('DROP FUNCTION IF EXISTS fn_sync_status_pc();');
        Schema::dropIfExists('sesi_bermain');
    }
};
