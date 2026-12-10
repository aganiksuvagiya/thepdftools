import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import SeoReferences from "@/components/SeoReferences";
import ToolSeoGrowth from "@/components/ToolSeoGrowth";
import Breadcrumb from "@/components/Breadcrumb";
import { buildOrganizationSchema, buildPageMetadata, buildWebsiteSchema } from "@/lib/seo-page";

const PdfToWordClient = dynamic(() => import("./PdfToWordClient"), {
  loading: () => <div className="card animate-pulse h-64 bg-gray-50" />,
  ssr: false,
});

export const metadata: Metadata = buildPageMetadata({
  title: "PDF to Word Converter Online Free - No Sign Up",
  description:
    "Convert PDF to Word online free. Get an editable DOCX that keeps headings, lists and tables. No sign up, no watermark, and your file never leaves your device.",
  url: "https://www.thepdftools.site/pdf-to-word",
  keywords: [
    "pdf to word",
    "pdf to docx",
    "convert pdf to word online",
    "free pdf converter",
    "pdf to word online free no upload",
    "pdf to docx converter no signup",
    "convert pdf to editable word",
    "pdf to word no watermark",
    "pdf to doc",
    "extract text from pdf",
  ],
  imageAlt: "Convert PDF to editable Word online free",
});

export default function PdfToWordPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Free PDF to Word Converter",
        url: "https://www.thepdftools.site/pdf-to-word",
        applicationCategory: "UtilityApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description:
          "Convert PDF files to editable Word documents for free online. Keeps headings, lists and tables and downloads as a .docx file — runs entirely in your browser.",
      },
      buildOrganizationSchema(),
      buildWebsiteSchema(),
            {
        "@type": "HowTo",
        name: "How to Convert PDF to Word Online",
        description: "Convert a PDF file to an editable Word document for free.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Open the PDF to Word converter",
            text: "Go to https://www.thepdftools.site/pdf-to-word and open the free converter.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Upload your PDF",
            text: "Click the upload area or drag and drop your PDF file.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Convert the PDF",
            text: "Click Convert to Word to start extracting the text content from the PDF.",
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Download the Word file",
            text: "Click Download to save the converted DOCX file to your device.",
          }
        ],
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.thepdftools.site" },
          { "@type": "ListItem", "position": 2, "name": "PDF Tools", "item": "https://www.thepdftools.site/pdf-tools" },
        { "@type": "ListItem", "position": 3, "name": "PDF to Word", "item": "https://www.thepdftools.site/pdf-to-word" },
        ],
      },
    ],
  };

  return (
    <div className="bg-[#f8fafc] py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[
          { label: "Home", href: "/" },
          { label: "PDF Tools", href: "/pdf-tools" },
          { label: "PDF to Word" },
        ]} />
        {/* HERO CARD */}
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] shadow-[0_24px_90px_-44px_rgba(79,70,229,0.18)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.1),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.08),transparent_24%)]" />
          <div className="relative px-6 py-10 sm:px-10 sm:py-12">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                PDF to Word
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.6rem] lg:leading-[1.02]">
                PDF to Word converter
                <span className="block bg-gradient-to-r from-brand-600 via-secondary-600 to-tertiary-500 bg-clip-text text-transparent">
                  online free with no upload
                </span>
              </h1>

              <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
                Convert PDF files to editable Word documents instantly in your
                browser. Extract text with page breaks preserved with no upload,
                no signup, and fully private processing.
              </p>
            </div>

            <div className="mt-8">
              <PdfToWordClient />
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { title: "Best for editing", text: "Convert static PDFs into editable Word documents you can modify freely." },
                { title: "Best for collaboration", text: "Share editable documents with teammates who prefer Word format." },
                { title: "Best for privacy", text: "All conversion happens in your browser — no files uploaded to servers." },
              ].map((item) => (
                <div key={item.title} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">{item.title}</div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Quick Tips</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>Works best with text-based PDFs rather than scanned documents.</li>
              <li>Review formatting after conversion and adjust as needed.</li>
              <li>Download as .docx compatible with Microsoft Word and Google Docs.</li>
            </ul>
          </div>
          <aside className="rounded-[1.75rem] border border-brand-100 bg-brand-50 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Best For</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Document editing", "Report updates", "Contract modifications", "Content repurposing"].map((item) => (
                <span key={item} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm">{item}</span>
              ))}
            </div>
          </aside>
        </div>

        <div className="mt-14 space-y-8">
          {/* How-to */}
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">How to Convert PDF to Word Online</h2>
            <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-slate-600">
              <li>Upload your PDF file by clicking the upload area or dragging it in.</li>
              <li>The tool reads the text and layout of every page and rebuilds paragraphs, headings, bullet lists and tables.</li>
              <li>Preview the extracted text to verify the conversion looks correct.</li>
              <li>Click the download button to save your editable Word (.docx) file.</li>
              <li>Open the file in Microsoft Word, Google Docs, or LibreOffice to edit.</li>
            </ol>
          </div>

          {/* Why section */}
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Why Use Our PDF to Word Converter?</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5">
                <h3 className="text-sm font-medium text-slate-900">Preserves Formatting</h3>
                <p className="mt-1 text-sm text-slate-500">Lines are joined into real paragraphs, headings keep their size, bold and italic are kept, bullet lists and tables become editable Word lists and tables, and page breaks are preserved.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <h3 className="text-sm font-medium text-slate-900">Editable Output</h3>
                <p className="mt-1 text-sm text-slate-500">The output .docx file is a real Word document, fully editable in Microsoft Word, Google Docs, LibreOffice, and other popular word processors.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <h3 className="text-sm font-medium text-slate-900">No Signup Required</h3>
                <p className="mt-1 text-sm text-slate-500">Start converting immediately without creating an account, providing an email address, or installing any software.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <h3 className="text-sm font-medium text-slate-900">Fast Conversion</h3>
                <p className="mt-1 text-sm text-slate-500">Processing runs locally in your browser using JavaScript, delivering results in seconds without waiting for server-side processing.</p>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-[2rem] font-bold tracking-tight text-slate-900">Frequently Asked Questions</h2>
            <div className="mt-5 divide-y divide-slate-100">
              {[
                { q: "Will the formatting be preserved?", a: "Mostly, for text-based PDFs. Paragraphs, headings, bold and italic, bullet lists, tables with aligned columns and page breaks are rebuilt as editable Word content. Images, multi-column page layouts, colours and exact fonts are not reproduced, so check complex documents after converting. Scanned PDFs go through OCR and come out as plain text paragraphs." },
                { q: "Can I convert scanned PDFs?", a: "This tool works best with text-based PDFs. Scanned PDFs that contain only images will not produce extractable text. You would need an OCR tool for scanned documents." },
                { q: "Is this tool completely free?", a: "Yes, 100% free with no hidden costs, no trial period, and no premium tier. Convert as many PDFs as you like without any restrictions." },
                { q: "Can I convert large PDF files?", a: "Yes. There is no server-imposed size limit. Since conversion runs in your browser, very large files may take longer depending on your device's processing power and available memory." },
              ].map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[15px] font-medium text-slate-900 transition-colors hover:text-brand-700 [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <svg className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-500">{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          {/* SEO paragraph */}
          <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white p-8">
            <p className="text-[15px] leading-8 text-slate-500">Convert PDF to Word online for free with our browser-based PDF to DOCX converter. Extract text from PDF documents and download editable Word files instantly. This free PDF to Word converter is perfect for editing contracts, reports, academic papers, and business documents. No server upload, no signup, no watermark — your files stay private on your device.</p>
          </div>

          {/* Related tools */}
          <div>
            <h2 className="text-[2rem] font-bold tracking-tight text-slate-900">Related PDF Tools</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/pdf-merge" className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700">PDF Merge</Link>
              <Link href="/pdf-split" className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700">PDF Split</Link>
              <Link href="/pdf-to-image" className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700">PDF to Image</Link>
              <Link href="/ppt-to-pdf" className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700">PPT to PDF</Link>
            </div>
          </div>
          <SeoReferences
            links={[
              { href: "https://developer.mozilla.org/en-US/docs/Web/HTML", label: "MDN: Working with text content on the web" },
              { href: "https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/", label: "Adobe PDF standards overview" },
              { href: "https://developers.google.com/search/docs/appearance/google-images", label: "Google Search Central: Document and media guidance" },
            ]}
          />
          <ToolSeoGrowth slug="pdf-to-word" />
        </div>
      </div>
    </div>
  );
}
