import { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Wind, FlaskConical, MapPin, TrendingUp, Calendar, AlertCircle,
  Droplets, Beaker, Eye, Atom, Leaf, Download
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, formatNumber, formatDateTime } from '@/lib/utils';

const PARAM_CONFIG: Record<string, { icon: typeof Wind; color: string; normalRange: [number, number] }> = {
  '溶解氧': { icon: Wind, color: '#10B981', normalRange: [4, 8] },
  'pH值': { icon: FlaskConical, color: '#8B5CF6', normalRange: [7.5, 8.2] },
  '浊度': { icon: Eye, color: '#F59E0B', normalRange: [0, 5] },
  '硝酸盐': { icon: Atom, color: '#2E9DC2', normalRange: [20, 45] },
  '磷酸盐': { icon: Leaf, color: '#0E7C86', normalRange: [1, 4] },
  '叶绿素a': { icon: Beaker, color: '#22C55E', normalRange: [0.1, 0.8] },
};

export default function EnvironmentData() {
  const { environmentDataList, surveyBlocks } = useAppStore();
  const [selectedParam, setSelectedParam] = useState('溶解氧');

  const paramList = useMemo(
    () => Array.from(new Set(environmentDataList.map(d => d.parameter_type))),
    [environmentDataList]
  );

  const filteredData = useMemo(
    () => environmentDataList.filter(d => d.parameter_type === selectedParam),
    [environmentDataList, selectedParam]
  );

  const stations = useMemo(() => {
    const map = new Map<number, { lon: number; lat: number; values: number[]; avg: number }>();
    filteredData.forEach(d => {
      const s = map.get(d.station) || { lon: d.longitude, lat: d.latitude, values: [], avg: 0 };
      s.values.push(d.value);
      map.set(d.station, s);
    });
    map.forEach((v, k) => {
      v.avg = v.values.reduce((a, b) => a + b, 0) / v.values.length;
      map.set(k, v);
    });
    return Array.from(map.entries()).map(([station, data]) => ({ station, ...data }));
  }, [filteredData]);

  const trendOption = useMemo(() => {
    const sorted = [...filteredData].sort((a, b) =>
      new Date(a.measure_time).getTime() - new Date(b.measure_time).getTime()
    );
    const config = PARAM_CONFIG[selectedParam];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(11, 18, 32, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.5)',
        textStyle: { color: '#E2E8F0' },
        formatter: (params: any) => {
          const p = params[0];
          return `${formatDateTime(p.axisValue)}<br/>${selectedParam}: <b style="color:${config.color}">${p.value}</b>`;
        }
      },
      grid: { left: 50, right: 30, top: 30, bottom: 50 },
      xAxis: {
        type: 'category',
        data: sorted.map(d => d.measure_time),
        axisLabel: {
          color: '#64748B', fontSize: 10,
          formatter: (v: string) => formatDateTime(v).split(' ')[1]
        },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } },
        splitLine: { show: false }
      },
      yAxis: {
        type: 'value',
        name: selectedParam,
        nameTextStyle: { color: '#64748B', fontSize: 10 },
        axisLabel: { color: '#64748B', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.08)' } }
      },
      series: [{
        type: 'line',
        data: sorted.map(d => d.value),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: config.color, width: 2 },
        itemStyle: { color: config.color, borderColor: '#0B1220', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: `${config.color}40` },
              { offset: 1, color: `${config.color}05` }
            ]
          }
        },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: '#F59E0B', type: 'dashed', width: 1 },
          label: { color: '#F59E0B', fontSize: 9, formatter: '正常范围' },
          data: [
            { yAxis: config.normalRange[0] },
            { yAxis: config.normalRange[1] }
          ]
        }
      }]
    };
  }, [filteredData, selectedParam]);

  const stationMapOption = useMemo(() => {
    const config = PARAM_CONFIG[selectedParam];
    const allValues = stations.map(s => s.avg);
    const minVal = Math.min(...allValues);
    const maxVal = Math.max(...allValues);
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(11, 18, 32, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.5)',
        textStyle: { color: '#E2E8F0' },
        formatter: (params: any) => {
          if (params.dataType === 'point') {
            return `
              <b>STA${String(params.data.station).padStart(3, '0')}</b><br/>
              经度: ${params.data.lon.toFixed(2)}°E<br/>
              纬度: ${params.data.lat.toFixed(2)}°N<br/>
              ${selectedParam}: <b style="color:${config.color}">${formatNumber(params.data.value, 2)}</b>
            `;
          }
          return '';
        }
      },
      grid: { left: 10, right: 10, top: 10, bottom: 10, containLabel: true },
      xAxis: {
        type: 'value',
        min: (v: any) => v.min - 0.3,
        max: (v: any) => v.max + 0.3,
        axisLabel: { color: '#64748B', fontSize: 9, formatter: (v: number) => `${v.toFixed(1)}°E` },
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.08)' } },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } }
      },
      yAxis: {
        type: 'value',
        min: (v: any) => v.min - 0.3,
        max: (v: any) => v.max + 0.3,
        axisLabel: { color: '#64748B', fontSize: 9, formatter: (v: number) => `${v.toFixed(1)}°N` },
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.08)' } },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } }
      },
      visualMap: {
        min: minVal,
        max: maxVal,
        calculable: true,
        orient: 'vertical',
        right: 0,
        top: 'center',
        textStyle: { color: '#94A3B8', fontSize: 9 },
        inRange: { color: ['#0E7C86', '#2E9DC2', '#F59E0B', '#EF4444'] },
        itemWidth: 12,
        itemHeight: 80
      },
      series: [{
        type: 'scatter',
        data: stations.map(s => ({
          value: [s.lon, s.lat, s.avg],
          station: s.station,
          lon: s.lon,
          lat: s.lat,
          avgValue: s.avg
        })),
        symbolSize: (val: number[]) => {
          const normalized = (val[2] - minVal) / (maxVal - minVal || 1);
          return 15 + normalized * 20;
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1.5,
          shadowBlur: 10,
          shadowColor: `${config.color}50`
        },
        label: {
          show: true,
          position: 'top',
          color: '#E2E8F0',
          fontSize: 10,
          formatter: (p: any) => `STA${String(p.data.station).padStart(3, '0')}`
        }
      }]
    };
  }, [stations, selectedParam]);

  const stats = useMemo(() => {
    const values = filteredData.map(d => d.value);
    const config = PARAM_CONFIG[selectedParam];
    const outOfRange = values.filter(v => v < config.normalRange[0] || v > config.normalRange[1]).length;
    return {
      count: values.length,
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      outOfRange,
      outOfRangePercent: (outOfRange / values.length) * 100
    };
  }, [filteredData, selectedParam]);

  const config = PARAM_CONFIG[selectedParam];
  const ConfigIcon = config.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-ocean-400" />
            <h1 className="text-2xl font-display font-bold text-gradient-ocean">环境基线调查</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">海洋环境参数监测与趋势分析</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          导出数据
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {paramList.map(p => {
          const pc = PARAM_CONFIG[p];
          const Icon = pc.icon;
          return (
            <button
              key={p}
              onClick={() => setSelectedParam(p)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                selectedParam === p
                  ? 'bg-ocean-500/20 border-ocean-500/50 text-ocean-300'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              )}
            >
              <Icon className="w-4 h-4" style={{ color: selectedParam === p ? pc.color : undefined }} />
              {p}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">监测点数量</span>
            <MapPin className="w-4 h-4 text-ocean-400" />
          </div>
          <div className="data-value">{formatNumber(stats.count, 0)}</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">平均值</span>
            <ConfigIcon className="w-4 h-4" style={{ color: config.color }} />
          </div>
          <div className="data-value" style={{ color: config.color }}>
            {formatNumber(stats.avg, 2)}
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">最小值</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="data-value">{formatNumber(stats.min, 2)}</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">最大值</span>
            <TrendingUp className="w-4 h-4 text-red-400" />
          </div>
          <div className="data-value">{formatNumber(stats.max, 2)}</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">异常点</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="data-value">
            <span className={cn(stats.outOfRangePercent > 20 ? 'text-amber-400' : 'text-emerald-400')}>
              {stats.outOfRange}
            </span>
            <span className="text-sm font-normal text-slate-400 ml-1">({formatNumber(stats.outOfRangePercent, 1)}%)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <MapPin className="w-5 h-5 text-ocean-400" />
              监测站点分布
            </h2>
            <span className="badge bg-ocean-500/20 text-ocean-300 border border-ocean-500/30">
              {stations.length} 个站点
            </span>
          </div>
          <ReactECharts option={stationMapOption} style={{ height: 380 }} />
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-ocean-400" />
              {selectedParam} 趋势变化
            </h2>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> 近期监测
            </span>
          </div>
          <ReactECharts option={trendOption} style={{ height: 380 }} />
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Droplets className="w-5 h-5 text-ocean-400" />
            环境参数概览
          </h2>
          <span className="text-xs text-slate-500">共 {paramList.length} 项指标</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {paramList.map(p => {
            const pc = PARAM_CONFIG[p];
            const Icon = pc.icon;
            const data = environmentDataList.filter(d => d.parameter_type === p);
            const avg = data.reduce((a, b) => a + b.value, 0) / data.length;
            const isNormal = avg >= pc.normalRange[0] && avg <= pc.normalRange[1];
            return (
              <div
                key={p}
                onClick={() => setSelectedParam(p)}
                className={cn(
                  'p-4 rounded-xl border cursor-pointer transition-all',
                  selectedParam === p
                    ? 'bg-ocean-500/15 border-ocean-500/40 shadow-[0_0_20px_rgba(14,124,134,0.15)]'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                )}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${pc.color}20` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: pc.color }} />
                  </div>
                  <div className="text-sm font-medium text-white">{p}</div>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-display font-bold" style={{ color: pc.color }}>
                      {formatNumber(avg, 2)}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      正常: {pc.normalRange[0]} ~ {pc.normalRange[1]}
                    </div>
                  </div>
                  <span className={cn(
                    'badge text-[10px] px-2 py-0.5',
                    isNormal
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  )}>
                    {isNormal ? '正常' : '偏离'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
