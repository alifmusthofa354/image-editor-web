"use client";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/shadcn-io/dropzone";
import { AlertCircle, Download, Eye } from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";

// Menggabungkan komponen DropZoneMultipleFile dan Page menjadi satu
// agar lebih mudah dikelola.

interface UploadedFile {
  file: File;
  previewUrl: string | null;
}

export default function DropZoneCustom1() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  // Efek untuk membersihkan URL objek saat komponen di-unmount atau files berubah
  useEffect(() => {
    return () => {
      uploadedFiles.forEach((uploadedFile) => {
        if (uploadedFile.previewUrl) {
          URL.revokeObjectURL(uploadedFile.previewUrl);
        }
      });
    };
  }, [uploadedFiles]);

  const handleDrop = (files: File[]) => {
    const newUploadedFiles: UploadedFile[] = files.map((file) => {
      let previewUrl: string | null = null;
      if (file.type.startsWith("image/")) {
        previewUrl = URL.createObjectURL(file);
      }
      return { file, previewUrl };
    });
    setUploadedFiles(newUploadedFiles);
  };

  const handleDownloadAll = () => {
    if (uploadedFiles.length === 0) {
      console.log("Tidak ada file untuk diunduh.");
      return;
    }
    // Loop melalui semua file dan picu pengunduhan
    uploadedFiles.forEach((uploadedFile) => {
      const url = URL.createObjectURL(uploadedFile.file);
      const a = document.createElement("a");
      a.href = url;
      a.download = uploadedFile.file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };

  const handleCheckFiles = () => {
    if (uploadedFiles.length === 0) {
      console.log("Tidak ada file untuk diperiksa.");
      return;
    }
    console.log(
      "Daftar File yang di-drop:",
      uploadedFiles.map((f) => f.file)
    );
    uploadedFiles.forEach((uploadedFile, index) => {
      console.log(`File ${index + 1}:`);
      console.log(`  - Nama: ${uploadedFile.file.name}`);
      console.log(`  - Tipe: ${uploadedFile.file.type}`);
      console.log(`  - Ukuran: ${uploadedFile.file.size} bytes`);
    });
  };

  return (
    <div className="bg-slate-900 min-h-screen flex flex-col items-center p-4 sm:p-8">
      {/* Navbar Placeholder */}
      <nav className="w-full max-w-4xl p-4 bg-white dark:bg-slate-800 rounded-xl shadow-lg mb-8 flex justify-center">
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">
          File Dropzone
        </h1>
      </nav>

      <div className="w-full max-w-4xl p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-800 dark:text-white">
          Unggah File
        </h2>

        <Dropzone maxFiles={3} onDrop={handleDrop} onError={console.error}>
          <DropzoneEmptyState>
            <AlertCircle className="w-8 h-8 text-slate-400" />
            <span className="text-sm text-slate-500 mt-2">
              Seret dan letakkan file di sini atau klik untuk memilih file
            </span>
          </DropzoneEmptyState>
          <DropzoneContent />
        </Dropzone>

        {uploadedFiles.length > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleCheckFiles}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white font-medium rounded-lg shadow-md hover:bg-blue-600 transition-colors"
            >
              <Eye size={20} />
              Cek File di Konsol
            </button>
            <button
              onClick={handleDownloadAll}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white font-medium rounded-lg shadow-md hover:bg-green-600 transition-colors"
            >
              <Download size={20} />
              Unduh Semua
            </button>
          </div>
        )}

        {/* Bagian untuk Menampilkan Pratinjau Foto */}
        {uploadedFiles.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 text-center text-slate-800 dark:text-white">
              Pratinjau File
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {uploadedFiles.map((uploadedFile, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 p-2"
                >
                  {uploadedFile.previewUrl ? (
                    <Image
                      width={400}
                      height={400}
                      src={uploadedFile.previewUrl}
                      alt={`Pratinjau file ${uploadedFile.file.name}`}
                      className="w-full h-40 object-cover rounded-md mb-2"
                    />
                  ) : (
                    <div className="w-full h-40 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-md mb-2">
                      <span className="text-gray-500 dark:text-gray-400">
                        Tidak ada pratinjau
                      </span>
                    </div>
                  )}
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate w-full text-center">
                    {uploadedFile.file.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
