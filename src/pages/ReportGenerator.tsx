import { useState, useRef, useEffect } from 'react';
import {
  FileText, FileSpreadsheet, File, LayoutTemplate, Database,
  Download, ChevronDown, Edit3, Save, User, Calendar, Plus,
  Trash2, CheckCircle2, AlertCircle, Eye
} from 'lucide-react';
import { useAppStore } from '@/store';
import {
  cn, formatDate, reportStatusLabel, reportStatusColor, reportTypeLabel
} from '@/lib/utils';
import type { ReportSection } from '@/types';

const templates = [
  { id: 'voyage', name: '航次报告模板', icon: FileText },
  { id: 'assessment', name: '资源评估模板', icon: FileSpreadsheet },
  { id: 'annual', name: '年度报告模板', icon: File },
  { id: 'custom', name: '自定义空白模板', icon: Plus },
];

const exportOptions = [
  { id: 'pdf', name: '导出为 PDF', icon: File, color: 'text-red-400' },
  { id: 'word', name: '导出为 Word', icon: FileText, color: 'text-blue-400' },
  { id: 'excel', name: '导出为 Excel', icon: FileSpreadsheet, color: 'text-emerald-400' },
];

const dataSources = [
  { label: '航次数据', count: 5 },
  { label: '区块信息', count: 4 },
  { label: '取样数据', count: 56 },
  { label: '分析结果', count: 35 },
];

export default function ReportGenerator() {
  const { reports, updateReport } = useAppStore();
  const [selectedReportId, setSelectedReportId] = useState(reports[0]?.id || '');
  const [activeSectionId, setActiveSectionId] = useState(reports[0]?.sections[0]?.id || '');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const exportRef = useRef<HTMLDivElement>(null);
  const templateRef = useRef<HTMLDivElement>(null);

  const selectedReport = reports.find(r => r.id === selectedReportId);
  const activeSection = selectedReport?.sections.find(s => s.id === activeSectionId);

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
  };

  const handleDeleteSection = (id: string) => {
    if (!selectedReport || selectedReport.sections.length <= 1) return;
    const remaining = selectedReport.sections.filter(s => s.id !== id);
    updateReport(selectedReportId, { sections: remaining });
    if (activeSectionId === id) setActiveSectionId(remaining[0]?.id || '');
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

  const StatusBadgeIcon = ({ status }: { status: string }) => {
    if (status === 'approved') return <CheckCircle2 className="w-3 h-3" />;
    if (status === 'reviewing') return <AlertCircle className="w-3 h-3" />;
    return null;
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gradient-ocean tracking-wider">报告生成器</h1>
          <p className="text-sm text-slate-400 mt-1">创建、编辑和导出深海勘查专业报告</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary flex items-center gap-2"><Save className="w-4 h-4" /><span>保存草稿</span></button>
          <button className="btn-secondary flex items-center gap-2"><Eye className="w-4 h-4" /><span>预览</span></button>
          <div ref={exportRef} className="relative">
            <button onClick={() => setShowExportMenu(!showExportMenu)} className="btn-primary flex items-center gap-2">
              <Download className="w-4 h-4" /><span>导出报告</span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', showExportMenu && 'rotate-180')} />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 glass-card p-1.5 z-50 animate-fade-in-up">
                {exportOptions.map(opt => {
                  const Icon = opt.icon;
                  return (
                    <button key={opt.id} onClick={() => setShowExportMenu(false)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-left">
                      <Icon className={cn('w-4 h-4', opt.color)} /><span className="text-sm text-slate-200">{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        <div className="col-span-3 glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <h2 className="section-title flex items-center gap-2"><FileText className="w-4 h-4 text-ocean-400" />报告列表</h2>
            <p className="text-xs text-slate-500 mt-1">共 {reports.length} 份报告</p>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
            {reports.slice(0, 3).map(report => {
              const isSelected = report.id === selectedReportId;
              return (
                <button key={report.id} onClick={() => setSelectedReportId(report.id)} className={cn(
                  'w-full text-left p-3.5 rounded-xl border transition-all duration-300',
                  isSelected
                    ? 'bg-gradient-to-br from-ocean-500/20 to-deep-500/15 border-ocean-500/40 shadow-[0_0_20px_rgba(14,124,134,0.15)]'
                    : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/15'
                )}>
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

        <div className="col-span-6 glass-card flex flex-col overflow-hidden">
          {selectedReport ? (
            <>
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {editingTitle ? (
                    <input
                      type="text" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)}
                      onBlur={handleSaveTitle} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTitle(); if (e.key === 'Escape') setEditingTitle(false); }}
                      autoFocus className="input-field text-lg font-display font-bold max-w-xl"
                    />
                  ) : (
                    <h2 onClick={handleStartEditTitle} className="font-display text-lg font-bold text-white tracking-wide cursor-pointer hover:text-ocean-300 transition-colors">
                      {selectedReport.title}<Edit3 className="w-3.5 h-3.5 ml-2 text-slate-500 inline" />
                    </h2>
                  )}
                  <span className={cn('badge border', reportStatusColor[selectedReport.status])}>
                    <StatusBadgeIcon status={selectedReport.status} />{reportStatusLabel[selectedReport.status]}
                  </span>
                </div>
                <button onClick={handleAddSection} className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />添加章节
                </button>
              </div>

              <div className="flex-1 flex min-h-0">
                <div className="w-56 border-r border-white/10 flex flex-col">
                  <div className="p-3 border-b border-white/10"><span className="data-label">章节导航</span></div>
                  <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
                    {selectedReport.sections.map(section => {
                      const isActive = section.id === activeSectionId;
                      return (
                        <div key={section.id} className="group">
                          <button onClick={() => setActiveSectionId(section.id)} className={cn(
                            'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-sm transition-all duration-200',
                            isActive
                              ? 'bg-ocean-500/15 text-ocean-200 border border-ocean-500/20'
                              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                          )}>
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

                <div className="flex-1 flex flex-col overflow-hidden">
                  {activeSection ? (
                    <>
                      <div className="p-4 border-b border-white/10">
                        <h3 className="font-medium text-white">{activeSection.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {activeSection.content ? `${activeSection.content.length} 字符` : '空白章节，开始编辑...'}
                        </p>
                      </div>
                      <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
                        <textarea
                          value={activeSection.content} onChange={(e) => handleSectionContentChange(e.target.value)}
                          placeholder="在此输入章节内容..."
                          className="w-full h-full min-h-[400px] bg-transparent border-0 outline-none resize-none text-sm text-slate-300 leading-relaxed placeholder:text-slate-600"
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

        <div className="col-span-3 glass-card flex flex-col overflow-hidden">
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
                        <button key={tpl.id} onClick={() => setShowTemplateMenu(false)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-left">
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
                {dataSources.map(item => (
                  <button key={item.label} className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-ocean-500/20 transition-all text-left group">
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{item.label}</span>
                    <span className="text-xs font-display text-ocean-400">{item.count} 条</span>
                  </button>
                ))}
              </div>
              <button className="w-full btn-secondary flex items-center justify-center gap-2 mt-1">
                <Database className="w-4 h-4" /><span>一键填充全部数据</span>
              </button>
            </div>

            <div className="divider" />

            <div className="space-y-2.5">
              <div className="flex items-center gap-2"><Download className="w-4 h-4 text-ocean-400" /><span className="data-label">导出选项</span></div>
              <div className="space-y-2">
                {exportOptions.map(opt => {
                  const Icon = opt.icon;
                  return (
                    <button key={opt.id} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-ocean-500/20 transition-all group">
                      <Icon className={cn('w-4 h-4', opt.color)} />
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
    </div>
  );
}
