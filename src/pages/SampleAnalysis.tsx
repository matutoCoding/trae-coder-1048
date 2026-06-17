import { useMemo, useState } from 'react';
import { useAppStore } from '@/store';
import { cn, formatDate, formatNumber, sampleTypeLabel } from '@/lib/utils';
import ReactECharts from 'echarts-for-react';
import {
  Microscope, BarChart3, Radar, TrendingUp,
  Search, ChevronDown, Sliders, Download, Atom
} from 'lucide-react';

export default function SampleAnalysis() {
  const { sampleAnalyses, samplingRecords, voyages } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(sampleAnalyses[0]?.id || null);
  const [showFilters, setShowFilters] = useState(false);
  const [elementFilter, setElementFilter] = useState<string>('all');

  const filteredAnalyses = useMemo(() => {
    return sampleAnalyses.filter(a => {
      if (searchQuery) {
        const sample = samplingRecords.find(s => s.id === a.sampling_id);
        const q = searchQuery.toLowerCase();
        if (!sample?.sample_code.toLowerCase().includes(q) && !a.analyst.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [sampleAnalyses, samplingRecords, searchQuery]);

  const selectedAnalysis = filteredAnalyses.find(a => a.id === selectedId) || filteredAnalyses[0];
  const selectedSample = samplingRecords.find(s => s.id === selectedAnalysis?.sampling_id);

  const radarOption = useMemo(() => {
    if (!selectedAnalysis) return { backgroundColor: 'transparent' };
    const elements = [
      { name: 'Mn (锰)', max: 40, value: selectedAnalysis.mn_content },
      { name: 'Fe (铁)', max: 15, value: selectedAnalysis.fe_content },
      { name: 'Ni (镍)', max: 3, value: selectedAnalysis.ni_content },
      { name: 'Co (钴)', max: 1, value: selectedAnalysis.co_content },
      { name: 'Cu (铜)', max: 2, value: selectedAnalysis.cu_content },
      { name: 'Zn (锌)', max: 0.3, value: selectedAnalysis.zn_content },
    ];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.3)',
        textStyle: { color: '#E2E8F0' }
      },
      radar: {
        indicator: elements.map(e => ({ name: e.name, max: e.max })),
        center: ['50%', '55%'],
        radius: '65%',
        axisName: { color: '#94A3B8', fontSize: 11 },
        splitArea: { areaStyle: { color: ['rgba(14, 124, 134, 0.02)', 'rgba(14, 124, 134, 0.05)'] } },
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.15)' } },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.15)' } }
      },
      series: [{
        type: 'radar',
        data: [{
          value: elements.map(e => e.value),
          name: '品位分布',
          areaStyle: { color: 'rgba(14, 124, 134, 0.3)' },
          lineStyle: { color: '#0E7C86', width: 2 },
          itemStyle: { color: '#0E7C86' }
        }]
      }]
    };
  }, [selectedAnalysis]);

  const barOption = useMemo(() => {
    const top15 = filteredAnalyses.slice(0, 15);
    const elements: { key: keyof typeof sampleAnalyses[0]; label: string; color: string }[] = [
      { key: 'mn_content', label: 'Mn', color: '#0E7C86' },
      { key: 'fe_content', label: 'Fe', color: '#2563EB' },
      { key: 'ni_content', label: 'Ni', color: '#10B981' },
      { key: 'co_content', label: 'Co', color: '#F59E0B' },
      { key: 'cu_content', label: 'Cu', color: '#8B5CF6' },
    ];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.3)',
        textStyle: { color: '#E2E8F0' }
      },
      legend: {
        data: elements.map(e => e.label),
        textStyle: { color: '#94A3B8', fontSize: 11 },
        top: 0, right: 10
      },
      grid: { left: 40, right: 20, top: 40, bottom: 40 },
      xAxis: {
        type: 'category',
        data: top15.map(a => {
          const s = samplingRecords.find(x => x.id === a.sampling_id);
          return s?.sample_code?.slice(-4) || a.id;
        }),
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 9, rotate: 45 }
      },
      yAxis: {
        type: 'value',
        name: '含量 (%)',
        nameTextStyle: { color: '#94A3B8', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.06)' } }
      },
      series: elements.map(el => ({
        name: el.label,
        type: 'bar',
        stack: 'total',
        data: top15.map(a => (a[el.key] as number) || 0),
        itemStyle: { color: el.color, borderRadius: [0, 0, 0, 0] },
        emphasis: { focus: 'series' }
      }))
    };
  }, [filteredAnalyses, samplingRecords, elementFilter]);

  const trendOption = useMemo(() => {
    const avgByDate = filteredAnalyses.reduce((acc: Record<string, number[]>, a) => {
      if (!acc[a.analysis_date]) acc[a.analysis_date] = [];
      acc[a.analysis_date].push(a.mn_content);
      return acc;
    }, {});
    const dates = Object.keys(avgByDate).sort();
    const avgMn = dates.map(d => {
      const arr = avgByDate[d];
      return +(arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(2);
    });
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.3)',
        textStyle: { color: '#E2E8F0' }
      },
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 9 }
      },
      yAxis: {
        type: 'value',
        name: 'Mn平均品位(%)',
        nameTextStyle: { color: '#94A3B8', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
        axisLabel: { color: '#94A3B8', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.06)' } }
      },
      series: [{
        type: 'line',
        data: avgMn,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#0E7C86', width: 2 },
        itemStyle: { color: '#0E7C86' },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: 'rgba(14, 124, 134, 0.4)' }, { offset: 1, color: 'rgba(14, 124, 134, 0.02)' }]
          }
        }
      }]
    };
  }, [filteredAnalyses]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-ocean-500/30 to-deep-500/20 border border-ocean-500/30">
            <Microscope className="w-6 h-6 text-ocean-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-white">样品分析</h1>
            <p className="text-sm text-slate-400">多金属结核化学成分与品位分析数据</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-sm flex items-center gap-2">
            <Download className="w-4 h-4" /> 导出报告
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '分析样品', value: filteredAnalyses.length, icon: <Atom className="w-4 h-4" /> },
          { label: '平均Mn品位', value: `${formatNumber(filteredAnalyses.reduce((s, a) => s + a.mn_content, 0) / (filteredAnalyses.length || 1), 2)}%`, icon: <TrendingUp className="w-4 h-4" /> },
          { label: '平均Ni品位', value: `${formatNumber(filteredAnalyses.reduce((s, a) => s + a.ni_content, 0) / (filteredAnalyses.length || 1), 3)}%`, icon: <TrendingUp className="w-4 h-4" /> },
          { label: '最高综合品位', value: `${formatNumber(Math.max(...filteredAnalyses.map(a => a.mn_content + a.ni_content * 10 + a.co_content * 20)), 1)}`, icon: <BarChart3 className="w-4 h-4" /> },
        ].map((s, i) => (
          <div key={i} className="glass-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="data-label">{s.label}</span>
              <span className="text-ocean-400">{s.icon}</span>
            </div>
            <div className="text-2xl font-bold font-display text-gradient-ocean">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-7 space-y-4">
          <div className="glass-card p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="搜索样品编号或分析员..."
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

            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">分析结果表格</h2>
              <span className="text-xs text-slate-400">共 {filteredAnalyses.length} 条</span>
            </div>
            <div className="overflow-x-auto scrollbar-thin max-h-[520px]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-abyss-light/90 backdrop-blur z-10">
                  <tr className="text-left text-slate-400 border-b border-white/10">
                    <th className="py-2.5 px-2.5 font-medium">样品编号</th>
                    <th className="py-2.5 px-2.5 font-medium">Mn%</th>
                    <th className="py-2.5 px-2.5 font-medium">Fe%</th>
                    <th className="py-2.5 px-2.5 font-medium">Ni%</th>
                    <th className="py-2.5 px-2.5 font-medium">Co%</th>
                    <th className="py-2.5 px-2.5 font-medium">Cu%</th>
                    <th className="py-2.5 px-2.5 font-medium">水分%</th>
                    <th className="py-2.5 px-2.5 font-medium">分析员</th>
                    <th className="py-2.5 px-2.5 font-medium">日期</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAnalyses.map(a => {
                    const s = samplingRecords.find(x => x.id === a.sampling_id);
                    return (
                      <tr
                        key={a.id}
                        onClick={() => setSelectedId(a.id)}
                        className={cn(
                          'table-row-hover border-b border-white/5 cursor-pointer',
                          a.id === selectedId && 'bg-ocean-500/10'
                        )}
                      >
                        <td className="py-2.5 px-2.5 font-mono text-ocean-300 text-xs">{s?.sample_code || a.id}</td>
                        <td className="py-2.5 px-2.5 text-white font-medium">{a.mn_content.toFixed(1)}</td>
                        <td className="py-2.5 px-2.5 text-slate-300">{a.fe_content.toFixed(1)}</td>
                        <td className="py-2.5 px-2.5 text-slate-300">{a.ni_content.toFixed(3)}</td>
                        <td className="py-2.5 px-2.5 text-slate-300">{a.co_content.toFixed(3)}</td>
                        <td className="py-2.5 px-2.5 text-slate-300">{a.cu_content.toFixed(3)}</td>
                        <td className="py-2.5 px-2.5 text-slate-400">{a.moisture_content.toFixed(1)}</td>
                        <td className="py-2.5 px-2.5 text-slate-300">{a.analyst}</td>
                        <td className="py-2.5 px-2.5 text-slate-400 text-xs">{formatDate(a.analysis_date)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">元素含量堆叠对比 (前15个样品)</h2>
            </div>
            <ReactECharts option={barOption} style={{ height: 280 }} theme="dark" />
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 space-y-4">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Radar className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">多金属品位雷达图</h2>
              {selectedSample && (
                <span className="font-mono text-xs text-ocean-300 ml-2">{selectedSample.sample_code}</span>
              )}
            </div>
            <ReactECharts option={radarOption} style={{ height: 320 }} theme="dark" />
            {selectedAnalysis && (
              <div className="mt-3 p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="text-xs text-slate-400 mb-1.5">备注</div>
                <p className="text-sm text-slate-200">{selectedAnalysis.remarks}</p>
              </div>
            )}
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-ocean-400" />
              <h2 className="section-title">Mn品位趋势</h2>
            </div>
            <ReactECharts option={trendOption} style={{ height: 220 }} theme="dark" />
          </div>

          {selectedSample && (
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Atom className="w-5 h-5 text-ocean-400" />
                <h2 className="section-title">样品信息</h2>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">样品编号</span>
                  <span className="text-white font-mono">{selectedSample.sample_code}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">样品类型</span>
                  <span className="text-white">{sampleTypeLabel[selectedSample.sample_type]}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">取样深度</span>
                  <span className="text-white">{selectedSample.depth} m</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">取样重量</span>
                  <span className="text-white">{selectedSample.weight_kg} kg</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
