import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  FileText, FileSpreadsheet, File, LayoutTemplate, Database,
  Download, ChevronDown, Edit3, Save, User, Calendar, Plus,
  Trash2, CheckCircle2, AlertCircle, Eye, X, Loader2, Ship,
  Map, FlaskConical, Activity, Printer, GripVertical, Copy,
  History, RotateCcw, Search, HistoryIcon, Filter, Circle
} from 'lucide-react';
import { useAppStore } from '@/store';
import {
  cn, formatDate, reportStatusLabel, reportStatusColor, reportTypeLabel,
  formatArea, formatTonnage, sampleTypeLabel, formatRelativeTime
} from '@/lib/utils';
import { useToast } from '@/components/Toast';
import {
  exportReportPDF, exportReportWord, exportReportExcel, saveReportToStorage,
  addReportVersion, getReportVersions, restoreReportVersion,
  setLastVisitedReport, getLastVisitedReport, DEFAULT_REPORT_SECTIONS,
  loadReportFromStorage, autosaveReport, getAutosavedReport, clearAutosave,
  type VersionSnapshot, type ExportResult, type RestoredVersion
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

  const [selectedReportId, setSelectedReportId] = useState<string>('');
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [selectedExportSections, setSelectedExportSections] = useState<Set<string>>(new Set());
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [filling, setFilling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [versions, setVersions] = useState<VersionSnapshot[]>([]);
  const [restoring, setRestoring] = useState(false);
  const [, forceUpdate] = useState(0);
  const [autosaveIndicator, setAutosaveIndicator] = useState<'idle' | 'saving' | 'saved'>('idle');
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const exportRef = useRef<HTMLDivElement>(null);
  const templateRef = useRef<HTMLDivElement>(null);

  // 初始化：自动加载上次访问的报告，并检查实时自动保存
  useEffect(() => {
    const last = getLastVisitedReport();
    const reportId = (last && reports.find(r => r.id === last)) ? last : reports[0]?.id;
    if (reportId) {
      setSelectedReportId(reportId);
      setLastVisitedReport(reportId);

      // 优先加载实时自动保存（最新）
      const autosaved = getAutosavedReport(reportId);
      if (autosaved) {
        try {
          const renumbered = autosaved.sections.map((s, i) => ({ ...s, order: i + 1 }));
          updateReport(reportId, { title: autosaved.title, sections: renumbered });
          showToast('info', '已恢复上次未保存的编辑内容', `自动保存于 ${formatDate(autosaved.savedAt)} ${formatRelativeTime(autosaved.savedAt)}`);
          return;
        } catch { /* noop */ }
      }

      // 再尝试恢复手动保存的草稿
      const draft = loadReportFromStorage(reportId);
      if (draft?.data && typeof draft.data === 'object') {
        try {
          const d = draft.data as { sections?: ReportSection[]; title?: string };
          if (d.sections && Array.isArray(d.sections)) {
            updateReport(reportId, { sections: d.sections });
          }
          if (d.title) {
            updateReport(reportId, { title: d.title });
          }
          showToast('info', '已自动恢复上次编辑内容', `保存于 ${formatDate(draft.savedAt || new Date().toISOString())}`);
        } catch { /* noop */ }
      }
    }
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setShowExportMenu(false);
      if (templateRef.current && !templateRef.current.contains(e.target as Node)) setShowTemplateMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedReport = reports.find(r => r.id === selectedReportId);
  const activeSection = selectedReport?.sections.find(s => s.id === activeSectionId);

  // 获取当前有效标题（编辑中或已保存）
  const getCurrentTitle = useCallback(() => {
    if (editingTitle && draftTitle.trim()) return draftTitle.trim();
    return selectedReport?.title || '';
  }, [editingTitle, draftTitle, selectedReport]);

  // 防抖自动保存
  const triggerAutosave = useCallback(() => {
    if (!selectedReportId || !selectedReport) return;
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    setAutosaveIndicator('saving');
    autosaveTimerRef.current = setTimeout(() => {
      const title = getCurrentTitle();
      const ok = autosaveReport(selectedReportId, {
        title,
        sections: selectedReport.sections,
      });
      setAutosaveIndicator(ok ? 'saved' : 'idle');
      setTimeout(() => setAutosaveIndicator('idle'), 1500);
    }, 1000);
  }, [selectedReportId, selectedReport, getCurrentTitle]);

  // 编辑内容变化时触发自动保存
  useEffect(() => {
    if (selectedReport?.sections.length) triggerAutosave();
  }, [selectedReport?.sections, triggerAutosave]);

  // 编辑标题时也触发自动保存
  useEffect(() => {
    if (editingTitle && draftTitle) triggerAutosave();
  }, [draftTitle, editingTitle, triggerAutosave]);

  // 页面关闭前自动保存
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (selectedReportId && selectedReport) {
        const title = getCurrentTitle();
        autosaveReport(selectedReportId, { title, sections: selectedReport.sections });
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [selectedReportId, selectedReport, getCurrentTitle]);

  // 切换报告时
  const handleSelectReport = useCallback((id: string) => {
    if (selectedReportId && selectedReportId !== id && selectedReport) {
      // 切换前先自动保存当前
      const title = getCurrentTitle();
      autosaveReport(selectedReportId, { title, sections: selectedReport.sections });
    }
    setSelectedReportId(id);
    setLastVisitedReport(id);
    setSelectedExportSections(new Set());
    setVersions(getReportVersions(id));
    // 检查新报告是否有自动保存
    const autosaved = getAutosavedReport(id);
    if (autosaved) {
      showToast('info', '该报告有未保存的编辑内容', `自动保存于 ${formatRelativeTime(autosaved.savedAt)}`);
    }
  }, [selectedReportId, selectedReport, getCurrentTitle, showToast]);

  useEffect(() => {
    if (selectedReportId) {
      setVersions(getReportVersions(selectedReportId));
      const report = reports.find(r => r.id === selectedReportId);
      if (report) setActiveSectionId(report.sections[0]?.id || '');
    }
  }, [selectedReportId]);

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

  const handleFillDefaultSections = () => {
    if (!selectedReport) return;
    const existingTitles = new Set(selectedReport.sections.map(s => s.title));
    const toAdd: ReportSection[] = [];
    let nextOrder = selectedReport.sections.length + 1;
    DEFAULT_REPORT_SECTIONS.forEach(tpl => {
      if (!existingTitles.has(tpl.title)) {
        toAdd.push({
          id: `sec-${Date.now()}-${toAdd.length}`,
          title: tpl.title,
          content: '',
          order: nextOrder++,
        });
      }
    });
    if (toAdd.length === 0) {
      showToast('info', '常用章节已全部存在', '无需补齐');
      return;
    }
    updateReport(selectedReportId, { sections: [...selectedReport.sections, ...toAdd] });
    showToast('success', `已补齐 ${toAdd.length} 个常用章节`, '可继续编辑或删除不需要的章节');
  };

  const handleCopySection = (id: string) => {
    if (!selectedReport) return;
    const src = selectedReport.sections.find(s => s.id === id);
    if (!src) return;
    const newSec: ReportSection = {
      id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: `${src.title}（副本）`,
      content: src.content || '',
      order: src.order + 0.5,
    };
    const updated = [...selectedReport.sections, newSec]
      .sort((a, b) => a.order - b.order)
      .map((s, i) => ({ ...s, order: i + 1 }));
    updateReport(selectedReportId, { sections: updated });
    setActiveSectionId(newSec.id);
    showToast('success', '章节已复制', `新章节：${newSec.title}`);
  };

  const handleDeleteSection = (id: string) => {
    if (!selectedReport || selectedReport.sections.length <= 1) {
      showToast('error', '无法删除', '报告至少保留一个章节');
      return;
    }
    const remaining = selectedReport.sections.filter(s => s.id !== id)
      .map((s, i) => ({ ...s, order: i + 1 }));
    updateReport(selectedReportId, { sections: remaining });
    setSelectedExportSections(prev => { const n = new Set(prev); n.delete(id); return n; });
    if (activeSectionId === id) setActiveSectionId(remaining[0]?.id || '');
    showToast('info', '章节已删除');
  };

  // 拖拽排序
  const handleDragStart = (id: string) => {
    setDraggingId(id);
  };
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggingId && draggingId !== id) setDragOverId(id);
  };
  const handleDrop = (targetId: string) => {
    if (!selectedReport || !draggingId || draggingId === targetId) {
      setDraggingId(null); setDragOverId(null); return;
    }
    const list = [...selectedReport.sections];
    const srcIdx = list.findIndex(s => s.id === draggingId);
    const tgtIdx = list.findIndex(s => s.id === targetId);
    if (srcIdx < 0 || tgtIdx < 0) return;
    const [moved] = list.splice(srcIdx, 1);
    list.splice(tgtIdx, 0, moved);
    const reordered = list.map((s, i) => ({ ...s, order: i + 1 }));
    updateReport(selectedReportId, { sections: reordered });
    setDraggingId(null); setDragOverId(null);
    showToast('info', '章节顺序已更新');
  };
  const handleDragEnd = () => {
    setDraggingId(null); setDragOverId(null);
  };

  // 章节多选用于导出
  const toggleExportSection = (id: string) => {
    setSelectedExportSections(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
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

    // 先保存正在编辑的标题
    let finalTitle = selectedReport.title;
    if (editingTitle && draftTitle.trim()) {
      finalTitle = draftTitle.trim();
      updateReport(selectedReportId, { title: finalTitle });
      setEditingTitle(false);
    }

    // 构建完整报告（含最新标题）用于保存
    const reportToSave = {
      ...selectedReport,
      title: finalTitle,
      status: 'draft' as const,
    };

    updateReport(selectedReportId, { status: 'draft' });
    saveReportToStorage(selectedReportId, reportToSave);
    const version = addReportVersion(selectedReportId, reportToSave);
    setVersions(getReportVersions(selectedReportId));

    // 保存成功后清除自动保存
    clearAutosave(selectedReportId);

    setSaving(false);
    showToast('success', '草稿已保存', `${finalTitle} · ${formatDate(version.timestamp)} · ${version.sectionCount} 章 · ${version.totalChars} 字`);
  };

  const handleRestoreVersion = async (versionId: string) => {
    if (!selectedReport) return;
    setRestoring(true);
    await new Promise(r => setTimeout(r, 400));
    const restored = restoreReportVersion(selectedReportId, versionId) as RestoredVersion | null;
    if (restored) {
      const renumbered = restored.sections.map((s, i) => ({ ...s, order: i + 1 }));
      // 同时恢复标题和章节
      updateReport(selectedReportId, { title: restored.title, sections: renumbered });
      // 如果正在编辑标题，同步更新draftTitle
      setDraftTitle(restored.title);
      // 清除自动保存，避免旧的自动保存覆盖刚恢复的内容
      clearAutosave(selectedReportId);
      const v = versions.find(x => x.id === versionId);
      showToast(
        'success',
        '已恢复历史版本',
        `${restored.title} · ${formatDate(v?.timestamp || new Date().toISOString())} · ${restored.sections.length} 章`
      );
    } else {
      showToast('error', '恢复失败', '版本数据已损坏或过期');
    }
    setRestoring(false);
    setShowVersions(false);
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
      if (idx >= 0) {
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
        selectedSectionIds: selectedExportSections.size > 0 ? [...selectedExportSections] : undefined,
      };
      let result: ExportResult | null = null;
      if (type === 'pdf') result = exportReportPDF(data);
      else if (type === 'word') result = exportReportWord(data);
      else if (type === 'excel') result = exportReportExcel(data);
      setExporting(null);
      if (result && result.ok) {
        const rangeMsg = selectedExportSections.size > 0 ? `（节选 ${selectedExportSections.size} 章）` : '';
        showToast('success',
          type === 'pdf' ? 'PDF 已打开，请在打印框中另存' : `${type === 'word' ? 'Word' : 'Excel'} 文件已开始下载`,
          `${result.filename} ${result.size} ${rangeMsg}`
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
    const previewSections = selectedReport.sections
      .slice()
      .sort((a, b) => a.order - b.order)
      .filter(s => selectedExportSections.size === 0 || selectedExportSections.has(s.id));
    const sectionsHtml = previewSections
      .map(s => `<section style="margin:20px 0"><h3 style="color:#0E7C86;font-size:16px;margin:0 0 10px;border-bottom:1px solid rgba(14,124,134,0.3);padding-bottom:6px;">${s.title}</h3><div style="font-size:13px;line-height:1.8;color:#CBD5E1;white-space:pre-wrap;">${s.content || '<span style="color:#64748B;font-style:italic">（暂无内容）</span>'}</div></section>`)
      .join('');
    const rangeTag = selectedExportSections.size > 0
      ? `<div style="display:inline-block;padding:3px 14px;background:rgba(14,124,134,0.15);border:1px solid rgba(14,124,134,0.3);border-radius:14px;font-size:11px;color:#5CB5D1;margin-bottom:12px;">预览范围：已选 ${selectedExportSections.size} / ${selectedReport.sections.length} 章</div>`
      : '';
    return `
<div style="font-family:'Noto Sans SC',sans-serif;color:#E2E8F0;padding:32px;max-width:760px;margin:0 auto;">
  <div style="text-align:center;padding:24px 0 32px;border-bottom:2px solid rgba(14,124,134,0.4);margin-bottom:28px;">
    <div style="color:#0E7C86;font-size:12px;letter-spacing:4px;margin-bottom:16px;">大洋矿产资源研究开发协会 · DEEP SEA EXPLORATION</div>
    ${rangeTag}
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
  }, [selectedReport, reportBlocks, reportVoyages, reportSamplings, reportAnalyses, selectedExportSections]);

  return (
    <div className="flex flex-col gap-4 min-h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-gradient-ocean tracking-wider">报告生成器</h1>
          <p className="text-sm text-slate-400 mt-1">创建、编辑、预览和导出深海勘查专业报告</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => { setShowVersions(true); setVersions(getReportVersions(selectedReportId)); }}
            disabled={!selectedReport}
            className="btn-secondary flex items-center gap-2 disabled:opacity-60"
          >
            <History className="w-4 h-4" /><span>保存历史</span>
            {versions.length > 0 && <span className="badge bg-ocean-500/20 text-ocean-300 !px-1.5 !py-0 text-[10px]">{versions.length}</span>}
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={saving || !selectedReport}
            className="btn-secondary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? '保存中...' : '保存草稿'}</span>
          </button>
          <button
            onClick={() => { setShowPreview(true); showToast('info', '预览模式已打开', selectedExportSections.size > 0 ? `预览范围：${selectedExportSections.size} 章` : '预览全部章节'); }}
            disabled={!selectedReport}
            className="btn-secondary flex items-center gap-2 disabled:opacity-60"
          >
            <Eye className="w-4 h-4" /><span>预览{selectedExportSections.size > 0 ? `(${selectedExportSections.size})` : ''}</span>
          </button>
          <div ref={exportRef} className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={!selectedReport || exporting !== null}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{exporting ? '导出中...' : selectedExportSections.size > 0 ? `导出(${selectedExportSections.size}章)` : '导出报告'}</span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', showExportMenu && 'rotate-180')} />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-60 glass-card p-1.5 z-50 animate-fade-in-up shadow-2xl">
                <div className="px-3 py-1.5 text-[10px] text-slate-500 uppercase tracking-wider border-b border-white/5 mb-1">
                  {selectedExportSections.size > 0 ? `导出已选 ${selectedExportSections.size} 个章节` : '导出全部章节'}
                </div>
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
            <p className="text-xs text-slate-500 mt-1">共 {reports.length} 份报告 · 自动恢复上次编辑</p>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
            {reports.map(report => {
              const isSelected = report.id === selectedReportId;
              const lastEdit = versions.find(v => v.id);
              return (
                <button
                  key={report.id}
                  onClick={() => handleSelectReport(report.id)}
                  className={cn(
                    'w-full text-left p-3.5 rounded-xl border transition-all duration-300 relative overflow-hidden',
                    isSelected
                      ? 'bg-gradient-to-br from-ocean-500/20 to-deep-500/15 border-ocean-500/40 shadow-[0_0_20px_rgba(14,124,134,0.15)]'
                      : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/15'
                  )}
                >
                  {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-ocean-400 to-deep-400 rounded-l-xl" />}
                  <h3 className={cn('font-medium text-sm line-clamp-2 leading-snug mb-2', isSelected ? 'text-white' : 'text-slate-200')}>{report.title}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    <span className="badge border bg-ocean-500/15 text-ocean-300 border-ocean-500/30">{reportTypeLabel[report.type]}</span>
                    <span className={cn('badge border', reportStatusColor[report.status])}>{reportStatusLabel[report.status]}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{report.author}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(report.updated_date)}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[10px] text-ocean-400/80">
                    <HistoryIcon className="w-3 h-3" />
                    <span>{report.sections.length} 章 · {report.voyage_ids.length} 航次</span>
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
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {selectedExportSections.size > 0
                      ? `已选 ${selectedExportSections.size}/${selectedReport.sections.length} 章导出`
                      : `${selectedReport.sections.length} 个章节`}
                  </span>
                  {/* 自动保存指示器 */}
                  <span className="text-[10px] shrink-0 flex items-center gap-1">
                    {autosaveIndicator === 'saving' && (
                      <span className="text-ocean-400 flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" />自动保存中…
                      </span>
                    )}
                    {autosaveIndicator === 'saved' && (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />已自动保存
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={handleFillDefaultSections} className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5">
                    <LayoutTemplate className="w-3.5 h-3.5" />补齐常用章节
                  </button>
                  <button onClick={handleAddSection} className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" />添加章节
                  </button>
                </div>
              </div>

              <div className="flex-1 flex min-h-0">
                <div className="w-60 border-r border-white/10 flex flex-col shrink-0">
                  <div className="p-3 border-b border-white/10 flex items-center justify-between">
                    <span className="data-label">章节导航</span>
                    {selectedExportSections.size > 0 && (
                      <button onClick={() => setSelectedExportSections(new Set())} className="text-[10px] text-ocean-400 hover:text-ocean-300">清除筛选</button>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 px-3 py-1.5 border-b border-white/5 flex items-center gap-1">
                    <Filter className="w-3 h-3" />点击 ⬤ 多选后可按范围导出 · 拖拽 ≡ 排序
                  </div>
                  <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
                    {selectedReport.sections
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map(section => {
                      const isActive = section.id === activeSectionId;
                      const isSelected = selectedExportSections.has(section.id);
                      return (
                        <div
                          key={section.id}
                          draggable
                          onDragStart={() => handleDragStart(section.id)}
                          onDragOver={(e) => handleDragOver(e, section.id)}
                          onDrop={() => handleDrop(section.id)}
                          onDragEnd={handleDragEnd}
                          className={cn(
                            'group flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-move transition-all duration-200 border',
                            dragOverId === section.id && draggingId !== section.id
                              ? 'bg-ocean-500/10 border-ocean-500/40 border-dashed'
                              : isActive
                              ? 'bg-ocean-500/15 text-ocean-200 border-ocean-500/20'
                              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border-transparent',
                            draggingId === section.id && 'opacity-50'
                          )}
                        >
                          <GripVertical className="w-3 h-3 text-slate-600 shrink-0 group-hover:text-slate-400 transition-colors" />
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleExportSection(section.id); forceUpdate(n => n + 1); }}
                            className="shrink-0 transition-colors"
                            title="选择该章节用于导出"
                          >
                            <Circle
                              className={cn(
                                'w-3 h-3 transition-all',
                                isSelected ? 'fill-ocean-400 text-ocean-400' : 'text-slate-600 group-hover:text-slate-400'
                              )}
                            />
                          </button>
                          <button
                            onClick={() => setActiveSectionId(section.id)}
                            className="flex-1 text-left text-sm truncate"
                          >
                            {section.title}
                          </button>
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleCopySection(section.id); }}
                              className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 text-slate-500 hover:text-ocean-400 transition-colors"
                              title="复制章节"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id); }}
                              className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 text-slate-500 hover:text-red-400 transition-colors"
                              title="删除章节"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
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
                            {activeSection.content
                              ? `${activeSection.content.length} 字符 · 编辑已同步至状态`
                              : '空白章节，开始编辑...'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleCopySection(activeSection.id)}
                            className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-ocean-400 hover:border-ocean-500/30 transition-colors"
                            title="复制该章节"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        </div>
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
              <button onClick={handleFillDefaultSections} className="w-full text-xs text-ocean-400 hover:text-ocean-300 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />一键补齐 9 个常用章节（项目概况、航次、取样、评估等）
              </button>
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
              <div className="text-[10px] text-slate-500 leading-relaxed px-1">
                文件名自动包含：报告标题_首个航次名_当前日期
                {selectedExportSections.size > 0 && <div className="mt-1 text-ocean-400">当前已选 {selectedExportSections.size} 个章节用于导出</div>}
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
                    {versions.length > 0 && (
                      <div className="flex justify-between text-xs pt-1.5 border-t border-white/5">
                        <span className="text-ocean-400 flex items-center gap-1"><HistoryIcon className="w-3 h-3" />保存次数</span>
                        <span className="text-ocean-300">{versions.length} 次</span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 预览 */}
      {showPreview && selectedReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in-up p-4">
          <div className="w-full max-w-4xl max-h-[90vh] glass-card flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-ocean-400" />
                <h2 className="section-title">报告预览</h2>
                <span className={cn('badge border', reportStatusColor[selectedReport.status])}>{reportStatusLabel[selectedReport.status]}</span>
                {selectedExportSections.size > 0 && (
                  <span className="badge border bg-ocean-500/20 text-ocean-300 border-ocean-500/30">
                    已选 {selectedExportSections.size} 章
                  </span>
                )}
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

      {/* 保存历史 */}
      {showVersions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in-up p-4">
          <div className="w-full max-w-md glass-card flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <History className="w-5 h-5 text-ocean-400" />
                <h2 className="section-title">保存历史 · 最近 {versions.length} 次</h2>
              </div>
              <button onClick={() => setShowVersions(false)} className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin max-h-[60vh]">
              {versions.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">
                  <HistoryIcon className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p>暂无保存记录</p>
                  <p className="text-xs mt-1">点击「保存草稿」按钮以创建版本</p>
                </div>
              ) : (
                <div className="p-3 space-y-2">
                  {versions.map((v, idx) => (
                    <div
                      key={v.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border transition-all group',
                        idx === 0 ? 'bg-ocean-500/10 border-ocean-500/20' : 'bg-white/[0.02] border-white/5 hover:bg-white/5'
                      )}
                    >
                      <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
                        idx === 0 ? 'bg-ocean-500/20' : 'bg-white/5'
                      )}>
                        <Save className={cn('w-4 h-4', idx === 0 ? 'text-ocean-400' : 'text-slate-500')} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-200 truncate">{v.title}</span>
                          {idx === 0 && <span className="badge bg-ocean-500/20 text-ocean-300 !px-1.5 !py-0 text-[10px]">最新</span>}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-3 flex-wrap">
                          <span>{formatDate(v.timestamp)} {formatRelativeTime(v.timestamp)}</span>
                          <span>{v.sectionCount} 章 · {v.totalChars} 字</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRestoreVersion(v.id)}
                        disabled={restoring}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-ocean-500/15 hover:border-ocean-500/30 text-xs text-slate-300 hover:text-ocean-200 transition-all disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />恢复
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
