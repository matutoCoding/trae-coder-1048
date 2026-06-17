import { useMemo, useState } from 'react';
import { useAppStore } from '@/store';
import { cn, formatDateTime, formatNumber, sampleTypeLabel, sampleTypeColor, voyageStatusLabel } from '@/lib/utils';
import ReactECharts from 'echarts-for-react';
import {
  FlaskConical, Filter, MapPin, Search, ChevronDown,
  Sliders, Download, Plus, Database, Layers
} from 'lucide-react';
import type { SampleType } from '@/types';

export default function SamplingList() {
  const { samplingRecords, voyages, surveyBlocks } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<SampleType | 'all'>('all');
  const [selectedVoyage, setSelectedVoyage] = useState<string>('all');
  const [depthRange, setDepthRange] = useState<[number, number]>([0, 7000]);
  const [showFilters, setShowFilters] = useState(true);

  const filteredRecords = useMemo(() => {
    return samplingRecords.filter(r => {
      if (selectedType !== 'all' && r.sample_type !== selectedType) return false;
      if (selectedVoyage !== 'all' && r.voyage_id !== selectedVoyage) return false;
      if (r.depth < depthRange[0] || r.depth > depthRange[1]) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!r.sample_code.toLowerCase().includes(q) && !r.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [samplingRecords, selectedType, selectedVoyage, depthRange, searchQuery]);

  const mapOption = useMemo(() => {
    const typeColors: Record<string, string> = {
      polymetallic_nodule: '#0E7C86', sediment: '#F59E0B', rock: '#64748B', water: '#06B6D4'
    };
    const scatterData = filteredRecords.map(r => ({
      value: [r.longitude, r.latitude, r.depth],
      itemStyle: { color: typeColors[r.sample_type] },
      symbolSize: 5 + r.weight_kg / 20
    }));
    const blockRects = surveyBlocks.map(b => {
      const [[minLng, minLat], , [maxLng, maxLat]] = [b.coordinates[0], b.coordinates[1], b.coordinates[2]];
      return {
        type: 'rect',
        shape: { x: minLng, y: minLat, width: maxLng - minLng, height: maxLat - minLat },
        style: {
          fill: 'rgba(14, 124, 134, 0.08)',
          stroke: 'rgba(14, 124, 134, 0.4)',
          lineWidth: 1
        }
      };
    });
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.3)',
        textStyle: { color: '#E2E8F0' },
        formatter: (p: any) => {
          if (p.seriesType === 'scatter') {
            const r = filteredRecords[p.dataIndex];
            return `<b>${r.sample_code}</b><br/>类型: ${sampleTypeLabel[r.sample_type]}<br/>经纬度: ${r.longitude.toFixed(2)}°, ${r.latitude.toFixed(2)}°<br/>深度: ${r.depth}m<br/>重量: ${r.weight_kg}kg`;
          }
          return '';
        }
      },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: {
        type: 'value',
        name: '经度 (°)',
        nameTextStyle: { color: '#94A3B8', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 10, formatter: (v: number) => v.toFixed(0) },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.06)' } }
      },
      yAxis: {
        type: 'value',
        name: '纬度 (°)',
        nameTextStyle: { color: '#94A3B8', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 10, formatter: (v: number) => v.toFixed(0) },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.06)' } }
      },
      graphic: blockRects,
      series: [{
        type: 'scatter',
        data: scatterData,
        emphasis: { scale: 1.5, itemStyle: { shadowBlur: 10, shadowColor: 'rgba(14, 124, 134, 0.5)' } }
      }]
    };
  }, [filteredRecords, surveyBlocks]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-ocean-500/30 to-deep-500/20 border border-ocean-500/30">
            <FlaskConical className="w-6 h-6 text-ocean-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-white">取样记录</h1>
            <p className="text-sm text-slate-400">深海沉积物、结核、岩石等样品管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-sm flex items-center gap-2">
            <Download className="w-4 h-4" /> 导出
          </button>
          <button className="btn-primary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> 新增样品
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="搜索样品编号或描述..."
                  className="input-field pl-10"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn('btn-secondary text-sm flex items-center gap-2', showFilters && 'bg-ocean-500/20 border-ocean-500/40')}
              >
                <Sliders className="w-4 h-4" /> 筛选
                <ChevronDown className={cn('w-4 h-4 transition-transform', showFilters && 'rotate-180')} />
              </button>
            </div>

            {showFilters && (
              <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-4 gap-4">
                <div>
                  <label className="data-label block mb-1.5">样品类型</label>
                  <select
                    value={selectedType}
                    onChange={e => setSelectedType(e.target.value as SampleType | 'all')}
                    className="input-field text-sm"
                  >
                    <option value="all">全部类型</option>
                    {Object.entries(sampleTypeLabel).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="data-label block mb-1.5">所属航次</label>
                  <select
                    value={selectedVoyage}
                    onChange={e => setSelectedVoyage(e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="all">全部航次</option>
                    {voyages.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="data-label block mb-1.5">
                    深度范围: <span className="text-ocean-300 font-medium">{depthRange[0]}m - {depthRange[1]}m</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range" min={0} max={7000} step={100}
                      value={depthRange[0]}
                      onChange={e => setDepthRange([+e.target.value, Math.max(+e.target.value, depthRange[1])])}
                      className="flex-1 accent-ocean-500"
                    />
                    <input
                      type="range" min={0} max={7000} step={100}
                      value={depthRange[1]}
                      onChange={e => setDepthRange([Math.min(depthRange[0], +e.target.value), +e.target.value])}
                      className="flex-1 accent-ocean-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-ocean-400" />
                <h2 className="section-title">样品列表</h2>
                <span className="text-xs text-slate-400">共 {filteredRecords.length} 条记录</span>
              </div>
            </div>
            <div className="overflow-x-auto scrollbar-thin max-h-[480px]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-abyss-light/90 backdrop-blur z-10">
                  <tr className="text-left text-slate-400 border-b border-white/10">
                    <th className="py-3 px-3 font-medium">样品编号</th>
                    <th className="py-3 px-3 font-medium">类型</th>
                    <th className="py-3 px-3 font-medium">航次</th>
                    <th className="py-3 px-3 font-medium">坐标</th>
                    <th className="py-3 px-3 font-medium">深度</th>
                    <th className="py-3 px-3 font-medium">重量</th>
                    <th className="py-3 px-3 font-medium">取样时间</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.slice(0, 50).map(r => {
                    const v = voyages.find(x => x.id === r.voyage_id);
                    return (
                      <tr key={r.id} className="table-row-hover border-b border-white/5">
                        <td className="py-3 px-3">
                          <span className="text-ocean-300 font-medium font-mono">{r.sample_code}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={cn('badge border', sampleTypeColor[r.sample_type])}>
                            {sampleTypeLabel[r.sample_type]}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-300">{v?.name || '-'}</td>
                        <td className="py-3 px-3 text-slate-400 font-mono text-xs">
                          {r.longitude.toFixed(2)}°, {r.latitude.toFixed(2)}°
                        </td>
                        <td className="py-3 px-3 text-slate-300">{formatNumber(r.depth, 0)}m</td>
                        <td className="py-3 px-3 text-slate-300">{r.weight_kg} kg</td>
                        <td className="py-3 px-3 text-slate-400 text-xs">{formatDateTime(r.sample_time)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredRecords.length > 50 && (
                <div className="text-center py-3 text-sm text-slate-500">
                  仅显示前 50 条，共 {filteredRecords.length} 条记录
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">统计概览</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(sampleTypeLabel).map(([k, v]) => {
                const count = samplingRecords.filter(s => s.sample_type === k).length;
                return (
                  <div key={k} className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn('badge border text-xs', sampleTypeColor[k])}>{v}</span>
                    </div>
                    <div className="text-2xl font-bold font-display text-white">{count}</div>
                    <div className="text-xs text-slate-500">样品</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">取样点分布</h2>
            </div>
            <ReactECharts option={mapOption} style={{ height: 320 }} theme="dark" />
            <div className="mt-3 flex flex-wrap gap-2 justify-center">
              {Object.entries(sampleTypeLabel).map(([k, v]) => {
                const colors: Record<string, string> = {
                  polymetallic_nodule: 'bg-ocean-500', sediment: 'bg-amber-500', rock: 'bg-slate-500', water: 'bg-cyan-500'
                };
                return (
                  <div key={k} className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span className={cn('w-2 h-2 rounded-full', colors[k])} />
                    {v}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">航次状态</h2>
            </div>
            <div className="space-y-2">
              {voyages.slice(0, 4).map(v => (
                <div key={v.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-ocean-500" />
                    <span className="text-sm text-slate-300">{v.vessel}</span>
                  </div>
                  <span className="text-xs text-slate-400">{voyageStatusLabel[v.status]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
