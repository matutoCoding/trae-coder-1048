import { Gauge, TrendingUp, Target, BarChart3, PieChart, Activity, MapPin, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { useAppStore } from '@/store';
import { cn, formatTonnage, formatArea, formatDate, formatNumber } from '@/lib/utils';

export default function ResourceAssessment() {
  const { resourceAssessments, surveyBlocks } = useAppStore();

  const getBlockName = (id: string) => surveyBlocks.find((b) => b.id === id)?.name || id;
  const getBlockCode = (id: string) => surveyBlocks.find((b) => b.id === id)?.code || id;

  const totalTonnage = resourceAssessments.reduce((s, r) => s + r.estimated_tonnage, 0);
  const avgConfidence = Math.round(resourceAssessments.reduce((s, r) => s + r.confidence_level, 0) / resourceAssessments.length);

  const pieOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(14, 124, 134, 0.3)',
      textStyle: { color: '#e2e8f0' },
      formatter: '{b}: {c} 吨 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: '#94a3b8', fontSize: 11 },
      itemWidth: 10,
      itemHeight: 10,
    },
    series: [{
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderColor: 'rgba(11, 18, 32, 1)',
        borderWidth: 2,
      },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 13, fontWeight: 'bold', color: '#fff' },
        itemStyle: { shadowBlur: 20, shadowColor: 'rgba(14, 124, 134, 0.4)' }
      },
      data: resourceAssessments.map((r) => ({
        name: getBlockCode(r.block_id),
        value: r.estimated_tonnage,
        itemStyle: {
          color: r.block_id === 'blk-001' ? '#2E9DC2' :
                 r.block_id === 'blk-002' ? '#2563EB' :
                 r.block_id === 'blk-004' ? '#0E7C86' : '#5C8EDF'
        }
      }))
    }]
  };

  const radarOption = {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(14, 124, 134, 0.3)',
      textStyle: { color: '#e2e8f0' },
    },
    legend: {
      data: resourceAssessments.map((r) => getBlockCode(r.block_id)),
      bottom: 0,
      textStyle: { color: '#94a3b8', fontSize: 11 },
      itemWidth: 12,
      itemHeight: 8,
    },
    radar: {
      indicator: [
        { name: '锰 Mn', max: 35 },
        { name: '镍 Ni', max: 2 },
        { name: '钴 Co', max: 1 },
        { name: '铜 Cu', max: 1.5 },
      ],
      center: ['50%', '45%'],
      radius: '62%',
      splitNumber: 4,
      axisName: { color: '#94a3b8', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.2)' } },
      splitArea: { areaStyle: { color: ['rgba(14, 124, 134, 0.02)', 'rgba(14, 124, 134, 0.05)'] } },
      axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } },
    },
    series: [{
      type: 'radar',
      data: resourceAssessments.map((r, i) => ({
        name: getBlockCode(r.block_id),
        value: [r.average_grade_mn, r.average_grade_ni, r.average_grade_co, r.average_grade_cu],
        lineStyle: {
          width: 2,
          color: i === 0 ? '#2E9DC2' : i === 1 ? '#2563EB' : '#0E7C86',
        },
        areaStyle: {
          color: i === 0 ? 'rgba(46, 157, 194, 0.15)' :
                 i === 1 ? 'rgba(37, 99, 235, 0.15)' : 'rgba(14, 124, 134, 0.15)',
        },
        itemStyle: {
          color: i === 0 ? '#2E9DC2' : i === 1 ? '#2563EB' : '#0E7C86',
        },
      }))
    }]
  };

  const barOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(14, 124, 134, 0.3)',
      textStyle: { color: '#e2e8f0' },
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        const p = params[0];
        return `${p.name}<br/>资源量: ${formatTonnage(p.value)}`;
      }
    },
    grid: { left: 50, right: 20, top: 20, bottom: 35 },
    xAxis: {
      type: 'category',
      data: resourceAssessments.map((r) => getBlockCode(r.block_id)),
      axisLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.3)' } },
      axisLabel: { color: '#94a3b8', fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      name: '吨',
      nameTextStyle: { color: '#64748b', fontSize: 10 },
      axisLine: { show: false },
      axisLabel: {
        color: '#94a3b8',
        fontSize: 10,
        formatter: (v: number) => {
          if (v >= 100000000) return (v / 100000000).toFixed(0) + '亿';
          if (v >= 10000) return (v / 10000).toFixed(0) + '万';
          return String(v);
        }
      },
      splitLine: { lineStyle: { color: 'rgba(14, 124, 134, 0.1)' } },
    },
    series: [{
      type: 'bar',
      barWidth: '45%',
      data: resourceAssessments.map((r, i) => ({
        value: r.estimated_tonnage,
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: i === 0 ? '#5CB5D1' : i === 1 ? '#5C8EDF' : '#2E9DC2' },
              { offset: 1, color: i === 0 ? '#0B656D' : i === 1 ? '#163B8B' : '#084E54' },
            ]
          }
        }
      }))
    }]
  };

  const stats = [
    { label: '总资源量', value: formatTonnage(totalTonnage), icon: TrendingUp, color: 'text-ocean-400', sub: '已评估区块' },
    { label: '平均置信度', value: avgConfidence + '%', icon: Target, color: 'text-emerald-400', sub: '综合评估' },
    { label: '评估区块', value: resourceAssessments.length, icon: MapPin, color: 'text-deep-400', sub: '覆盖面积 ' + formatArea(resourceAssessments.reduce((s, r) => s + r.assessment_area, 0)) },
    { label: '完成报告', value: '3 份', icon: BarChart3, color: 'text-cyan-400', sub: '本年度' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">资源评估</h1>
          <p className="text-sm text-slate-400 mt-1">多金属结核与富钴结壳资源量估算与品位分析</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-4">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-ocean-500/10 to-transparent rounded-full -translate-y-12 translate-x-12" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                  <s.icon className={cn('w-4 h-5', s.color)} />
                </div>
              </div>
              <p className="text-xs text-slate-400 mb-0.5">{s.label}</p>
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-ocean-400" />
            <h3 className="text-sm font-semibold text-white">资源量分布</h3>
          </div>
          <ReactECharts option={pieOption} style={{ height: 240 }} />
        </div>

        <div className="rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-ocean-400" />
            <h3 className="text-sm font-semibold text-white">品位雷达图 (%)</h3>
          </div>
          <ReactECharts option={radarOption} style={{ height: 240 }} />
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-ocean-400" />
          <h3 className="text-sm font-semibold text-white">各区块估算储量</h3>
        </div>
        <ReactECharts option={barOption} style={{ height: 260 }} />
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-white">评估结果详情</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {resourceAssessments.map((r) => {
            const confidenceColor = r.confidence_level >= 70 ? 'text-emerald-400' : r.confidence_level >= 50 ? 'text-amber-400' : 'text-red-400';
            const ConfidenceIcon = r.confidence_level >= 70 ? CheckCircle : AlertCircle;
            return (
              <div key={r.id} className="relative overflow-hidden rounded-xl border border-white/10 bg-abyss-light/60 backdrop-blur p-5 hover:border-ocean-500/30 transition-colors">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-ocean-500 via-deep-500 to-ocean-500 opacity-60" />
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-white font-semibold text-sm">{getBlockName(r.block_id)}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{getBlockCode(r.block_id)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <ConfidenceIcon className={cn('w-3.5 h-3.5', confidenceColor)} />
                    <span className={cn('text-sm font-bold', confidenceColor)}>{r.confidence_level}%</span>
                  </div>
                </div>

                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">估算资源量</span>
                    <span className="text-ocean-300 font-semibold">{formatTonnage(r.estimated_tonnage)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">评估面积</span>
                    <span className="text-white">{formatArea(r.assessment_area)}</span>
                  </div>
                  {r.nodule_abundance > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">结核丰度</span>
                      <span className="text-white">{r.nodule_abundance} kg/m²</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">综合品位</span>
                    <span className="text-white">
                      Mn {r.average_grade_mn}% / Ni {r.average_grade_ni}% / Co {r.average_grade_co}%
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                    <Calendar className="w-3 h-3" />
                    <span>评估日期: {formatDate(r.assessment_date)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Gauge className="w-3 h-3" />
                    <span className="truncate">{r.methodology}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
