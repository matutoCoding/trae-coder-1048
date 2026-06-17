import type { Report, SurveyBlock, Voyage, SamplingRecord, SampleAnalysis, ReportSection } from '@/types';
import { formatDate, formatTonnage, sampleTypeLabel, reportTypeLabel, formatArea } from './utils';

export interface VersionSnapshot {
  id: string;
  timestamp: string;
  title: string;
  sections: ReportSection[];
  sectionCount: number;
  totalChars: number;
}

export interface RestoredVersion {
  title: string;
  sections: ReportSection[];
}

const MAX_VERSIONS = 10;
const AUTOSAVE_KEY = 'report_autosave_';

export function getReportVersions(reportId: string): VersionSnapshot[] {
  try {
    const raw = localStorage.getItem(`report_versions_${reportId}`);
    if (!raw) return [];
    const list = JSON.parse(raw) as VersionSnapshot[];
    return Array.isArray(list) ? list.slice(0, MAX_VERSIONS) : [];
  } catch {
    return [];
  }
}

export function addReportVersion(reportId: string, report: Report): VersionSnapshot {
  const versions = getReportVersions(reportId);
  const snap: VersionSnapshot = {
    id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    title: report.title,
    sections: JSON.parse(JSON.stringify(report.sections)),
    sectionCount: report.sections.length,
    totalChars: report.sections.reduce((s, sec) => s + (sec.content?.length || 0), 0),
  };
  versions.unshift(snap);
  localStorage.setItem(
    `report_versions_${reportId}`,
    JSON.stringify(versions.slice(0, MAX_VERSIONS))
  );
  return snap;
}

export function restoreReportVersion(reportId: string, versionId: string): RestoredVersion | null {
  const versions = getReportVersions(reportId);
  const v = versions.find(x => x.id === versionId);
  if (!v) return null;
  return {
    title: v.title,
    sections: v.sections,
  };
}

export function autosaveReport(reportId: string, data: { title: string; sections: ReportSection[] }) {
  try {
    localStorage.setItem(AUTOSAVE_KEY + reportId, JSON.stringify({
      title: data.title,
      sections: data.sections,
      savedAt: new Date().toISOString()
    }));
    return true;
  } catch {
    return false;
  }
}

export function getAutosavedReport(reportId: string): { title: string; sections: ReportSection[]; savedAt: string } | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY + reportId);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAutosave(reportId: string) {
  try { localStorage.removeItem(AUTOSAVE_KEY + reportId); } catch { /* noop */ }
}

export function setLastVisitedReport(reportId: string) {
  try { localStorage.setItem('last_visited_report', reportId); } catch { /* noop */ }
}

export function getLastVisitedReport(): string | null {
  try { return localStorage.getItem('last_visited_report'); } catch { return null; }
}

export function getLastEditTime(reportId: string): string | null {
  try {
    const raw = localStorage.getItem(`report_draft_${reportId}`);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return obj?.savedAt || null;
  } catch {
    return null;
  }
}

export function saveReportToStorage(reportId: string, data: unknown) {
  try {
    localStorage.setItem(`report_draft_${reportId}`, JSON.stringify({
      data,
      savedAt: new Date().toISOString()
    }));
    return true;
  } catch {
    return false;
  }
}

export function loadReportFromStorage(reportId: string) {
  try {
    const raw = localStorage.getItem(`report_draft_${reportId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const DEFAULT_REPORT_SECTIONS: { title: string; order: number }[] = [
  { title: '一、项目概况', order: 1 },
  { title: '二、勘查区块基本信息', order: 2 },
  { title: '三、航次执行情况', order: 3 },
  { title: '四、海底取样工作', order: 4 },
  { title: '五、样品分析与测试结果', order: 5 },
  { title: '六、地球物理测量数据', order: 6 },
  { title: '七、环境基线调查', order: 7 },
  { title: '八、资源量评估与估算', order: 8 },
  { title: '九、结论与建议', order: 9 },
];

export function generateExportFilename(
  report: Report,
  type: 'pdf' | 'word' | 'excel',
  voyages: Voyage[]
): string {
  const safe = (s: string) => s.replace(/[\\/:*?"<>|]/g, '_').slice(0, 40);
  const voyagePart = voyages.length > 0 ? `_${safe(voyages[0].name)}` : '';
  const datePart = new Date().toISOString().slice(0, 10);
  const ext = type === 'pdf' ? 'pdf' : type === 'word' ? 'doc' : 'csv';
  return `${safe(report.title)}${voyagePart}_${datePart}.${ext}`;
}

interface ExportData {
  report: Report;
  blocks: SurveyBlock[];
  voyages: Voyage[];
  samplings: SamplingRecord[];
  analyses: SampleAnalysis[];
  selectedSectionIds?: string[];
}

function getFilteredSections(report: Report, selectedIds?: string[]) {
  let sections = report.sections.slice().sort((a, b) => a.order - b.order);
  if (selectedIds && selectedIds.length > 0) {
    sections = sections.filter(s => selectedIds.includes(s.id));
  }
  return sections;
}

function buildReportHtml(data: ExportData): string {
  const { report, blocks, voyages, samplings, analyses, selectedSectionIds } = data;
  const reportBlocks = blocks.filter(b => report.block_ids.includes(b.id));
  const reportVoyages = voyages.filter(v => report.voyage_ids.includes(v.id));
  const reportSamplings = samplings.filter(s => report.block_ids.includes(s.block_id));
  const reportAnalyses = analyses.filter(a =>
    reportSamplings.some(s => s.id === a.sampling_id)
  );
  const totalTonnage = reportBlocks.reduce((s, b) => {
    return s + (b.area_km2 * 12.8 * 0.286);
  }, 0);

  const filteredSections = getFilteredSections(report, selectedSectionIds);

  const sectionsHtml = filteredSections
    .map(sec => `
      <section style="margin-bottom: 32px;">
        <h2 style="font-size: 20px; font-weight: 700; color: #0A2540; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid #0E7C86;">
          ${sec.title}
        </h2>
        <div style="font-size: 14px; line-height: 1.8; color: #334155; white-space: pre-wrap;">
          ${sec.content || '<p style="color: #94A3B8; font-style: italic;">（暂无内容）</p>'}
        </div>
      </section>
    `).join('');

  const summaryHtml = `
    <section style="margin-bottom: 32px;">
      <h2 style="font-size: 20px; font-weight: 700; color: #0A2540; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid #0E7C86;">
        数据摘要
      </h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr style="background: #F0F9FA;">
          <th style="padding: 10px 14px; border: 1px solid #CBD5E1; text-align: left; color: #0A2540;">统计项</th>
          <th style="padding: 10px 14px; border: 1px solid #CBD5E1; text-align: left; color: #0A2540;">数值</th>
        </tr>
        <tr><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">关联勘查区块</td><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">${reportBlocks.map(b => b.name).join('、') || '-'}</td></tr>
        <tr><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">关联航次</td><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">${reportVoyages.length} 个</td></tr>
        <tr><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">取样记录总数</td><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">${reportSamplings.length} 件</td></tr>
        <tr><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">样品分析数</td><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">${reportAnalyses.length} 件</td></tr>
        <tr><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">估算资源量</td><td style="padding: 10px 14px; border: 1px solid #CBD5E1; font-weight: 700; color: #0E7C86;">${formatTonnage(totalTonnage * 10000)}</td></tr>
        ${selectedSectionIds && selectedSectionIds.length > 0
          ? `<tr><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">导出章节范围</td><td style="padding: 10px 14px; border: 1px solid #CBD5E1;">共 ${selectedSectionIds.length} / ${report.sections.length} 章</td></tr>`
          : ''}
      </table>
    </section>
  `;

  const samplingHtml = reportSamplings.length > 0 ? `
    <section style="margin-bottom: 32px;">
      <h2 style="font-size: 20px; font-weight: 700; color: #0A2540; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid #0E7C86;">
        取样记录表（前 ${Math.min(reportSamplings.length, 30)} 条）
      </h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <thead>
          <tr style="background: #0A2540; color: #fff;">
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">样品编号</th>
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">类型</th>
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">经度</th>
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">纬度</th>
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">水深(m)</th>
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">重量(kg)</th>
            <th style="padding: 8px 10px; border: 1px solid #0A2540; text-align: left;">取样时间</th>
          </tr>
        </thead>
        <tbody>
          ${reportSamplings.slice(0, 30).map(s => `
            <tr>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1; font-family: monospace;">${s.sample_code}</td>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1;">${sampleTypeLabel[s.sample_type] || s.sample_type}</td>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1;">${s.longitude.toFixed(3)}°</td>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1;">${s.latitude.toFixed(3)}°</td>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1;">${s.depth}</td>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1;">${s.weight_kg}</td>
              <td style="padding: 6px 10px; border: 1px solid #CBD5E1;">${formatDate(s.sample_time)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </section>
  ` : '';

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>${report.title}</title>
<style>
  body { font-family: "Microsoft YaHei", "Noto Sans SC", sans-serif; color: #1E293B; padding: 60px 72px; max-width: 900px; margin: 0 auto; }
  .cover { text-align: center; padding: 80px 0 60px; border-bottom: 3px solid #0E7C86; margin-bottom: 50px; }
  .cover .dept { color: #0E7C86; font-size: 14px; letter-spacing: 4px; margin-bottom: 40px; }
  .cover h1 { font-size: 36px; color: #0A2540; margin: 0 0 20px; }
  .cover .type { display: inline-block; padding: 6px 20px; background: #0E7C86; color: #fff; border-radius: 20px; font-size: 14px; margin-bottom: 40px; }
  .cover .meta { color: #64748B; font-size: 13px; line-height: 2; }
  .range-badge { display: inline-block; padding: 2px 10px; background: #F0F9FA; color: #0E7C86; border-radius: 12px; font-size: 12px; }
</style>
</head>
<body>
  <div class="cover">
    <div class="dept">大洋矿产资源研究开发协会</div>
    <div class="type">${reportTypeLabel[report.type] || '勘查报告'}</div>
    <h1>${report.title}</h1>
    ${selectedSectionIds && selectedSectionIds.length > 0
      ? `<div class="range-badge" style="margin-bottom: 20px;">节选导出 · 共 ${selectedSectionIds.length} 个章节</div>`
      : ''}
    <div class="meta">
      <div>作者：${report.author}</div>
      <div>创建日期：${formatDate(report.created_date)}</div>
      <div>导出日期：${formatDate(new Date().toISOString())}</div>
    </div>
  </div>
  ${summaryHtml}
  ${sectionsHtml}
  ${samplingHtml}
  <div style="margin-top: 80px; padding-top: 20px; border-top: 1px solid #CBD5E1; color: #94A3B8; font-size: 12px; text-align: center;">
    本报告由深海采矿勘查系统自动生成 · DeepSea Mining Explorer
  </div>
</body>
</html>`;
}

function buildCsv(samplings: SamplingRecord[], analyses: SampleAnalysis[]): string {
  const joined = samplings.map(s => {
    const analysis = analyses.find(a => a.sampling_id === s.id);
    return [
      s.sample_code,
      sampleTypeLabel[s.sample_type] || s.sample_type,
      s.longitude.toFixed(4),
      s.latitude.toFixed(4),
      s.depth,
      s.weight_kg,
      formatDate(s.sample_time),
      analysis?.mn_content ?? '',
      analysis?.fe_content ?? '',
      analysis?.ni_content ?? '',
      analysis?.co_content ?? '',
      analysis?.cu_content ?? '',
      (s.description || '').replace(/[\r\n,]/g, ' ')
    ].join(',');
  });
  const header = '样品编号,类型,经度,纬度,水深(m),重量(kg),取样日期,Mn(%),Fe(%),Ni(%),Co(%),Cu(%),描述';
  return '\uFEFF' + header + '\n' + joined.join('\n');
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ExportResult {
  ok: boolean;
  filename: string;
  size: string;
  type: 'pdf' | 'word' | 'excel';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function exportReportPDF(data: ExportData): ExportResult {
  const { report, voyages } = data;
  const reportVoyages = voyages.filter(v => report.voyage_ids.includes(v.id));
  const filename = generateExportFilename(report, 'pdf', reportVoyages);
  const html = buildReportHtml(data);
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 500);
  }
  return { ok: true, filename, size: '~见打印对话框', type: 'pdf' };
}

export function exportReportWord(data: ExportData): ExportResult {
  const { report, voyages } = data;
  const reportVoyages = voyages.filter(v => report.voyage_ids.includes(v.id));
  const filename = generateExportFilename(report, 'word', reportVoyages);
  const html = buildReportHtml(data);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  downloadBlob(blob, filename);
  return { ok: true, filename, size: formatSize(blob.size), type: 'word' };
}

export function exportReportExcel(data: ExportData): ExportResult {
  const { report, blocks, voyages, samplings, analyses } = data;
  const reportVoyages = voyages.filter(v => report.voyage_ids.includes(v.id));
  const reportSamplings = samplings.filter(s => report.block_ids.includes(s.block_id));
  const reportAnalyses = analyses.filter(a => reportSamplings.some(s => s.id === a.sampling_id));
  const filename = generateExportFilename(report, 'excel', reportVoyages);
  const csv = buildCsv(reportSamplings, reportAnalyses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, filename);
  return { ok: true, filename, size: formatSize(blob.size), type: 'excel' };
}
