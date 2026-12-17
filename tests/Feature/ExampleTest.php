<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_root_redirects_guests_to_the_pc_map(): void
    {
        $this->get('/')->assertRedirect(route('user.denah'));
    }
}
