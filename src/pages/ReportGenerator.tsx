import { useState, useRef, useEffect, useMemo } from 'react';
import {
  FileText, FileSpreadsheet, File, LayoutTemplate, Database,
  Download, ChevronDown, Edit3, Save, User, Calendar, Plus,
  Trash2, CheckCircle2, AlertCircle, Eye, X, Loader2, Ship,
  Map, FlaskConical, Activity, Printer
} from 'lucide-react';
import { useAppStore } from '@/store';
import {
  cn, formatDate, reportStatusLabel, reportStatusColor, reportTypeLabel,
  formatArea, formatTonnage, sampleTypeLabel
} from '@/lib/utils';
import { useToast } from '@/components/Toast';
import {
  exportReportPDF, exportReportWord, exportReportExcel, saveReportToStorage
} from '@/lib/exportUtils';
import type { ReportSection } from '@/types';

const templates = [
  { id: 'voyage', name: '航次报告模板', icon: FileText },
  { id: 'assessment', name: '资源评估模板', icon: FileSpreadsheet },
  { id: 'annual', name: '年度报告模板', icon: File },
  { id: 'custom', name: '自定义空白模板', icon: Plus },
];

const exportOptions = [
  { id: 'pdf', name: '导出为 PDF', icon: Printer, color: 'text-red-400', desc: '浏览器打印模式' },
  { id: 'word', name: '导出为 Word', icon: FileText, color: 'text-blue-400', desc: '.doc 格式下载' },
  { id: 'excel', name: '导出为 Excel', icon: FileSpreadsheet, color: 'text-emerald-400', desc: '.csv 格式下载' },
];

export default function ReportGenerator() {
  const { reports, surveyBlocks, voyages, samplingRecords, sampleAnalyses, updateReport } = useAppStore();
  const { showToast } = useToast();
  const [selectedReportId, setSelectedReportId] = useState(reports[0]?.id || '');
  const [activeSectionId, setActiveSectionId] = useState(reports[0]?.sections[0]?.id || '');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [filling, setFilling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const templateRef = useRef<HTMLDivElement>(null);

  const selectedReport = reports.find(r => r.id === selectedReportId);
  const activeSection = selectedReport?.sections.find(s => s.id === activeSectionId);

  const reportVoyages = useMemo(
    () => voyages.filter(v => selectedReport?.voyage_ids.includes(v.id)),
    [voyages, selectedReport]
  );
  const reportBlocks = useMemo(
    () => surveyBlocks.filter(b => selectedReport?.block_ids.includes(b.id)),
    [surveyBlocks, selectedReport]
  );
  const reportSamplings = useMemo(
    () => samplingRecords.filter(s => selectedReport?.block_ids.includes(s.block_id)),
    [samplingRecords, selectedReport]
  );
  const reportAnalyses = useMemo(
    () => sampleAnalyses.filter(a => reportSamplings.some(s => s.id === a.sampling_id)),
    [sampleAnalyses, reportSamplings]
  );

  const dataSources = useMemo(() => ([
    { label: '航次数据', count: reportVoyages.length, type: 'voyage', icon: Ship },
    { label: '区块信息', count: reportBlocks.length, type: 'block', icon: Map },
    { label: '取样数据', count: reportSamplings.length, type: 'sampling', icon: FlaskConical },
    { label: '分析结果', count: reportAnalyses.length, type: 'analysis', icon: Activity },
  ]), [reportVoyages, reportBlocks, reportSamplings, reportAnalyses]);

  useEffect(() => {
    if (selectedReport) setActiveSectionId(selectedReport.sections[0]?.id || '');
  }, [selectedReportId]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setShowExportMenu(false);
      if (templateRef.current && !templateRef.current.contains(e.target as Node)) setShowTemplateMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSectionContentChange = (content: string) => {
    if (!selectedReport || !activeSection) return;
    const updatedSections = selectedReport.sections.map(
      (s: ReportSection) => s.id === activeSectionId ? { ...s, content } : s
    );
    updateReport(selectedReportId, { sections: updatedSections });
  };

  const handleAddSection = () => {
    if (!selectedReport) return;
    const newSection: ReportSection = {
      id: `sec-${Date.now()}`,
      title: `新章节 ${selectedReport.sections.length + 1}`,
      content: '',
      order: selectedReport.sections.length + 1,
    };
    updateReport(selectedReportId, { sections: [...selectedReport.sections, newSection] });
    setActiveSectionId(newSection.id);
    showToast('info', '已添加新章节', '请在编辑器中填写章节标题和内容');
  };

  const handleDeleteSection = (id: string) => {
    if (!selectedReport || selectedReport.sections.length <= 1) {
      showToast('error', '无法删除', '报告至少保留一个章节');
      return;
    }
    const remaining = selectedReport.sections.filter(s => s.id !== id);
    updateReport(selectedReportId, { sections: remaining });
    if (activeSectionId === id) setActiveSectionId(remaining[0]?.id || '');
    showToast('info', '章节已删除');
  };

  const handleStartEditTitle = () => {
    if (!selectedReport) return;
    setDraftTitle(selectedReport.title);
    setEditingTitle(true);
  };

  const handleSaveTitle = () => {
    if (!selectedReport || !draftTitle.trim()) return;
    updateReport(selectedReportId, { title: draftTitle.trim() });
    setEditingTitle(false);
  };

  const handleSaveDraft = async () => {
    if (!selectedReport) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    updateReport(selectedReportId, { status: 'draft' });
    const ok = saveReportToStorage(selectedReportId, selectedReport);
    setSaving(false);
    if (ok) {
      showToast('success', '草稿已保存', `${selectedReport.title} · ${formatDate(new Date().toISOString())}`);
    } else {
      showToast('error', '保存失败', '本地存储不可用，请稍后重试');
    }
  };

  const handleFillData = async (sourceType?: string) => {
    if (!selectedReport) return;
    setFilling(true);
    await new Promise(r => setTimeout(r, 800));
    const newSections = [...selectedReport.sections];

    if (!sourceType || sourceType === 'voyage') {
      if (newSections.length > 0) {
        newSections[0] = {
          ...newSections[0],
          title: newSections[0].title || '一、航次概况',
          content: `本次勘查共执行 ${reportVoyages.length} 个航次。\n\n航次详情：\n${reportVoyages.map(v =>
            `• ${v.name}（${v.vessel}）：${v.start_date} ~ ${v.end_date}，任务进度 ${v.progress}%，团队 ${v.team_members.length} 人`
          ).join('\n')}\n\n任务目标：\n${reportVoyages.map(v => `【${v.name}】${v.objectives}`).join('\n\n')}`
        };
      }
    }
    if (!sourceType || sourceType === 'block') {
      if (newSections.length > 1) {
        newSections[1] = {
          ...newSections[1],
          title: newSections[1].title || '二、勘查区块概况',
          content: `本次勘查涉及 ${reportBlocks.length} 个区块，总面积约 ${formatArea(reportBlocks.reduce((s, b) => s + b.area_km2, 0))}。\n\n区块详情：\n${reportBlocks.map(b =>
            `• ${b.name}（${b.code}）：面积 ${formatArea(b.area_km2)}，水深 ${b.depth_range}，状态「${{planned:'计划中',surveying:'勘查中',completed:'已完成'}[b.status]}」`
          ).join('\n')}`
        };
      }
    }
    if (!sourceType || sourceType === 'sampling') {
      const target = newSections.length > 2 ? newSections[2] : (newSections[1] || newSections[0]);
      const idx = newSections.indexOf(target);
      const typeStats: Record<string, number> = {};
      reportSamplings.forEach(s => { typeStats[s.sample_type] = (typeStats[s.sample_type] || 0) + 1; });
      newSections[idx] = {
        ...target,
        title: target.title || '三、海底取样情况',
        content: `本次勘查共获取海底样品 ${reportSamplings.length} 件，总重量约 ${reportSamplings.reduce((s, x) => s + x.weight_kg, 0).toFixed(0)} kg。\n\n按类型统计：\n${Object.entries(typeStats).map(([t, c]) =>
          `• ${sampleTypeLabel[t] || t}：${c} 件`
        ).join('\n')}\n\n已完成分析测试：${reportAnalyses.length} 件`
      };
    }
    if (!sourceType || sourceType === 'analysis') {
      const lastIdx = newSections.length - 1;
      if (lastIdx >= 0 && reportAnalyses.length > 0) {
        const avgMn = (reportAnalyses.reduce((s, a) => s + a.mn_content, 0) / reportAnalyses.length).toFixed(2);
        const avgNi = (reportAnalyses.reduce((s, a) => s + a.ni_content, 0) / reportAnalyses.length).toFixed(3);
        const avgCo = (reportAnalyses.reduce((s, a) => s + a.co_content, 0) / reportAnalyses.length).toFixed(3);
        newSections[lastIdx] = {
          ...newSections[lastIdx],
          title: newSections[lastIdx].title || '四、资源品位分析',
          content: `基于 ${reportAnalyses.length} 件样品的化学分析结果：\n\n平均品位：\n• 锰（Mn）：${avgMn}%\n• 镍（Ni）：${avgNi}%\n• 钴（Co）：${avgCo}%\n• 综合品位：${(parseFloat(avgNi) + parseFloat(avgCo)).toFixed(3)}%\n\n估算金属资源量：${formatTonnage(reportBlocks.reduce((s, b) => s + b.area_km2 * 12.8 * 0.286 * 10000, 0))}`
        };
      }
    }

    updateReport(selectedReportId, { sections: newSections });
    setFilling(false);
    showToast('success', sourceType ? '单项数据填充完成' : '数据一键填充完成',
      `已更新 ${sourceType ? '1个' : newSections.length}个章节内容`);
  };

  const handleExport = async (type: 'pdf' | 'word' | 'excel') => {
    if (!selectedReport) return;
    setExporting(type);
    setShowExportMenu(false);
    await new Promise(r => setTimeout(r, 500));
    try {
      const data = {
        report: selectedReport,
        blocks: surveyBlocks,
        voyages,
        samplings: samplingRecords,
        analyses: sampleAnalyses,
      };
      let ok = false;
      if (type === 'pdf') { ok = exportReportPDF(data); }
      else if (type === 'word') { ok = exportReportWord(data); }
      else if (type === 'excel') { ok = exportReportExcel(data); }
      setExporting(null);
      if (ok) {
        showToast('success',
          type === 'pdf' ? 'PDF 已打开' : `${type === 'word' ? 'Word' : 'Excel'} 已开始下载`,
          type === 'pdf' ? '请在打印对话框中选择「另存为PDF」' : '文件将自动保存到您的下载目录'
        );
      }
    } catch (e) {
      setExporting(null);
      showToast('error', '导出失败', '请检查浏览器权限设置');
    }
  };

  const StatusBadgeIcon = ({ status }: { status: string }) => {
    if (status === 'approved') return <CheckCircle2 className="w-3 h-3" />;
    if (status === 'reviewing') return <AlertCircle className="w-3 h-3" />;
    return null;
  };

  const previewHtml = useMemo(() => {
    if (!selectedReport) return '';
    const blocksHtml = reportBlocks.map(b => `<li>${b.name}（${b.code}） - ${formatArea(b.area_km2)}，${b.depth_range}</li>`).join('');
    const voyagesHtml = reportVoyages.map(v => `<li>${v.name}（${v.vessel}） - ${v.start_date} ~ ${v.end_date}</li>`).join('');
    const sectionsHtml = selectedReport.sections
      .sort((a, b) => a.order - b.order)
      .map(s => `<section style="margin:20px 0"><h3 style="color:#0E7C86;font-size:16px;margin:0 0 10px;border-bottom:1px solid rgba(14,124,134,0.3);padding-bottom:6px;">${s.title}</h3><div style="font-size:13px;line-height:1.8;color:#CBD5E1;white-space:pre-wrap;">${s.content || '<span style="color:#64748B;font-style:italic">（暂无内容）</span>'}</div></section>`)
      .join('');
    return `
<div style="font-family:'Noto Sans SC',sans-serif;color:#E2E8F0;padding:32px;max-width:760px;margin:0 auto;">
  <div style="text-align:center;padding:24px 0 32px;border-bottom:2px solid rgba(14,124,134,0.4);margin-bottom:28px;">
    <div style="color:#0E7C86;font-size:12px;letter-spacing:4px;margin-bottom:16px;">大洋矿产资源研究开发协会 · DEEP SEA EXPLORATION</div>
    <h1 style="font-size:28px;font-weight:700;color:#F1F5F9;margin:0 0 12px;">${selectedReport.title}</h1>
    <div style="display:inline-block;padding:4px 16px;background:rgba(14,124,134,0.2);border:1px solid rgba(14,124,134,0.4);border-radius:20px;font-size:12px;color:#5CB5D1;">${reportTypeLabel[selectedReport.type]}</div>
    <div style="margin-top:16px;font-size:12px;color:#94A3B8;line-height:1.9;">
      作者：${selectedReport.author} &nbsp;|&nbsp; 创建：${formatDate(selectedReport.created_date)} &nbsp;|&nbsp; 更新：${formatDate(selectedReport.updated_date)}
    </div>
  </div>
  <div style="background:rgba(15,23,42,0.6);border:1px solid rgba(148,163,184,0.1);border-radius:12px;padding:20px;margin-bottom:24px;">
    <div style="font-size:12px;color:#0E7C86;font-weight:600;margin-bottom:10px;letter-spacing:1px;">数据摘要</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 20px;font-size:13px;">
      <div><span style="color:#64748B;">关联区块：</span><span style="color:#F1F5F9;">${reportBlocks.length} 个</span></div>
      <div><span style="color:#64748B;">执行航次：</span><span style="color:#F1F5F9;">${reportVoyages.length} 个</span></div>
      <div><span style="color:#64748B;">取样数量：</span><span style="color:#F1F5F9;">${reportSamplings.length} 件</span></div>
      <div><span style="color:#64748B;">分析样品：</span><span style="color:#F1F5F9;">${reportAnalyses.length} 件</span></div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px;font-size:12px;">
    <div style="background:rgba(15,23,42,0.4);border-radius:10px;padding:16px;">
      <div style="color:#0E7C86;margin-bottom:8px;font-weight:600;">勘查区块</div>
      <ul style="padding-left:18px;margin:0;line-height:2;color:#CBD5E1;">${blocksHtml || '<li style="color:#64748B;">暂无</li>'}</ul>
    </div>
    <div style="background:rgba(15,23,42,0.4);border-radius:10px;padding:16px;">
      <div style="color:#0E7C86;margin-bottom:8px;font-weight:600;">航次列表</div>
      <ul style="padding-left:18px;margin:0;line-height:2;color:#CBD5E1;">${voyagesHtml || '<li style="color:#64748B;">暂无</li>'}</ul>
    </div>
  </div>
  ${sectionsHtml}
  <div style="margin-top:48px;padding-top:16px;border-top:1px solid rgba(148,163,184,0.1);color:#475569;font-size:11px;text-align:center;">
    本报告由深海采矿勘查系统自动生成 · DeepSea Mining Explorer
  </div>
</div>`;
  }, [selectedReport, reportBlocks, reportVoyages, reportSamplings, reportAnalyses]);

  return (
    <div className="flex flex-col gap-4 min-h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-gradient-ocean tracking-wider">报告生成器</h1>
          <p className="text-sm text-slate-400 mt-1">创建、编辑、预览和导出深海勘查专业报告</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleSaveDraft}
            disabled={saving || !selectedReport}
            className="btn-secondary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? '保存中...' : '保存草稿'}</span>
          </button>
          <button
            onClick={() => { setShowPreview(true); showToast('info', '预览模式已打开'); }}
            disabled={!selectedReport}
            className="btn-secondary flex items-center gap-2 disabled:opacity-60"
          >
            <Eye className="w-4 h-4" /><span>预览</span>
          </button>
          <div ref={exportRef} className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={!selectedReport || exporting !== null}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{exporting ? '导出中...' : '导出报告'}</span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', showExportMenu && 'rotate-180')} />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-56 glass-card p-1.5 z-50 animate-fade-in-up shadow-2xl">
                {exportOptions.map(opt => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleExport(opt.id as 'pdf' | 'word' | 'excel')}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-left group"
                    >
                      <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', opt.color)} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-200 group-hover:text-white">{opt.name}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        <div className="col-span-12 lg:col-span-3 glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <h2 className="section-title flex items-center gap-2"><FileText className="w-4 h-4 text-ocean-400" />报告列表</h2>
            <p className="text-xs text-slate-500 mt-1">共 {reports.length} 份报告</p>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
            {reports.map(report => {
              const isSelected = report.id === selectedReportId;
              return (
                <button
                  key={report.id}
                  onClick={() => setSelectedReportId(report.id)}
                  className={cn(
                    'w-full text-left p-3.5 rounded-xl border transition-all duration-300',
                    isSelected
                      ? 'bg-gradient-to-br from-ocean-500/20 to-deep-500/15 border-ocean-500/40 shadow-[0_0_20px_rgba(14,124,134,0.15)]'
                      : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/15'
                  )}
                >
                  <h3 className={cn('font-medium text-sm line-clamp-2 leading-snug mb-2', isSelected ? 'text-white' : 'text-slate-200')}>{report.title}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    <span className="badge border bg-ocean-500/15 text-ocean-300 border-ocean-500/30">{reportTypeLabel[report.type]}</span>
                    <span className={cn('badge border', reportStatusColor[report.status])}>{reportStatusLabel[report.status]}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{report.author}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(report.updated_date)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 glass-card flex flex-col overflow-hidden">
          {selectedReport ? (
            <>
              <div className="p-4 border-b border-white/10 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {editingTitle ? (
                    <input
                      type="text" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)}
                      onBlur={handleSaveTitle} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTitle(); if (e.key === 'Escape') setEditingTitle(false); }}
                      autoFocus className="input-field text-lg font-display font-bold max-w-xl"
                    />
                  ) : (
                    <h2
                      onClick={handleStartEditTitle}
                      className="font-display text-lg font-bold text-white tracking-wide cursor-pointer hover:text-ocean-300 transition-colors truncate"
                    >
                      {selectedReport.title}<Edit3 className="w-3.5 h-3.5 ml-2 text-slate-500 inline shrink-0" />
                    </h2>
                  )}
                  <span className={cn('badge border shrink-0', reportStatusColor[selectedReport.status])}>
                    <StatusBadgeIcon status={selectedReport.status} />{reportStatusLabel[selectedReport.status]}
                  </span>
                </div>
                <button onClick={handleAddSection} className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5 shrink-0">
                  <Plus className="w-3.5 h-3.5" />添加章节
                </button>
              </div>

              <div className="flex-1 flex min-h-0">
                <div className="w-52 border-r border-white/10 flex flex-col shrink-0">
                  <div className="p-3 border-b border-white/10"><span className="data-label">章节导航</span></div>
                  <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
                    {selectedReport.sections.map(section => {
                      const isActive = section.id === activeSectionId;
                      return (
                        <div key={section.id} className="group">
                          <button
                            onClick={() => setActiveSectionId(section.id)}
                            className={cn(
                              'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-sm transition-all duration-200',
                              isActive
                                ? 'bg-ocean-500/15 text-ocean-200 border border-ocean-500/20'
                                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                            )}
                          >
                            <span className="truncate">{section.title}</span>
                            <Trash2
                              onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id); }}
                              className="w-3.5 h-3.5 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                  {activeSection ? (
                    <>
                      <div className="p-4 border-b border-white/10 flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-white">{activeSection.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {activeSection.content ? `${activeSection.content.length} 字符 · 最后编辑已同步` : '空白章节，开始编辑...'}
                          </p>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
                        <textarea
                          value={activeSection.content}
                          onChange={(e) => handleSectionContentChange(e.target.value)}
                          placeholder="在此输入章节内容，支持自动保存..."
                          className="w-full h-full min-h-[380px] bg-transparent border-0 outline-none resize-none text-sm text-slate-300 leading-relaxed placeholder:text-slate-600"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500"><p>选择一个章节开始编辑</p></div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500"><p>从左侧选择一份报告</p></div>
          )}
        </div>

        <div className="col-span-12 lg:col-span-3 glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <h2 className="section-title flex items-center gap-2"><LayoutTemplate className="w-4 h-4 text-ocean-400" />工具栏</h2>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2"><LayoutTemplate className="w-4 h-4 text-ocean-400" /><span className="data-label">模板选择</span></div>
              <div ref={templateRef} className="relative">
                <button onClick={() => setShowTemplateMenu(!showTemplateMenu)} className="w-full btn-secondary flex items-center justify-between">
                  <span className="text-sm text-slate-300">{selectedReport ? reportTypeLabel[selectedReport.type] + '模板' : '选择模板...'}</span>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', showTemplateMenu && 'rotate-180')} />
                </button>
                {showTemplateMenu && (
                  <div className="absolute left-0 right-0 mt-2 glass-card p-1.5 z-50 animate-fade-in-up">
                    {templates.map(tpl => {
                      const Icon = tpl.icon;
                      return (
                        <button key={tpl.id} onClick={() => { setShowTemplateMenu(false); showToast('success', `已应用「${tpl.name}」`); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-left">
                          <Icon className="w-4 h-4 text-ocean-400" /><span className="text-sm text-slate-200">{tpl.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="divider" />

            <div className="space-y-2.5">
              <div className="flex items-center gap-2"><Database className="w-4 h-4 text-ocean-400" /><span className="data-label">数据填充</span></div>
              <div className="space-y-2">
                {dataSources.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={() => handleFillData(item.type)}
                      disabled={filling || item.count === 0}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-ocean-500/20 transition-all text-left group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="flex items-center gap-2 text-sm text-slate-300 group-hover:text-white transition-colors">
                        <Icon className="w-3.5 h-3.5 text-ocean-400" />{item.label}
                      </span>
                      <span className="text-xs font-display text-ocean-400">{item.count} 条</span>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => handleFillData()}
                disabled={filling}
                className="w-full btn-primary flex items-center justify-center gap-2 mt-1 disabled:opacity-60"
              >
                {filling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                <span>{filling ? '正在填充数据...' : '一键填充全部数据'}</span>
              </button>
            </div>

            <div className="divider" />

            <div className="space-y-2.5">
              <div className="flex items-center gap-2"><Download className="w-4 h-4 text-ocean-400" /><span className="data-label">导出选项</span></div>
              <div className="space-y-2">
                {exportOptions.map(opt => {
                  const Icon = opt.icon;
                  const isThis = exporting === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleExport(opt.id as 'pdf' | 'word' | 'excel')}
                      disabled={exporting !== null}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-ocean-500/20 transition-all group disabled:opacity-50"
                    >
                      {isThis ? <Loader2 className={cn('w-4 h-4 animate-spin', opt.color)} /> : <Icon className={cn('w-4 h-4', opt.color)} />}
                      <span className="text-sm text-slate-300 group-hover:text-white transition-colors flex-1 text-left">{opt.name}</span>
                      <Download className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedReport && (
              <>
                <div className="divider" />
                <div className="space-y-2.5">
                  <span className="data-label">报告信息</span>
                  <div className="glass-card p-3 space-y-2">
                    <div className="flex justify-between text-xs"><span className="text-slate-500">作者</span><span className="text-slate-300">{selectedReport.author}</span></div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">创建日期</span><span className="text-slate-300">{formatDate(selectedReport.created_date)}</span></div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">更新日期</span><span className="text-slate-300">{formatDate(selectedReport.updated_date)}</span></div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">章节数</span><span className="text-slate-300">{selectedReport.sections.length}</span></div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">关联航次</span><span className="text-slate-300">{selectedReport.voyage_ids.length}</span></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showPreview && selectedReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in-up p-4">
          <div className="w-full max-w-4xl max-h-[90vh] glass-card flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-ocean-400" />
                <h2 className="section-title">报告预览</h2>
                <span className={cn('badge border', reportStatusColor[selectedReport.status])}>{reportStatusLabel[selectedReport.status]}</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleExport('pdf')} className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" />打印 / PDF
                </button>
                <button onClick={() => setShowPreview(false)} className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin bg-gradient-to-br from-[#0B1220] to-[#0F172A]" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </div>
        </div>
      )}
    </div>
  );
}
