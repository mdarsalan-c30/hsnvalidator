"use client";

import { useState } from "react";
import { UploadCloud, FileText, CheckCircle2, XCircle, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [results, setResults] = useState<any[]>([]);

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsUploading(true);
      setProgress(20);
      
      const files = Array.from(e.target.files);
      const newResults = [];

      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append("file", files[i]);

        try {
          const response = await fetch("http://127.0.0.1:8000/api/v1/upload-invoice", {
            method: "POST",
            body: formData,
          });
          
          if (response.ok) {
            const data = await response.json();
            newResults.push(data);
          }
        } catch (error) {
          console.error("Upload failed for file:", files[i].name, error);
        }

        setProgress(20 + Math.floor(((i + 1) / files.length) * 80));
      }

      setResults((prev) => [...newResults, ...prev]);
      setIsUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFCFD] text-[#1F2937] p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Invoice Intelligence (IIHVS)</h1>
            <p className="text-[#6B7280] mt-1">Automated HSN validation & bulk processing system.</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" className="text-[#4C9EAF] border-[#4C9EAF] hover:bg-[#DFF4F7]">
              Configure Master Sheet
            </Button>
            <Button className="bg-[#4C9EAF] hover:bg-[#3F8998] text-white">
              Generate Report
            </Button>
          </div>
        </header>

        {/* Upload Zone */}
        <Card className="border-dashed border-2 border-[#E6EEF0] shadow-sm bg-white hover:bg-slate-50 transition-colors">
          <CardContent className="flex flex-col items-center justify-center p-12">
            {!isUploading ? (
              <>
                <div className="p-4 bg-[#DFF4F7] rounded-full mb-4">
                  <UploadCloud className="w-8 h-8 text-[#4C9EAF]" />
                </div>
                <h3 className="text-xl font-medium mb-2">Upload Invoices (Bulk Supported)</h3>
                <p className="text-sm text-[#6B7280] mb-6">Drag and drop your PDFs, PNGs, or ZIP files here, or click to browse.</p>
                <label htmlFor="file-upload">
                  <Button asChild className="bg-[#4C9EAF] hover:bg-[#3F8998] text-white cursor-pointer rounded-xl px-6">
                    <span>Browse Files</span>
                  </Button>
                  <input id="file-upload" type="file" multiple className="hidden" onChange={handleBulkUpload} />
                </label>
              </>
            ) : (
              <div className="w-full max-w-md text-center space-y-4">
                <RefreshCw className="w-8 h-8 text-[#4C9EAF] animate-spin mx-auto" />
                <h3 className="text-lg font-medium">Processing Bulk Invoices...</h3>
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-[#6B7280]">Extracting data & validating HSN codes using AI.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="shadow-sm border-[#E6EEF0]"><CardContent className="p-6">
            <p className="text-sm font-medium text-[#6B7280]">Total Processed</p>
            <h4 className="text-3xl font-bold mt-2">1,284</h4>
          </CardContent></Card>
          <Card className="shadow-sm border-[#E6EEF0]"><CardContent className="p-6">
            <p className="text-sm font-medium text-[#6B7280]">Matches Found</p>
            <h4 className="text-3xl font-bold mt-2 text-[#22C55E]">1,201</h4>
          </CardContent></Card>
          <Card className="shadow-sm border-[#E6EEF0]"><CardContent className="p-6">
            <p className="text-sm font-medium text-[#6B7280]">Pending Manual Review</p>
            <h4 className="text-3xl font-bold mt-2 text-[#F59E0B]">83</h4>
          </CardContent></Card>
          <Card className="shadow-sm border-[#E6EEF0]"><CardContent className="p-6">
            <p className="text-sm font-medium text-[#6B7280]">AI Accuracy</p>
            <h4 className="text-3xl font-bold mt-2 text-[#4C9EAF]">98.4%</h4>
          </CardContent></Card>
        </div>

        {/* Recent Results Table */}
        <Card className="shadow-sm border-[#E6EEF0]">
          <CardHeader>
            <CardTitle>Recent Validation Results</CardTitle>
            <CardDescription>Line item breakdown matched against the Master Data Sheet.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Invoice No</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Extracted Product</TableHead>
                  <TableHead>Matched HSN</TableHead>
                  <TableHead>AI Match Confidence</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-[#6B7280] py-8">
                      No invoices processed yet. Upload files to see results.
                    </TableCell>
                  </TableRow>
                ) : (
                  results.map((result, idx) => {
                    const item = result.line_items?.[0]; // Taking the first item for dashboard preview
                    if (!item) return null;
                    
                    const validation = item.ai_validation;
                    const isSuccess = validation.status.includes("Valid");
                    
                    return (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{result.extracted_header?.invoice_number || "Unknown"}</TableCell>
                        <TableCell>{result.extracted_header?.supplier_gstin || "Unknown GSTIN"}</TableCell>
                        <TableCell>{item.extracted_name}</TableCell>
                        <TableCell>{validation.matched_product || "None"}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span>{validation.confidence}%</span>
                            <span className="text-xs text-[#6B7280]">{validation.method}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {isSuccess ? (
                            <Badge className="bg-[#22C55E] hover:bg-[#22C55E]/90 text-white"><CheckCircle2 className="w-3 h-3 mr-1"/> Valid</Badge>
                          ) : (
                            <Badge variant="destructive" className="bg-[#F59E0B] hover:bg-[#F59E0B]/90"><AlertCircle className="w-3 h-3 mr-1"/> {validation.status}</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
