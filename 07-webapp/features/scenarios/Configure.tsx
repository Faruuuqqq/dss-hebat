'use client';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace/store';
import { scenario, key, type Scenario } from '@/lib/analysis';
import { value, label, Intro, Card, Next, Steps } from '@/components/workspace/shared';
export function Configure() {
  const { data, setData, active: s } = useWorkspace();
  const [name, setName] = useState(s.name), [as, setAs] = useState(s.locations.map(a => a.id).filter(id => data.locations.some(a => a.id === id))), [cs, setCs] = useState(s.criteria.map(c => c.id).filter(id => data.criteria.some(c => c.id === id))), [msg, setMsg] = useState('');
  const toggle = (v: string, arr: string[], set: (a: string[]) => void) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
  function openExisting(x: Scenario) {
    setData(d => ({ ...d, active: x.id }));
    setAs(x.locations.map(a => a.id).filter(id => data.locations.some(a => a.id === id)));
    setCs(x.criteria.map(c => c.id).filter(id => data.criteria.some(c => c.id === id)));
    setName(x.name);
    setMsg('Skenario diaktifkan.');
  }
  function preset(all: boolean) {
    setAs(data.locations.filter(a => Number(a.id.slice(1)) <= (all ? 13 : 5)).map(a => a.id));
    setCs(data.criteria.filter(c => Number(c.id.slice(1)) <= 8).map(c => c.id));
    setName(all ? 'Use case diperluas' : 'Use case utama');
  }
  function create(replace: boolean) {
    if (as.length < 2 || cs.length < 2 || cs.length > 15 || !name.trim()) {
      setMsg('Pilih minimal 2 alternatif, 2–15 kriteria, dan nama skenario.');
      return;
    }
    if (replace && !window.confirm('Perbarui snapshot aktif dari master? Nilai matriks diambil ulang dari master; bobot dipertahankan jika definisi dan urutan kriteria sama, dan konfigurasi anggaran dipertahankan. Buat skenario baru jika ingin mempertahankan hasil lama.'))
      return;
    const id = replace ? s.id : crypto.randomUUID(), fresh = scenario(name.trim(), id, data.locations.filter(a => as.includes(a.id)), data.criteria.filter(c => cs.includes(c.id)));
    if (JSON.stringify(fresh.criteria) === JSON.stringify(s.criteria)) {
      fresh.pairs = { ...s.pairs };
      fresh.weightSource = s.weightSource;
    }
    fresh.budget = s.budget;
    fresh.budgets = [...(s.budgets ?? [])];
    fresh.minC9 = s.minC9;
    fresh.strategy = s.strategy;
    setData(d => ({
      ...d,
      active: id,
      scenarios: replace ? d.scenarios.map(x => x.id === id ? fresh : x) : [...d.scenarios, fresh]
    }));
    setMsg('Skenario aktif siap. Definisi dan nilai master disalin ke snapshot.');
  }
  return <>
    <Intro title="Konfigurasi use case." body="Satu wilayah, beberapa skenario. Pilih kandidat dan kriteria yang relevan." />
    <div className="map-context32">
      <div>
        <strong>Skenario aktif: {s.name}
        </strong>
        <p>
          {s.locations.length} alternatif dianalisis dari {data.locations.length} kandidat master. Buka preset tersimpan untuk beralih langsung.</p>
      </div>
      <div className="ws-actions">
        {data.scenarios.filter(x => x.id === 'utama' || x.id === 'luas').map(x => <button
          className={`ws-button ${x.id === s.id ? 'primary21' : 'ws-outline'}`}
          key={x.id}
          disabled={x.id === s.id}
          onClick={() => openExisting(x)}
        >
          {x.id === 'utama' ? 'Utama' : 'Diperluas'} · {x.locations.length}
        </button>)}
      </div>
    </div>
    <Steps current="/skenario" />
    <div className="ws-split">
      <Card title="Buat konfigurasi" sub={`${data.locations.length} kandidat master tersedia. Hanya alternatif terpilih yang dihitung; cadangan tidak otomatis ikut.`}>
        <div className="preset21">
          <button className="ws-button ws-outline" onClick={() => preset(false)}>Pilih A1–A5</button>
          <button className="ws-button ws-outline" onClick={() => preset(true)}>Pilih 13 kandidat</button>
          <button className="ws-button ws-outline" onClick={() => {
            setAs([]);
            setCs([]);
            setName('Use case custom');
          }}>Custom</button>
        </div>
        <div className="ws-fields">
          <label>Nama skenario<input value={name} onChange={e => setName(e.target.value)} />
          </label>
          <h3>Alternatif · {as.length} dipilih</h3>
          {(['Utama', 'Cadangan', 'Custom'] as const).map(g => <div key={g}>
            <p className="ws-help">
              {g}
            </p>
            <div className="pick21">
              {data.locations.filter(a => a.group === g).map(a => <button
                key={a.id}
                aria-pressed={as.includes(a.id)}
                onClick={() => toggle(a.id, as, setAs)}
                title={a.name}
              >
                {a.id}
                {a.name && <small>
                  {a.name}
                </small>}
              </button>)}
            </div>
          </div>)}
          <h3>Kriteria · {cs.length} dipilih</h3>
          <div className="pick21">
            {data.criteria.map(c => <button
              key={c.id}
              aria-pressed={cs.includes(c.id)}
              onClick={() => toggle(c.id, cs, setCs)}
            >
              {c.id}
              {c.name && <small>
                {c.name}
              </small>}
            </button>)}
          </div>
          <div className="ws-info-grid">
            <div>Matriks TOPSIS <h3 className="mono">
              {as.length} × {cs.length}
            </h3>
            </div>
            <div>Pasangan AHP <h3 className="mono">
              {cs.length * (cs.length - 1) / 2}
            </h3>
            </div>
          </div>
          {msg && <p role="status">
            {msg}
          </p>}
          <div className="ws-actions">
            <button className="ws-button primary21" onClick={() => create(false)}>Buat & aktifkan skenario</button>
            <button className="ws-button ws-outline" onClick={() => create(true)}>Perbarui snapshot aktif</button>
          </div>
        </div>
      </Card>
      <Card title="Riwayat skenario" sub="Data, bobot, dan pilihan anggaran terpisah.">
        {data.scenarios.map(x => <div className="history21" key={x.id}>
          <div>
            <strong>
              {x.name}
            </strong>
            <p>
              {x.locations.length} alternatif · {x.criteria.length} kriteria</p>
            <small>
              {new Date(x.updated).toLocaleString('id-ID')}
            </small>
          </div>
          <div className="ws-actions">
            <button
              className="text-action"
              disabled={x.id === s.id}
              onClick={() => {
                setData(d => ({ ...d, active: x.id }));
                setAs(x.locations.map(a => a.id).filter(id => data.locations.some(a => a.id === id)));
                setCs(x.criteria.map(c => c.id).filter(id => data.criteria.some(c => c.id === id)));
                setName(x.name);
                setMsg('Skenario diaktifkan.');
              }}
            >
              {x.id === s.id ? 'Aktif' : 'Buka'}
            </button>
            {data.scenarios.length > 1 && x.id !== s.id && <button className="text-action" onClick={() => {
              if (window.confirm('Hapus skenario ini?'))
                setData(d => ({ ...d, scenarios: d.scenarios.filter(a => a.id !== x.id) }));
            }}>Hapus</button>}
          </div>
        </div>)}
        <p className="ws-help">Nama dan definisi master yang belum lengkap dapat diperbaiki di halaman master, lalu buat ulang snapshot.</p>
        <div className="card-action32">
          <Next href="/peta">Tinjau titik di peta</Next>
        </div>
      </Card>
    </div>
  </>;
}
