import { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Thermometer, Droplets, Activity, Wind, MapPin, Calendar,
  ChevronDown, Table2, LineChart, Database, Download
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, formatNumber, formatDate } from '@/lib/utils';
import type { CTDProfilePoint } from '@/types';

export default function CtdData() {
  const { ctdDataList, voyages } = useAppStore();
  const [selectedId, setSelectedId] = useState(ctdDataList[0]?.id || '');
  const [showDropdown, setShowDropdown] = useState(false);

  const selectedCtd = useMemo(
    () => ctdDataList.find(c => c.id === selectedId) || ctdDataList[0],
    [ctdDataList, selectedId]
  );
  const voyage = voyages.find(v => v.id === selectedCtd?.voyage_id);

  const profileOption = useMemo(() => {
    if (!selectedCtd) return {};
    const depths = selectedCtd.profile_data.map(p => p.depth);
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(11, 18, 32, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.5)',
        textStyle: { color: '#E2E8F0', fontSize: 12 },
        axisPointer: { type: 'cross', lineStyle: { color: 'rgba(14, 124, 134, 0.5)' } },
        formatter: (params: any) => {
          let html = `<b>深度: ${params[0].axisValue}m</b><br/>`;
          params.forEach((p: any) => {
            html += `${p.marker} ${p.seriesName}: <b>${p.value}</b><br/>`;
          });
          return html;
        }
      },
      legend: {
        data: ['温度(℃)', '盐度(PSU)', '密度(kg/m³)', '溶解氧(mg/L)'],
        top: 0,
        textStyle: { color: '#94A3B8', fontSize: 11 },
        itemWidth: 14,
        itemHeight: 8
      },
      grid: { left: 50, right: 180, top: 40, bottom: 30 },
      xAxis: {
        type: 'category',
        inverse: true,
        data: depths,
        name: '深度(m)',
        nameTextStyle: { color: '#64748B', fontSize: 10 },
        nameLocation: 'middle',
        nameGap: 30,
        axisLabel: { color: '#64748B', fontSize: 10 },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } },
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.08)' } }
      },
      yAxis: [
        {
          type: 'value',
          name: '温度',
          position: 'right',
          offset: 0,
          nameTextStyle: { color: '#EF4444', fontSize: 10 },
          axisLabel: { color: '#EF4444', fontSize: 10 },
          axisLine: { show: true, lineStyle: { color: '#EF4444' } },
          splitLine: { show: false }
        },
        {
          type: 'value',
          name: '盐度',
          position: 'right',
          offset: 45,
          nameTextStyle: { color: '#2E9DC2', fontSize: 10 },
          axisLabel: { color: '#2E9DC2', fontSize: 10 },
          axisLine: { show: true, lineStyle: { color: '#2E9DC2' } },
          splitLine: { show: false }
        },
        {
          type: 'value',
          name: '密度',
          position: 'right',
          offset: 90,
          nameTextStyle: { color: '#8B5CF6', fontSize: 10 },
          axisLabel: { color: '#8B5CF6', fontSize: 10 },
          axisLine: { show: true, lineStyle: { color: '#8B5CF6' } },
          splitLine: { show: false }
        },
        {
          type: 'value',
          name: '溶解氧',
          position: 'left',
          nameTextStyle: { color: '#10B981', fontSize: 10 },
          axisLabel: { color: '#10B981', fontSize: 10 },
          axisLine: { show: true, lineStyle: { color: '#10B981' } },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: '温度(℃)',
          type: 'line',
          yAxisIndex: 0,
          data: selectedCtd.profile_data.map(p => p.temperature),
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#EF4444', width: 2 },
          emphasis: { focus: 'series' }
        },
        {
          name: '盐度(PSU)',
          type: 'line',
          yAxisIndex: 1,
          data: selectedCtd.profile_data.map(p => p.salinity),
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#2E9DC2', width: 2 },
          emphasis: { focus: 'series' }
        },
        {
          name: '密度(kg/m³)',
          type: 'line',
          yAxisIndex: 2,
          data: selectedCtd.profile_data.map(p => p.density),
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#8B5CF6', width: 2 },
          emphasis: { focus: 'series' }
        },
        {
          name: '溶解氧(mg/L)',
          type: 'line',
          yAxisIndex: 3,
          data: selectedCtd.profile_data.map(p => p.oxygen),
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#10B981', width: 2 },
          emphasis: { focus: 'series' }
        }
      ]
    };
  }, [selectedCtd]);

  if (!selectedCtd) {
    return <div className="text-slate-400 text-center py-20">暂无CTD数据</div>;
  }

  const displayPoints = selectedCtd.profile_data.filter((_, i) => i % 4 === 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-6 h-6 text-ocean-400" />
            <h1 className="text-2xl font-display font-bold text-gradient-ocean">温盐深数据</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">CTD剖面数据可视化与分析</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          导出数据
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5">
          <h2 className="section-title flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-ocean-400" />
            站位选择
          </h2>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full input-field flex items-center justify-between"
            >
              <span className="text-white">
                STA{String(selectedCtd.station).padStart(3, '0')} · {selectedCtd.longitude.toFixed(2)}°E, {selectedCtd.latitude.toFixed(2)}°N
              </span>
              <ChevronDown className={cn('w-4 h-4 text-slate-400 transition-transform', showDropdown && 'rotate-180')} />
            </button>
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto scrollbar-thin glass-card z-10 py-1">
                {ctdDataList.map(c => (
                  <button
                    key={c.id}
                    onClick={() => { setSelectedId(c.id); setShowDropdown(false); }}
                    className={cn(
                      'w-full px-4 py-2.5 text-left text-sm transition-colors',
                      selectedId === c.id
                        ? 'bg-ocean-500/20 text-ocean-300'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <div className="font-medium">STA{String(c.station).padStart(3, '0')}</div>
                    <div className="text-xs text-slate-500">{c.longitude.toFixed(2)}°E, {c.latitude.toFixed(2)}°N</div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-sm text-slate-400 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" /> 所属航次
              </span>
              <span className="text-sm font-medium text-white">{voyage?.name || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-sm text-slate-400 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> 测量日期
              </span>
              <span className="text-sm font-medium text-white">{formatDate(selectedCtd.measure_date)}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-400 flex items-center gap-2">
                <LineChart className="w-3.5 h-3.5" /> 剖面点数
              </span>
              <span className="text-sm font-medium text-ocean-300">{selectedCtd.profile_data.length}</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="data-label">表层温度</span>
            <Thermometer className="w-4 h-4 text-red-400" />
          </div>
          <div className="data-value">{formatNumber(selectedCtd.profile_data[0]?.temperature || 0, 2)}<span className="text-sm font-normal text-slate-400 ml-1">℃</span></div>
          <div className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-ocean-500 to-red-400 rounded-full" style={{ width: '65%' }} />
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="data-label">平均盐度</span>
            <Droplets className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="data-value">
            {formatNumber(
              selectedCtd.profile_data.reduce((a: number, b: CTDProfilePoint) => a + b.salinity, 0) / selectedCtd.profile_data.length,
              2
            )}
            <span className="text-sm font-normal text-slate-400 ml-1">PSU</span>
          </div>
          <div className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-deep-500 to-cyan-400 rounded-full" style={{ width: '72%' }} />
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="data-label">深层溶解氧</span>
            <Wind className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="data-value">
            {formatNumber(selectedCtd.profile_data[selectedCtd.profile_data.length - 1]?.oxygen || 0, 2)}
            <span className="text-sm font-normal text-slate-400 ml-1">mg/L</span>
          </div>
          <div className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-ocean-400 rounded-full" style={{ width: '58%' }} />
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <LineChart className="w-5 h-5 text-ocean-400" />
            CTD剖面曲线
          </h2>
          <span className="badge bg-ocean-500/20 text-ocean-300 border border-ocean-500/30">
            多Y轴折线图
          </span>
        </div>
        <ReactECharts option={profileOption} style={{ height: 480 }} />
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Table2 className="w-5 h-5 text-ocean-400" />
            剖面数据表
          </h2>
          <span className="text-xs text-slate-500">显示每4层采样点</span>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="py-3 px-4 text-slate-400 font-medium">深度(m)</th>
                <th className="py-3 px-4 text-slate-400 font-medium">温度(℃)</th>
                <th className="py-3 px-4 text-slate-400 font-medium">盐度(PSU)</th>
                <th className="py-3 px-4 text-slate-400 font-medium">密度(kg/m³)</th>
                <th className="py-3 px-4 text-slate-400 font-medium">溶解氧(mg/L)</th>
              </tr>
            </thead>
            <tbody>
              {displayPoints.map((p, i) => (
                <tr key={i} className="border-b border-white/5 table-row-hover">
                  <td className="py-2.5 px-4 text-white font-medium">{p.depth}</td>
                  <td className="py-2.5 px-4 text-red-300">{formatNumber(p.temperature, 2)}</td>
                  <td className="py-2.5 px-4 text-cyan-300">{formatNumber(p.salinity, 3)}</td>
                  <td className="py-2.5 px-4 text-purple-300">{formatNumber(p.density, 3)}</td>
                  <td className="py-2.5 px-4 text-emerald-300">{formatNumber(p.oxygen, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
