<?php

namespace Tests\Feature;

use App\Models\Pc;
use Tests\TestCase;

class PcTest extends TestCase
{
    public function test_admin_pc_page_renders(): void
    {
        $zona = $this->makeZona();
        Pc::create(['id_zona' => $zona->id_zona, 'status_pc' => 'A']);
        $this->loginAs(1);
        $this->get('/admin/manajemen-pc')->assertOk();
    }

    public function test_customer_map_renders_with_pcs(): void
    {
        $zona = $this->makeZona();
        Pc::create(['id_zona' => $zona->id_zona, 'status_pc' => 'A']);
        $this->loginAs(3);
        $this->get('/denah-pc')->assertOk();
    }

    public function test_admin_can_add_a_pc_and_ids_are_generated(): void
    {
        $zona = $this->makeZona();
        $this->loginAs(1);
        $this->post('/admin/manajemen-pc', ['id_zona' => $zona->id_zona, 'status_pc' => 'A'])
            ->assertRedirect(route('admin.pc'));
        $pc = Pc::first();
        $this->assertNotNull($pc);
        $this->assertSame("192.168.{$zona->id_zona}.1", $pc->ip_address);
    }

    public function test_add_pc_without_status_uses_default(): void
    {
        $zona = $this->makeZona();
        $this->loginAs(1);
        $this->post('/admin/manajemen-pc', ['id_zona' => $zona->id_zona])
            ->assertSessionHasNoErrors();
        $this->assertSame('A', Pc::first()->status_pc);
    }

    public function test_add_pc_rejects_unknown_zone(): void
    {
        $this->loginAs(1);
        $this->post('/admin/manajemen-pc', ['id_zona' => 999])->assertSessionHasErrors('id_zona');
    }

    public function test_admin_can_update_pc_status(): void
    {
        $zona = $this->makeZona();
        $pc = Pc::create(['id_zona' => $zona->id_zona, 'status_pc' => 'A']);
        $this->loginAs(1);
        $this->put('/admin/manajemen-pc/' . $pc->fresh()->id_pc, ['id_zona' => $zona->id_zona, 'status_pc' => 'M'])
            ->assertRedirect(route('admin.pc'));
        $this->assertSame('M', Pc::first()->status_pc);
    }

    public function test_admin_can_delete_an_unused_pc(): void
    {
        $zona = $this->makeZona();
        Pc::create(['id_zona' => $zona->id_zona, 'status_pc' => 'A']);
        $id = Pc::first()->id_pc;
        $this->loginAs(1);
        $this->delete('/admin/manajemen-pc/' . $id)->assertRedirect(route('admin.pc'));
        $this->assertDatabaseCount('pc', 0);
    }
}
