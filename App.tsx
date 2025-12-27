
import React, { useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  Download, 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  Printer, 
  Layout, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// --- Types ---
interface TableSectionProps {
  title: React.ReactNode;
  color: string;
  children: React.ReactNode;
}

// --- Helper Components ---

/**
 * A component that renders text as editable. 
 * Using dangerouslySetInnerHTML ensures React doesn't reset the user's edits 
 * when the parent component re-renders (e.g. during export).
 */
const Editable = ({ initialValue, className = "" }: { initialValue: string | number, className?: string }) => {
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      className={`focus:bg-yellow-100 focus:text-black focus:outline-none min-w-[1ch] inline-block cursor-text rounded px-1 hover:bg-black/5 transition-colors empty:before:content-['...'] ${className}`}
      dangerouslySetInnerHTML={{ __html: String(initialValue) }}
    />
  );
};

const TableSection: React.FC<TableSectionProps> = ({ title, color, children }) => (
  <div className={`mb-8 border-2 rounded-xl overflow-hidden shadow-sm bg-white border-${color}-200`}>
    <div className={`bg-${color}-500 text-white p-3 font-bold text-center text-lg border-b border-${color}-600`}>
      {title}
    </div>
    <div className="p-4 overflow-x-auto">
      {children}
    </div>
  </div>
);

const App: React.FC = () => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const exportAsImage = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const link = document.createElement('a');
      link.download = 'جدول-الدرجات.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Image export failed', error);
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('جدول-الدرجات.pdf');
    } catch (error) {
      console.error('PDF export failed', error);
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsWord = () => {
    // Basic Word export by generating a standalone HTML document which Word can open
    if (!reportRef.current) return;
    
    // We clone the node to remove the contentEditable attributes for the export if desired,
    // but Word handles them fine (just ignores them or makes them editable).
    // However, the cleanest way is to just take the innerHTML as is.
    
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40' dir='rtl'>
    <head><meta charset='utf-8'><title>Export</title><style>
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid black; padding: 5px; text-align: center; }
    .header { background-color: #f0f0f0; font-weight: bold; }
    </style></head><body>`;
    const footer = "</body></html>";
    const sourceHTML = header + reportRef.current.innerHTML + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = 'جدول-الدرجات.doc';
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 font-['Cairo']">
      {/* Control Panel */}
      <div className="max-w-5xl mx-auto mb-8 no-print">
        <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-wrap items-center justify-between gap-4 border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Layout className="text-blue-600" />
              نظام تحويل الجداول الرقمي
            </h1>
            <p className="text-slate-500 text-sm mt-1">قم بمعاينة وتعديل البيانات ثم تصديرها</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={exportAsImage}
              disabled={isExporting}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <ImageIcon size={18} />
              تحميل صورة
            </button>
            <button 
              onClick={exportAsPDF}
              disabled={isExporting}
              className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <FileText size={18} />
              تحميل PDF
            </button>
            <button 
              onClick={exportAsWord}
              disabled={isExporting}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <FileCode size={18} />
              تحميل Word
            </button>
            <button 
              onClick={handlePrint}
              disabled={isExporting}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <Printer size={18} />
              طباعة
            </button>
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2 rounded-lg mt-4 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            يمكنك الضغط على أي نص أو رقم في الجدول أدناه لتعديله قبل الطباعة.
        </div>
      </div>

      {/* Main Report Document */}
      <div 
        ref={reportRef} 
        className="max-w-5xl mx-auto bg-white shadow-2xl p-4 md:p-10 rounded-sm overflow-hidden"
        style={{ direction: 'rtl' }}
      >
        <div className="text-center mb-10 border-b-4 border-double border-slate-200 pb-6">
          <h2 className="text-3xl font-black text-slate-800 mb-2">
            <Editable initialValue="استمارة درجات المواد الدراسية" />
          </h2>
          <div className="text-slate-500 font-semibold tracking-wide flex justify-center gap-1">
             <span>للعام الدراسي:</span>
             <Editable initialValue="2024 / 2025" />
          </div>
        </div>

        {/* التربية الإسلامية */}
        <TableSection title={<Editable initialValue="درجات التربية الإسلامية" />} color="emerald">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Grades 1-4 */}
            <div className="border border-emerald-100 rounded-lg overflow-hidden">
              <div className="bg-emerald-100 p-2 text-center font-bold text-emerald-800">
                <Editable initialValue="من الصف الأول إلى الرابع" />
              </div>
              <table className="w-full text-sm text-center">
                <thead className="bg-emerald-50 text-emerald-900 border-b">
                  <tr>
                    <th className="p-2 border"><Editable initialValue="القرآن الكريم (50)" /></th>
                    <th className="p-2 border"><Editable initialValue="التربية الإسلامية (50)" /></th>
                    <th className="p-2 border"><Editable initialValue="المجموع" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-0">
                      <table className="w-full text-[10px]">
                        <tr><td className="border p-1"><Editable initialValue="حفظ" /></td><td className="border p-1"><Editable initialValue="20" /></td></tr>
                        <tr><td className="border p-1"><Editable initialValue="تلاوة" /></td><td className="border p-1"><Editable initialValue="20" /></td></tr>
                        <tr><td className="border p-1"><Editable initialValue="معاني" /></td><td className="border p-1"><Editable initialValue="10" /></td></tr>
                      </table>
                    </td>
                    <td className="p-0">
                      <table className="w-full text-[10px]">
                        <tr><td className="border p-1"><Editable initialValue="حديث" /></td><td className="border p-1"><Editable initialValue="20" /></td></tr>
                        <tr><td className="border p-1"><Editable initialValue="عقائد" /></td><td className="border p-1"><Editable initialValue="15" /></td></tr>
                        <tr><td className="border p-1"><Editable initialValue="أدب إسلامي" /></td><td className="border p-1"><Editable initialValue="15" /></td></tr>
                      </table>
                    </td>
                    <td className="border font-bold text-lg bg-emerald-50 text-emerald-800"><Editable initialValue="100" /></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Grades 5-6 */}
            <div className="border border-emerald-100 rounded-lg overflow-hidden">
              <div className="bg-emerald-100 p-2 text-center font-bold text-emerald-800">
                <Editable initialValue="للصفين الخامس والسادس" />
              </div>
              <table className="w-full text-sm text-center">
                <thead className="bg-emerald-50 text-emerald-900 border-b">
                  <tr>
                    <th className="p-2 border" colSpan={3}><Editable initialValue="الشفوي (20)" /></th>
                    <th className="p-2 border" colSpan={4}><Editable initialValue="التحريري (80)" /></th>
                  </tr>
                  <tr className="bg-emerald-50/50 text-[10px]">
                    <th className="border"><Editable initialValue="حفظ" /></th>
                    <th className="border"><Editable initialValue="معاني" /></th>
                    <th className="border"><Editable initialValue="تفسير" /></th>
                    <th className="border"><Editable initialValue="تفسير" /></th>
                    <th className="border"><Editable initialValue="معاني" /></th>
                    <th className="border"><Editable initialValue="حفظ" /></th>
                    <th className="border"><Editable initialValue="تلاوة" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border"><Editable initialValue="8" /></td>
                    <td className="border"><Editable initialValue="6" /></td>
                    <td className="border"><Editable initialValue="6" /></td>
                    <td className="border"><Editable initialValue="20" /></td>
                    <td className="border"><Editable initialValue="20" /></td>
                    <td className="border"><Editable initialValue="20" /></td>
                    <td className="border"><Editable initialValue="20" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </TableSection>

        {/* اللغة العربية */}
        <TableSection title={<Editable initialValue="درجات اللغة العربية" />} color="blue">
          <div className="space-y-6">
            {/* Arabic 1-3 */}
            <div className="border border-blue-100 rounded-lg overflow-hidden">
               <div className="bg-blue-100 p-2 text-center font-bold text-blue-800">
                 <Editable initialValue="درجة اللغة العربية من الصف الأول إلى الثالث" />
               </div>
               <table className="w-full text-[10px] text-center">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="border p-1"><Editable initialValue="قراءة" /></th>
                      <th className="border p-1"><Editable initialValue="محفوظات" /></th>
                      <th className="border p-1"><Editable initialValue="إملاء" /></th>
                      <th className="border p-1"><Editable initialValue="خط" /></th>
                      <th className="border p-1"><Editable initialValue="تعبير" /></th>
                      <th className="border p-1"><Editable initialValue="قواعد" /></th>
                      <th className="border p-1"><Editable initialValue="المجموع" /></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border p-1"><Editable initialValue="20" /></td>
                      <td className="border p-1"><Editable initialValue="15" /></td>
                      <td className="border p-1"><Editable initialValue="15" /></td>
                      <td className="border p-1"><Editable initialValue="10" /></td>
                      <td className="border p-1"><Editable initialValue="20" /></td>
                      <td className="border p-1"><Editable initialValue="20" /></td>
                      <td className="border p-1 font-bold"><Editable initialValue="100" /></td>
                    </tr>
                  </tbody>
               </table>
            </div>

            {/* Arabic 5-6 */}
            <div className="border border-blue-100 rounded-lg overflow-hidden">
               <div className="bg-blue-100 p-2 text-center font-bold text-blue-800">
                 <Editable initialValue="درجات اللغة العربية للصفين الخامس والسادس" />
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <table className="w-full text-[10px] text-center h-full">
                       <thead className="bg-blue-50">
                         <tr className="bg-blue-200"><th colSpan={4} className="p-1 border"><Editable initialValue="الشفوي (30)" /></th></tr>
                         <tr>
                           <th className="border p-1"><Editable initialValue="قراءة" /></th>
                           <th className="border p-1"><Editable initialValue="محفوظات" /></th>
                           <th className="border p-1"><Editable initialValue="محادثة" /></th>
                           <th className="border p-1"><Editable initialValue="أسئلة عامة" /></th>
                         </tr>
                       </thead>
                       <tbody>
                         <tr>
                            <td className="border p-2"><Editable initialValue="10" /></td>
                            <td className="border p-2"><Editable initialValue="10" /></td>
                            <td className="border p-2"><Editable initialValue="5" /></td>
                            <td className="border p-2"><Editable initialValue="5" /></td>
                         </tr>
                       </tbody>
                    </table>
                  </div>
                  <div>
                    <table className="w-full text-[10px] text-center h-full">
                       <thead className="bg-blue-50">
                          <tr className="bg-blue-300 text-white">
                              <th className="p-1 border"><Editable initialValue="التحريري (70)" /></th>
                              <th className="p-1 border"><Editable initialValue="الدرجة النهائية (100)" /></th>
                          </tr>
                       </thead>
                       <tbody>
                          <tr>
                              <td className="border p-2 font-bold"><Editable initialValue="70" /></td>
                              <td className="border p-2 bg-blue-50 text-xl font-black"><Editable initialValue="100" /></td>
                          </tr>
                       </tbody>
                    </table>
                  </div>
               </div>
            </div>
          </div>
        </TableSection>

        {/* اللغة الإنجليزية */}
        <TableSection title={<Editable initialValue="درجات اللغة الإنجليزية" />} color="amber">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-amber-100 rounded-lg overflow-hidden">
              <div className="bg-amber-100 p-2 text-center font-bold text-amber-800">
                <Editable initialValue="درجات اللغة الإنجليزية للصف الرابع" />
              </div>
              <table className="w-full text-[10px] text-center">
                <thead className="bg-amber-50">
                  <tr>
                      <th colSpan={2} className="border p-1"><Editable initialValue="الشفوي" /></th>
                      <th colSpan={4} className="border p-1"><Editable initialValue="التحريري (60)" /></th>
                  </tr>
                  <tr>
                      <th className="border"><Editable initialValue="قراءة" /></th>
                      <th className="border"><Editable initialValue="تحدث" /></th>
                      <th className="border"><Editable initialValue="قطعة مرئية" /></th>
                      <th className="border"><Editable initialValue="قواعد" /></th>
                      <th className="border"><Editable initialValue="مفردات" /></th>
                      <th className="border"><Editable initialValue="كتابة وتنقيط" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                      <td className="border"><Editable initialValue="20" /></td>
                      <td className="border"><Editable initialValue="20" /></td>
                      <td className="border"><Editable initialValue="15" /></td>
                      <td className="border"><Editable initialValue="15" /></td>
                      <td className="border"><Editable initialValue="15" /></td>
                      <td className="border"><Editable initialValue="15" /></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border border-amber-100 rounded-lg overflow-hidden">
              <div className="bg-amber-100 p-2 text-center font-bold text-amber-800">
                <Editable initialValue="للصفين الخامس والسادس" />
              </div>
              <table className="w-full text-[10px] text-center">
                <thead className="bg-amber-50">
                  <tr>
                      <th colSpan={3} className="border p-1"><Editable initialValue="الشفوي (40)" /></th>
                      <th className="border p-1"><Editable initialValue="التحريري (60)" /></th>
                      <th className="border p-1"><Editable initialValue="النهائية" /></th>
                  </tr>
                  <tr>
                      <th className="border"><Editable initialValue="اصغاء" /></th>
                      <th className="border"><Editable initialValue="تحدث" /></th>
                      <th className="border"><Editable initialValue="قراءة جهرية" /></th>
                      <th className="border font-bold"><Editable initialValue="60" /></th>
                      <th className="border font-bold text-lg"><Editable initialValue="100" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                      <td className="border"><Editable initialValue="10" /></td>
                      <td className="border"><Editable initialValue="20" /></td>
                      <td className="border"><Editable initialValue="10" /></td>
                      <td className="border"><Editable initialValue="---" /></td>
                      <td className="border"><Editable initialValue="---" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </TableSection>

        {/* الرياضة والفنية */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <TableSection title={<Editable initialValue="درجات التربية الرياضية" />} color="orange">
             <table className="w-full text-[10px] text-center">
                <thead className="bg-orange-50">
                  <tr>
                      <th className="border p-1"><Editable initialValue="الحضور" /></th>
                      <th className="border p-1"><Editable initialValue="اللياقة" /></th>
                      <th className="border p-1"><Editable initialValue="القيادة" /></th>
                      <th className="border p-1"><Editable initialValue="النشاط" /></th>
                      <th className="border p-1"><Editable initialValue="الدرجة" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3 font-bold text-lg"><Editable initialValue="100" /></td>
                  </tr>
                </tbody>
             </table>
          </TableSection>

          <TableSection title={<Editable initialValue="درجات التربية الفنية" />} color="purple">
             <table className="w-full text-[10px] text-center">
                <thead className="bg-purple-50">
                  <tr>
                      <th className="border p-1"><Editable initialValue="المهارة" /></th>
                      <th className="border p-1"><Editable initialValue="النظافة" /></th>
                      <th className="border p-1"><Editable initialValue="الإبداع" /></th>
                      <th className="border p-1"><Editable initialValue="المشاركة" /></th>
                      <th className="border p-1"><Editable initialValue="الدرجة" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3"><Editable initialValue="25" /></td>
                      <td className="border p-3 font-bold text-lg"><Editable initialValue="100" /></td>
                  </tr>
                </tbody>
             </table>
          </TableSection>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-end mt-12 border-t pt-8 px-4 text-slate-600 font-bold">
           <div className="text-center">
              <p className="mb-8"><Editable initialValue="ختم المدرسة" /></p>
              <div className="w-24 h-24 border-2 border-slate-300 rounded-full mx-auto flex items-center justify-center text-[10px] text-slate-400 italic">
                 <Editable initialValue="PLACE SEAL HERE" />
              </div>
           </div>
           <div className="text-center">
              <p className="mb-4"><Editable initialValue="توقيع المعلم" /></p>
              <div className="w-40 border-b-2 border-slate-400 mt-10"></div>
           </div>
           <div className="text-center">
              <p className="mb-4"><Editable initialValue="توقيع المدير" /></p>
              <div className="w-40 border-b-2 border-slate-400 mt-10"></div>
           </div>
        </div>
      </div>
      
      {/* Success Indicator during export */}
      {isExporting && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 no-print">
          <div className="bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 animate-bounce">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-bold text-slate-700">جاري معالجة الملف وتصديره...</p>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="max-w-5xl mx-auto mt-8 text-center text-slate-400 text-xs no-print">
        <p>© 2025 نظام الإدارة المدرسية الرقمي - جميع الحقوق محفوظة</p>
      </div>
    </div>
  );
};

export default App;
