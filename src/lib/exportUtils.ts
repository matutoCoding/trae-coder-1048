import type { Report, SurveyBlock, Voyage, SamplingRecord, SampleAnalysis } from '@/types';
import { formatDate, formatTonnage, sampleTypeLabel, reportTypeLabel } from './utils';

interface ExportData {
  report: Report;
  blocks: SurveyBlock[];
  voyages: Voyage[];
  samplings: SamplingRecord[];
  analyses: SampleAnalysis[];
}

function buildReportHtml(data: ExportData): string {
  const { report, blocks, voyages, samplings, analyses } = data;
  const reportBlocks = blocks.filter(b => report.block_ids.includes(b.id));
  const reportVoyages = voyages.filter(v => report.voyage_ids.includes(v.id));
  const reportSamplings = samplings.filter(s => report.block_ids.includes(s.block_id));
  const reportAnalyses = analyses.filter(a =>
    reportSamplings.some(s => s.id === a.sampling_id)
  );
  const totalTonnage = reportBlocks.reduce((s, b) => {
    return s + (b.area_km2 * 12.8 * 0.286);
  }, 0);

  const sectionsHtml = report.sections
    .sort((a, b) => a.order - b.order)
    .map(sec => `
      <section style="margin-bottom: 32px;">
        <h2 style="font-size: 20px; font-weight: 700; color: #0A2540; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid #0E7C86;">
          ${sec.title}
        </h2>
        <div style="font-size: 14px; line-height: 1.8; color: #334155;">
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
      </table>
    </section>
  `;

  const samplingHtml = reportSamplings.length > 0 ? `
    <section style="margin-bottom: 32px;">
      <h2 style="font-size: 20px; font-weight: 700; color: #0A2540; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid #0E7C86;">
        取样记录表（前 ${Math.min(reportSamplings.length, 20)} 条）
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
          ${reportSamplings.slice(0, 20).map(s => `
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
</style>
</head>
<body>
  <div class="cover">
    <div class="dept">大洋矿产资源研究开发协会</div>
    <div class="type">${reportTypeLabel[report.type] || '勘查报告'}</div>
    <h1>${report.title}</h1>
    <div class="meta">
      <div>作者：${report.author}</div>
      <div>创建日期：${formatDate(report.created_date)}</div>
      <div>更新日期：${formatDate(report.updated_date)}</div>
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
      s.description.replace(/[\r\n,]/g, ' ')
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

export function exportReportPDF(data: ExportData) {
  const html = buildReportHtml(data);
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  }
  return true;
}

export function exportReportWord(data: ExportData) {
  const html = buildReportHtml(data);
  const blob = new Blob(
    ['\ufeff', html],
    { type: 'application/msword;charset=utf-8' }
  );
  downloadBlob(blob, `${data.report.title}.doc`);
  return true;
}

export function exportReportExcel(data: ExportData) {
  const csv = buildCsv(data.samplings, data.analyses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `${data.report.title}-取样数据.csv`);
  return true;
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
