import { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Waves, MapPin, Ruler, BarChart3, Calendar, Crosshair,
  TrendingDown, TrendingUp, Layers, Download
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn, formatNumber, formatDate } from '@/lib/utils';

export default function TopographyData() {
  const { topographyDataList, surveyBlocks } = useAppStore();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const topoData = topographyDataList[selectedIndex];
  const block = surveyBlocks.find(b => b.id === topoData?.block_id);

  const stats = useMemo(() => {
    if (!topoData) return { min: 0, max: 0, avg: 0, range: 0, count: 0 };
    const depths = topoData.depth_grid.map(p => p.z);
    const min = Math.min(...depths);
    const max = Math.max(...depths);
    const avg = depths.reduce((a, b) => a + b, 0) / depths.length;
    return { min, max, avg, range: max - min, count: depths.length };
  }, [topoData]);

  const heatmapOption = useMemo(() => {
    if (!topoData) return {};
    const data = topoData.depth_grid.map(p => [p.x, p.y, p.z]);
    const xMax = Math.max(...topoData.depth_grid.map(p => p.x));
    const yMax = Math.max(...topoData.depth_grid.map(p => p.y));
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(11, 18, 32, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.5)',
        textStyle: { color: '#E2E8F0' },
        formatter: (params: any) =>
          `水深: <b>${formatNumber(params.value[2], 0)}m</b><br/>X: ${params.value[0]} | Y: ${params.value[1]}`
      },
      grid: { left: 40, right: 40, top: 20, bottom: 40 },
      xAxis: {
        type: 'category',
        data: Array.from({ length: xMax + 1 }, (_, i) => i),
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.1)' } },
        axisLabel: { color: '#64748B', fontSize: 10 },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } }
      },
      yAxis: {
        type: 'category',
        data: Array.from({ length: yMax + 1 }, (_, i) => i),
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.1)' } },
        axisLabel: { color: '#64748B', fontSize: 10 },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } }
      },
      visualMap: {
        min: stats.min,
        max: stats.max,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        textStyle: { color: '#94A3B8', fontSize: 10 },
        inRange: {
          color: ['#0E7C86', '#2E9DC2', '#5CB5D1', '#2F6BD4', '#1D4FB9', '#0E275C']
        },
        itemWidth: 15,
        itemHeight: 120
      },
      series: [
        {
          name: '水深热力图',
          type: 'heatmap',
          data,
          label: { show: false },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(14, 124, 134, 0.5)'
            }
          }
        },
        {
          name: '等高线',
          type: 'contour',
          data,
          contourStyle: {
            color: 'rgba(255,255,255,0.3)',
            width: 1
          },
          label: {
            show: true,
            color: '#E2E8F0',
            fontSize: 9,
            formatter: (params: any) => `${Math.round(params.value)}m`
          },
          levels: 8,
          min: stats.min,
          max: stats.max
        }
      ]
    };
  }, [topoData, stats]);

  const histogramOption = useMemo(() => {
    if (!topoData) return {};
    const depths = topoData.depth_grid.map(p => p.z);
    const min = Math.floor(stats.min / 100) * 100;
    const max = Math.ceil(stats.max / 100) * 100;
    const binSize = 100;
    const bins: Record<number, number> = {};
    for (let i = min; i <= max; i += binSize) bins[i] = 0;
    depths.forEach(d => {
      const bin = Math.floor(d / binSize) * binSize;
      if (bins[bin] !== undefined) bins[bin]++;
    });
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(11, 18, 32, 0.95)',
        borderColor: 'rgba(14, 124, 134, 0.5)',
        textStyle: { color: '#E2E8F0' },
        formatter: (params: any) =>
          `${params[0].axisValue}-${params[0].axisValue + 100}m<br/>频次: <b>${params[0].value}</b>`
      },
      grid: { left: 40, right: 20, top: 20, bottom: 30 },
      xAxis: {
        type: 'category',
        data: Object.keys(bins).map(k => `${k}`),
        axisLabel: { color: '#64748B', fontSize: 9, rotate: 45 },
        axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748B', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.1)' } }
      },
      series: [{
        type: 'bar',
        data: Object.values(bins),
        barWidth: '60%',
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#2E9DC2' },
              { offset: 1, color: '#0E7C86' }
            ]
          },
          borderRadius: [4, 4, 0, 0]
        }
      }]
    };
  }, [topoData, stats]);

  if (!topoData) {
    return <div className="text-slate-400 text-center py-20">暂无地形数据</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Waves className="w-6 h-6 text-ocean-400" />
            <h1 className="text-2xl font-display font-bold text-gradient-ocean">海底地形测量</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">多波束测深系统数据可视化与分析</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          导出数据
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {topographyDataList.map((t, i) => (
          <button
            key={t.id}
            onClick={() => setSelectedIndex(i)}
            className={cn(
              'shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all border',
              selectedIndex === i
                ? 'bg-ocean-500/20 border-ocean-500/50 text-ocean-300'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            )}
          >
            {surveyBlocks.find(b => b.id === t.block_id)?.code || t.id}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">最浅水深</span>
            <TrendingUp className="w-4 h-4 text-ocean-400" />
          </div>
          <div className="data-value">{formatNumber(stats.min, 0)}<span className="text-sm font-normal text-slate-400 ml-1">m</span></div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">最深水深</span>
            <TrendingDown className="w-4 h-4 text-deep-400" />
          </div>
          <div className="data-value">{formatNumber(stats.max, 0)}<span className="text-sm font-normal text-slate-400 ml-1">m</span></div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">平均水深</span>
            <BarChart3 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="data-value">{formatNumber(stats.avg, 0)}<span className="text-sm font-normal text-slate-400 ml-1">m</span></div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="data-label">水深落差</span>
            <Crosshair className="w-4 h-4 text-ocean-300" />
          </div>
          <div className="data-value">{formatNumber(stats.range, 0)}<span className="text-sm font-normal text-slate-400 ml-1">m</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <Layers className="w-5 h-5 text-ocean-400" />
              海底地形图
            </h2>
            <span className="badge bg-ocean-500/20 text-ocean-300 border border-ocean-500/30">
              热力图 + 等高线
            </span>
          </div>
          <ReactECharts option={heatmapOption} style={{ height: 420 }} />
        </div>

        <div className="space-y-6">
          <div className="glass-card p-5">
            <h2 className="section-title flex items-center gap-2 mb-4">
              <Ruler className="w-5 h-5 text-ocean-400" />
              测量参数
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> 区块
                </span>
                <span className="text-sm font-medium text-white">{block?.name || '-'}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <Ruler className="w-3.5 h-3.5" /> 分辨率
                </span>
                <span className="text-sm font-medium text-ocean-300">{topoData.resolution}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <BarChart3 className="w-3.5 h-3.5" /> 网格点数
                </span>
                <span className="text-sm font-medium text-white">{formatNumber(stats.count, 0)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> 测量日期
                </span>
                <span className="text-sm font-medium text-white">{formatDate(topoData.survey_date)}</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-5">
            <h2 className="section-title flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-ocean-400" />
              水深分布统计
            </h2>
            <ReactECharts option={histogramOption} style={{ height: 220 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
