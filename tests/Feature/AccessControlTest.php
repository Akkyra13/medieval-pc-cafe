<?php

namespace Tests\Feature;

use Tests\TestCase;

class AccessControlTest extends TestCase
{
    public function test_guests_are_sent_to_login_for_protected_pages(): void
    {
        foreach (['/profile', '/beli-billing', '/admin', '/admin/manajemen-pc',
                  '/admin/manajemen-akun', '/admin/manajemen-billing'] as $url) {
            $this->get($url)->assertRedirect('/login');
        }
    }

    public function test_pc_map_is_public(): void
    {
        $this->get('/denah-pc')->assertOk();
    }

    public function test_customer_cannot_open_admin_pages(): void
    {
        $this->loginAs(3);
        $this->get('/admin/manajemen-billing')->assertForbidden();
        $this->get('/admin/manajemen-pc')->assertRedirect(); // isAdmin bounces back
        $this->get('/admin/manajemen-akun')->assertRedirect();
    }

    public function test_cashier_can_reach_billing_but_not_pc_or_accounts(): void
    {
        $this->loginAs(2);
        $this->get('/admin/manajemen-billing')->assertOk();
        $this->get('/admin/manajemen-pc')->assertRedirect();
        $this->get('/admin/manajemen-akun')->assertRedirect();
    }

    public function test_admin_cannot_open_customer_only_pages(): void
    {
        $this->loginAs(1);
        $this->get('/profile')->assertForbidden();
        $this->get('/beli-billing')->assertForbidden();
    }
}
