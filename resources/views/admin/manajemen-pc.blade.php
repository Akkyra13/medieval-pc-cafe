@extends('layouts.app')

@section('title', 'Manajemen PC - Sistem Billing Warnet')

@section('content')
@php
$pcsList = $pcs ?? collect();
$zonesList = $zones ?? collect();
$usersList = $users ?? ($accounts ?? collect());

$pcsCollection = $pcsList instanceof \Illuminate\Support\Collection ? $pcsList : collect($pcsList);

$statusMap = [
'Tersedia' => 'Tersedia',
'Digunakan' => 'Digunakan',
'Maintenance' => 'Maintenance',
'A' => 'Tersedia',
'O' => 'Digunakan',
'M' => 'Maintenance',
];

$statusOptions = [
'A' => 'Tersedia',
'O' => 'Digunakan',
'M' => 'Maintenance',
];

$formatPcStatus = function ($rawStatus) use ($statusMap) {
$trimmed = trim((string) $rawStatus);
$upper = strtoupper($trimmed);
if (isset($statusMap[$trimmed])) {
return $statusMap[$trimmed];
}
if (isset($statusMap[$upper])) {
return $statusMap[$upper];
}

return match (strtolower($trimmed)) {
'occupied', 'digunakan', 'terkunci', 'o' => 'Digunakan',
'available', 'tersedia', 'a' => 'Tersedia',
'maintenance', 'maintenace', 'm' => 'Maintenance',
default => 'Tersedia',
};
};

$isAvailableStatus = function ($rawStatus) use ($formatPcStatus) {
return $formatPcStatus($rawStatus) === 'Tersedia';
};

$pcStatsData = $jumlPc ?? [
'total' => $pcsCollection->count(),
'occupied' => $pcsCollection->filter(fn($item) => $formatPcStatus(data_get($item, 'status_pc', data_get($item, 'status', ''))) === 'Digunakan')->count(),
'maintenance' => $pcsCollection->filter(fn($item) => $formatPcStatus(data_get($item, 'status_pc', data_get($item, 'status', ''))) === 'Maintenance')->count(),
'available' => $pcsCollection->filter(fn($item) => $formatPcStatus(data_get($item, 'status_pc', data_get($item, 'status', ''))) === 'Tersedia')->count(),
];

$totalPc = (int) data_get($pcStatsData, 'total', $pcsCollection->count());
$occupiedPc = (int) data_get($pcStatsData, 'occupied', 0);
$maintenancePc = (int) data_get($pcStatsData, 'maintenance', data_get($pcStatsData, 'maintenace', 0));
$availablePc = (int) data_get($pcStatsData, 'available', 0);

$extractUserLabel = function ($val) {
if (is_null($val) || $val === false) return null;

if (is_array($val) || is_object($val)) {
if ($val instanceof \Illuminate\Support\Collection || (is_array($val) && array_is_list($val))) {
$activeItem = collect($val)->first(function ($item) {
$status = strtolower((string) data_get($item, 'status', data_get($item, 'status_sesi', '')));
$endTime = data_get($item, 'waktu_selesai', data_get($item, 'selesai', data_get($item, 'end_at')));
return in_array($status, ['aktif', 'berjalan', 'digunakan', 'terkunci', 'active', 'o', 'occupied'], true) || is_null($endTime);
}) ?? collect($val)->last();

return $activeItem ? call_user_func(function ($item) {
$nested = data_get($item, 'akun.username')
?? data_get($item, 'akun.nama')
?? data_get($item, 'akun.name')
?? data_get($item, 'user.username')
?? data_get($item, 'user.nama')
?? data_get($item, 'user.name')
?? data_get($item, 'member.username')
?? data_get($item, 'member.nama')
?? data_get($item, 'username')
?? data_get($item, 'nama')
?? data_get($item, 'name');
return (!is_null($nested) && trim((string) $nested) !== '' && trim((string) $nested) !== '-')
? (string) $nested
: null;
}, $activeItem) : null;
}

$nested = data_get($val, 'username')
?? data_get($val, 'nama')
?? data_get($val, 'name')
?? data_get($val, 'akun.username')
?? data_get($val, 'akun.nama')
?? data_get($val, 'akun.name')
?? data_get($val, 'user.username')
?? data_get($val, 'user.nama')
?? data_get($val, 'user.name');

return (!is_null($nested) && trim((string) $nested) !== '' && trim((string) $nested) !== '-')
? (string) $nested
: null;
}

$str = trim((string) $val);
return ($str !== '' && $str !== '-') ? $str : null;
};

$resolvePcUser = function ($pc, $pcId, $pcStatus) use ($usersList, $extractUserLabel, $isAvailableStatus) {
if ($isAvailableStatus($pcStatus)) {
return '-';
}

$candidates = [
data_get($pc, 'user_aktif'),
data_get($pc, 'active_user'),
data_get($pc, 'activeUser'),
data_get($pc, 'sesiBermain'),
data_get($pc, 'sesi_bermain'),
data_get($pc, 'sesiAktif'),
data_get($pc, 'sesi_aktif'),
data_get($pc, 'sesi'),
data_get($pc, 'akun'),
data_get($pc, 'user'),
data_get($pc, 'member'),
data_get($pc, 'username'),
];

foreach ($candidates as $cand) {
$found = $extractUserLabel($cand);
if (!is_null($found)) {
return $found;
}
}

if (!empty($pcId) && ($usersList instanceof \Illuminate\Support\Collection || is_array($usersList))) {
foreach ($usersList as $u) {
$uPc = data_get($u, 'active_pc')
?? data_get($u, 'activePc')
?? data_get($u, 'id_pc')
?? data_get($u, 'pc_id')
?? data_get($u, 'sesiBermain.id_pc')
?? data_get($u, 'sesi_bermain.id_pc');

if (!is_null($uPc) && trim((string) $uPc) === trim((string) $pcId)) {
$uName = data_get($u, 'username') ?? data_get($u, 'nama') ?? data_get($u, 'name');
if (!is_null($uName) && trim((string) $uName) !== '') {
return (string) $uName;
}
}
}
}

return '-';
};
@endphp
<main
    id="admin-pc-root"
    class="container"
    data-pcs='@json($pcsList)'
    data-zones='@json($zonesList)'
    data-pc-stats='@json($pcStatsData)'>
    <div class="section-header">
        <div>
            <div class="section-title">Manajemen Komputer & Status Sesi</div>
            <div class="section-sub">Kelola unit workstation, zona layanan, IP address, dan status operasional</div>
        </div>
    </div>

    <div id="admin-pc-stats" class="grid-4">
        <div class="card">
            <div class="muted">Total Unit</div>
            <div style="font-size:24px; font-weight:bold; margin-top:4px;">{{ $totalPc }}</div>
        </div>
        <div class="card">
            <div class="muted">Tersedia</div>
            <div style="font-size:24px; font-weight:bold; margin-top:4px;">{{ $availablePc }}</div>
        </div>
        <div class="card">
            <div class="muted">Digunakan</div>
            <div style="font-size:24px; font-weight:bold; margin-top:4px;">{{ $occupiedPc }}</div>
        </div>
        <div class="card">
            <div class="muted">Maintenance</div>
            <div style="font-size:24px; font-weight:bold; margin-top:4px;">{{ $maintenancePc }}</div>
        </div>
    </div>

    <div class="card mt-16">
        <h3 style="margin-bottom:12px;">Tambah Komputer Baru</h3>
        <form action="{{ route('admin.pc.store') }}" method="POST" data-flash="Menyimpan data PC baru...">
            @csrf
            <div class="grid-4">
                <div class="form-group">
                    <label for="pc-id-input">ID / Kode PC (maks. 5 karakter)</label>
                    <input
                        id="pc-id-input"
                        name="id_pc"
                        class="form-control"
                        type="text"
                        maxlength="5"
                        placeholder="PC-04 / NB-06 / RY-03"
                        value="{{ old('id_pc') }}"
                        required>
                    @error('id_pc') <small class="text-danger">{{ $message }}</small> @enderror
                </div>
                <div class="form-group">
                    <label for="pc-zone-input">Zona</label>
                    <select id="pc-zone-input" name="id_zona" class="form-control" required>
                        @if (count($zonesList) > 0)
                        @foreach ($zonesList as $zone)
                        @php
                        $zId = data_get($zone, 'id_zona', data_get($zone, 'id'));
                        $zName = data_get($zone, 'nama_zona', data_get($zone, 'name'));
                        @endphp
                        <option value="{{ $zId }}" @selected((string) old('id_zona')===(string) $zId)>{{ $zName }}</option>
                        @endforeach
                        @else
                        <option value="1" @selected((string) old('id_zona')==='1' )>Commoner</option>
                        <option value="2" @selected((string) old('id_zona')==='2' )>Noble</option>
                        <option value="3" @selected((string) old('id_zona')==='3' )>Royalty</option>
                        @endif
                    </select>
                    @error('id_zona') <small class="text-danger">{{ $message }}</small> @enderror
                </div>
                <div class="form-group">
                    <label for="pc-ip-input">IP Address</label>
                    <input
                        id="pc-ip-input"
                        name="ip_address"
                        class="form-control"
                        type="text"
                        maxlength="15"
                        placeholder="192.168.1.104"
                        value="{{ old('ip_address') }}">
                    @error('ip_address') <small class="text-danger">{{ $message }}</small> @enderror
                </div>
                <div class="form-group">
                    <label for="pc-status-input">Status PC</label>
                    <select id="pc-status-input" name="status_pc" class="form-control" required>
                        @foreach ($statusOptions as $stCode => $stLabel)
                        <option value="{{ $stCode }}" @selected(strtoupper((string) old('status_pc', old('status', 'A' )))===$stCode)>
                            {{ $stLabel }}
                        </option>
                        @endforeach
                    </select>
                    @error('status_pc') <small class="text-danger">{{ $message }}</small> @enderror
                </div>
            </div>
            <button class="btn btn-primary btn-sm" type="submit">+ Simpan PC</button>
        </form>
    </div>

    <div class="card mt-16">
        <div class="toolbar">
            <input id="admin-pc-search" class="form-control" type="text" placeholder="Cari PC, zona, IP, status, atau user...">
            <select id="admin-pc-status" class="form-control" style="max-width:220px;">
                <option value="ALL">Semua Status</option>
                @foreach ($statusOptions as $stCode => $stLabel)
                <option value="{{ $stLabel }}">{{ $stLabel }}</option>
                @endforeach
            </select>
        </div>

        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>PC</th>
                        <th>Zona</th>
                        <th>IP Address</th>
                        <th>Status</th>
                        <th>User Aktif</th>
                        <th>Update & Hapus</th>
                    </tr>
                </thead>
                <tbody id="admin-pc-body">
                    @foreach ($pcsList as $pc)
                    @php
                    $pcId = trim((string) data_get($pc, 'id_pc', data_get($pc, 'id')));
                    $pcZoneId = data_get($pc, 'id_zona', data_get($pc, 'zoneId', 1));
                    $pcZoneName = data_get($pc, 'nama_zona', data_get($pc, 'zone.nama_zona', data_get($pc, 'zone.name', $pcZoneId)));
                    $pcIp = trim((string) data_get($pc, 'ip_address', ''));
                    $rawPcStatus = strtoupper(trim((string) data_get($pc, 'status_pc', data_get($pc, 'status', 'A'))));
                    $pcStatusCode = in_array($rawPcStatus, ['A', 'O', 'M'], true)
                    ? $rawPcStatus
                    : match (strtolower($rawPcStatus)) {
                    'digunakan', 'occupied', 'terkunci' => 'O',
                    'maintenance', 'maintenace' => 'M',
                    default => 'A',
                    };
                    $pcStatusLabel = $statusOptions[$pcStatusCode];
                    $pcUser = $resolvePcUser($pc, $pcId, $pcStatusCode);
                    @endphp
                    <tr data-status="{{ $pcStatusLabel }}">
                        <td>{{ $pcId }}</td>
                        <td>{{ $pcZoneName }}</td>
                        <td>{{ $pcIp !== '' ? $pcIp : '-' }}</td>
                        <td>{{ $pcStatusLabel }}</td>
                        <td>{{ $pcUser }}</td>
                        <td>
                            <form action="{{ route('admin.pc.update', $pcId) }}" method="POST" style="display:inline-flex; gap:6px; align-items:center;" data-flash="Memperbarui status PC {{ $pcId }}...">
                                @csrf
                                @method('PUT')
                                <input type="hidden" name="id_zona" value="{{ $pcZoneId }}">
                                <input type="hidden" name="ip_address" value="{{ $pcIp }}">
                                <select name="status_pc" class="form-control" style="width:auto;">
                                    @foreach ($statusOptions as $stCode => $stLabel)
                                    <option value="{{ $stCode }}" @selected($pcStatusCode===$stCode)>{{ $stLabel }}</option>
                                    @endforeach
                                </select>
                                <button class="btn btn-secondary btn-sm" type="submit">Update</button>
                            </form>
                            <form
                                action="{{ route('admin.pc.destroy', $pcId) }}"
                                method="POST"
                                style="display:inline-block; margin-left:4px;"
                                data-confirm="Yakin ingin menghapus PC {{ $pcId }}?">
                                @csrf
                                @method('DELETE')
                                <button class="btn btn-danger btn-sm" type="submit">Hapus</button>
                            </form>
                        </td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
</main>
@endsection
