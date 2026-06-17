import { useState, useMemo } from 'react';
import {
  Map, Layers, ChevronRight, Compass, Ruler, Gauge,
  Calendar, FileText, Ship, FlaskConical, Gem, Info
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, formatArea, formatDate, blockStatusLabel, blockStatusColor } from '@/lib/utils';

const statusFillMap: Record<string, string> = {
  planned: 'rgba(37,99,235,0.25)', surveying: 'rgba(14,124,134,0.35)',
  completed: 'rgba(16,185,129,0.3)', archived: 'rgba(100,116,139,0.25)',
};
const statusStrokeMap: Record<string, string> = {
  planned: '#2563EB', surveying: '#0E7C86', completed: '#10B981', archived: '#64748B',
};
const statusBgMap: Record<string, string> = {
  surveying: 'bg-ocean-500', completed: 'bg-emerald-500', planned: 'bg-deep-500', archived: 'bg-slate-500',
};

const MW = 900, MH = 500, PD = 40;

function proj(lng: number, lat: number): [number, number] {
  const x = PD + ((lng + 170) / 250) * (MW - 2 * PD);
  const y = MH - PD - ((lat + 25) / 45) * (MH - 2 * PD);
  return [x, y];
}
function toPts(coords: number[][]): string {
  return coords.map(([lng, lat]) => proj(lng, lat).join(',')).join(' ');
}
function fmtCoord(lng: number, lat: number): string {
  return `${lng >= 0 ? lng.toFixed(0) + '°E' : Math.abs(lng).toFixed(0) + '°W'}, ${lat >= 0 ? lat.toFixed(0) + '°N' : Math.abs(lat).toFixed(0) + '°S'}`;
}
function fmtTonnage(t: number): string {
  return (Math.round(t / 100000000 * 100) / 100) + ' 亿吨';
}

export default function BlockList() {
  const { surveyBlocks, voyages, samplingRecords, resourceAssessments } = useAppStore();
  const [selectedId, setSelectedId] = useState(surveyBlocks[0]?.id || '');

  const selected = useMemo(() => surveyBlocks.find(b => b.id === selectedId), [surveyBlocks, selectedId]);
  const vCount = useMemo(() => voyages.filter(v => v.block_id === selectedId).length, [voyages, selectedId]);
  const sCount = useMemo(() => samplingRecords.filter(s => s.block_id === selectedId).length, [samplingRecords, selectedId]);
  const assessment = useMemo(() => resourceAssessments.find(r => r.block_id === selectedId), [resourceAssessments, selectedId]);

  const gridLines = useMemo(() => {
    const lines: JSX.Element[] = [];
    for (let lng = -180; lng <= 90; lng += 30) {
      const [x] = proj(lng, 0);
      lines.push(<line key={`v${lng}`} x1={x} y1={PD} x2={x} y2={MH - PD} stroke="rgba(14,124,134,0.08)" strokeDasharray="4 4" />);
    }
    for (let lat = -30; lat <= 30; lat += 10) {
      const [, y] = proj(0, lat);
      lines.push(<line key={`h${lat}`} x1={PD} y1={y} x2={MW - PD} y2={y} stroke="rgba(14,124,134,0.08)" strokeDasharray="4 4" />);
    }
    return lines;
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-wider">勘查区块</h1>
          <p className="text-sm text-slate-400 mt-1">全球深海采矿勘查区块分布与详细信息</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          {[['勘查中', 'bg-ocean-500/35 border-ocean-500'], ['已完成', 'bg-emerald-500/30 border-emerald-500'], ['计划中', 'bg-deep-500/25 border-deep-500']].map(([n, c]) => (
            <div key={n} className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded border ${c}`} /><span>{n}</span></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2"><Map className="w-5 h-5 text-ocean-400" />全球海洋勘查区块分布图</h2>
            <span className="text-xs text-slate-500 font-display">EPSG:4326</span>
          </div>
          <div className="relative rounded-lg overflow-hidden bg-abyss-dark border border-white/5">
            <svg viewBox={`0 0 ${MW} ${MH}`} className="w-full h-auto" style={{ maxHeight: 520 }}>
              <defs>
                <radialGradient id="oBg" cx="50%" cy="50%" r="75%">
                  <stop offset="0%" stopColor="#0F2847" /><stop offset="100%" stopColor="#050911" />
                </radialGradient>
                <filter id="glw"><feGaussianBlur stdDeviation="3" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              <rect width={MW} height={MH} fill="url(#oBg)" />
              <rect x={PD} y={PD} width={MW - 2 * PD} height={MH - 2 * PD} fill="none" stroke="rgba(14,124,134,0.2)" />
              {gridLines}
              {surveyBlocks.map(b => {
                const pts = toPts(b.coordinates);
                const sel = b.id === selectedId;
                const [cx, cy] = proj(b.coordinates.reduce((s, c) => s + c[0], 0) / 4, b.coordinates.reduce((s, c) => s + c[1], 0) / 4);
                return (
                  <g key={b.id} className="cursor-pointer" onClick={() => setSelectedId(b.id)}>
                    <polygon points={pts} fill={statusFillMap[b.status]} stroke={statusStrokeMap[b.status]} strokeWidth={sel ? 2.5 : 1.5} filter={sel ? 'url(#glw)' : undefined} className="transition-all hover:brightness-125" />
                    {sel && <polygon points={pts} fill="none" stroke={statusStrokeMap[b.status]} strokeWidth={1} strokeDasharray="4 3" className="animate-pulse" />}
                    <circle cx={cx} cy={cy} r={sel ? 6 : 4} fill={statusStrokeMap[b.status]} stroke="#0B1220" strokeWidth={2} />
                    <text x={cx} y={cy - 12} textAnchor="middle" fill="#CBD5E1" fontSize={11} fontFamily="Orbitron, sans-serif" fontWeight={600}>{b.code}</text>
                  </g>
                );
              })}
              <text x={PD + 6} y={PD + 16} fill="rgba(148,163,184,0.5)" fontSize={9} fontFamily="Orbitron">20°N</text>
              <text x={PD + 6} y={MH - PD - 4} fill="rgba(148,163,184,0.5)" fontSize={9} fontFamily="Orbitron">25°S</text>
              <text x={MW - PD - 40} y={MH - PD - 4} fill="rgba(148,163,184,0.5)" fontSize={9} fontFamily="Orbitron">90°E</text>
              <text x={PD + 6} y={MH - PD + 14} fill="rgba(148,163,184,0.5)" fontSize={9} fontFamily="Orbitron">170°W</text>
            </svg>
            <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-sm border border-white/10">
              <Compass className="w-3.5 h-3.5 text-ocean-300" /><span className="text-xs font-display text-ocean-200">N</span>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b border-white/10">
                {['区块编码', '名称', '面积', '水深', '状态', ''].map((h, i) => (
                  <th key={h} className={`pb-3 font-medium text-slate-400 text-xs uppercase tracking-wider ${i === 0 ? 'pl-3 pr-2' : i === 5 ? 'pl-2 pr-3 text-right' : 'px-2'}`}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {surveyBlocks.map(b => (
                  <tr key={b.id} onClick={() => setSelectedId(b.id)} className={cn('table-row-hover cursor-pointer border-b border-white/5', b.id === selectedId && 'bg-ocean-500/10')}>
                    <td className="py-3 pl-3 pr-2 font-display font-semibold text-ocean-300 text-xs tracking-wider">{b.code}</td>
                    <td className="py-3 px-2 text-slate-200">{b.name}</td>
                    <td className="py-3 px-2 font-display text-slate-300 text-xs">{formatArea(b.area_km2)}</td>
                    <td className="py-3 px-2 font-display text-slate-300 text-xs">{b.depth_range}</td>
                    <td className="py-3 px-2"><span className={cn('badge border', blockStatusColor[b.status])}>{blockStatusLabel[b.status]}</span></td>
                    <td className="py-3 pl-2 pr-3 text-right"><ChevronRight className={cn('w-4 h-4 inline transition-transform', b.id === selectedId && 'text-ocean-400 translate-x-0.5')} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          {selected && (
            <div className="glass-card p-5 relative overflow-hidden">
              <div className={cn('absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20', statusBgMap[selected.status])} />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1"><Layers className="w-4 h-4 text-ocean-400" /><span className="font-display font-bold text-xs tracking-wider text-ocean-300">{selected.code}</span></div>
                  <h3 className="font-display text-lg font-semibold text-white">{selected.name}</h3>
                </div>
                <span className={cn('badge border', blockStatusColor[selected.status])}>{blockStatusLabel[selected.status]}</span>
              </div>
              <p className="text-sm text-slate-400 mb-5 leading-relaxed">{selected.description}</p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[{ ic: Ruler, lb: '勘查面积', vl: formatArea(selected.area_km2) },
                  { ic: Gauge, lb: '水深范围', vl: selected.depth_range },
                  { ic: Ship, lb: '关联航次', vl: vCount + ' 个' },
                  { ic: FlaskConical, lb: '样品数量', vl: sCount + ' 件' }].map(({ ic: Ic, lb, vl }) => (
                  <div key={lb} className="bg-white/5 rounded-lg p-3 border border-white/5">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1"><Ic className="w-3.5 h-3.5" /><span>{lb}</span></div>
                    <div className="font-display text-lg font-bold text-white">{vl}</div>
                  </div>
                ))}
              </div>

              {assessment && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/5 rounded-lg p-4 border border-amber-500/20 mb-5">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs mb-2">
                    <Gem className="w-3.5 h-3.5" /><span className="font-medium">资源评估</span>
                    <span className="ml-auto text-amber-400/70 font-display">置信度 {assessment.confidence_level}%</span>
                  </div>
                  <div className="font-display text-xl font-bold text-amber-200 mb-1">~ {fmtTonnage(assessment.estimated_tonnage)}</div>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                    {['mn', 'ni', 'co', 'cu'].map((k, i) => (
                      <span key={k}>{i > 0 && '· '}{k.toUpperCase()} <span className="text-slate-200 font-display">{(assessment as any)[`average_grade_${k}`]}%</span></span>
                    ))}
                  </div>
                </div>
              )}

              <div className="divider mb-4" />
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-slate-300"><Calendar className="w-4 h-4 text-slate-500 shrink-0" /><span className="text-slate-500 w-16 shrink-0">创建日期</span><span className="font-display text-xs">{formatDate(selected.created_at)}</span></div>
                <div className="flex items-start gap-3 text-slate-300"><FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" /><span className="text-slate-500 w-16 shrink-0">坐标范围</span><span className="font-display text-xs text-slate-400 break-all">{selected.coordinates.map(([lng, lat]) => fmtCoord(lng, lat)).join(' | ')}</span></div>
                <div className="flex items-start gap-3 text-slate-300"><Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" /><span className="text-slate-500 w-16 shrink-0">备注</span><span className="text-xs text-slate-400">点击地图区块或表格行可切换查看不同区块详情。</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
