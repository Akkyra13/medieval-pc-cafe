@php
$flashSuccess = session('success') ?? session('status');
$flashError = session('error') ?? session('danger');
$flashWarning = session('warning');
$flashInfo = session('info');
$firstValidationError = (isset($errors) && $errors->any()) ? $errors->first() : null;
@endphp

@if ($flashSuccess)
<div class="alert alert-success" role="alert" data-flash-success="{{ $flashSuccess }}" style="padding:12px 16px; border-radius:8px; margin-bottom:16px; background:#143326; color:#86efac; border:1px solid #22c55e;">
    {{ $flashSuccess }}
</div>
@endif

@if ($flashError)
<div class="alert alert-danger" role="alert" data-flash-error="{{ $flashError }}" style="padding:12px 16px; border-radius:8px; margin-bottom:16px; background:#3a171c; color:#fca5a5; border:1px solid #ef4444;">
    {{ $flashError }}
</div>
@endif

@if ($flashWarning)
<div class="alert alert-warning" role="alert" style="padding:12px 16px; border-radius:8px; margin-bottom:16px; background:#3a2c11; color:#fcd34d; border:1px solid #f59e0b;">
    {{ $flashWarning }}
</div>
@endif

@if ($flashInfo)
<div class="alert alert-info" role="alert" style="padding:12px 16px; border-radius:8px; margin-bottom:16px; background:#132a3e; color:#93c5fd; border:1px solid #3b82f6;">
    {{ $flashInfo }}
</div>
@endif

@if (isset($errors) && $errors->any())
<div class="alert alert-danger" role="alert" @if (!$flashError && $firstValidationError) data-flash-error="{{ $firstValidationError }}" @endif style="padding:12px 16px; border-radius:8px; margin-bottom:16px; background:#3a171c; color:#fca5a5; border:1px solid #ef4444;">
    <strong>Terjadi kesalahan input:</strong>
    <ul style="margin:6px 0 0 18px; padding:0;">
        @foreach ($errors->all() as $error)
        <li>{{ $error }}</li>
        @endforeach
    </ul>
</div>
@endif