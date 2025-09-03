"use client";

import Image from "next/image";
import React, {
  useState,
  useEffect,
  useRef,
  ReactNode,
  useCallback,
} from "react";
import imageCompression from "browser-image-compression";
import clsx from "clsx";

// --- Tipe Data dan Komponen Ikon ---
type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number;
};

const DownloadIcon = ({ size = 24, ...props }: IconProps) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const EyeIcon = ({ size = 24, ...props }: IconProps) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const AlertCircleIcon = ({ size = 24, ...props }: IconProps) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);

const TrashIcon = ({ size = 24, ...props }: IconProps) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

const RotateCcwIcon = ({ size = 24, ...props }: IconProps) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 12a9 9 0 1 0 9-9" />
    <path d="M3.6 8H3" />
    <path d="M3.6 8L8 3.6" />
    <path d="M3.6 8v4" />
  </svg>
);

// --- Komponen Dropzone ---
interface DropzoneProps {
  onDrop: (acceptedFiles: File[]) => void;
  children: React.ReactNode;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

const Dropzone = ({ onDrop, children, inputRef }: DropzoneProps) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      onDrop(filesArray);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      onDrop(filesArray);
    }
  };

  return (
    <div
      className={clsx(
        "relative w-full border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer",
        isDragActive
          ? "border-blue-500 bg-blue-500/10"
          : "border-gray-300 dark:border-gray-600"
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {children}
    </div>
  );
};

// --- Sub-Komponen UI ---
interface DropzoneEmptyStateProps {
  children: ReactNode;
}

const DropzoneEmptyState = ({ children }: DropzoneEmptyStateProps) => (
  <div className="flex flex-col items-center justify-center h-40">
    {children}
  </div>
);

interface UploadedFile {
  file: File;
  previewUrl: string | null;
  originalSize: number;
  compressedSize?: number;
  status: "pending" | "processing" | "completed" | "failed";
}

interface DropzoneContentProps {
  files: UploadedFile[];
  onRemove: (fileName: string) => void;
}

const DropzoneContent = ({ files, onRemove }: DropzoneContentProps) => (
  <div className="mt-4 w-full">
    {files.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {files.map((uploadedFile, index) => (
          <div
            key={uploadedFile.file.name + index}
            className="group relative flex flex-col items-center rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 p-2"
          >
            {/* Tampilkan status dalam badge */}
            <span
              className={clsx(
                "absolute top-2 left-2 text-xs px-2 py-1 rounded-full",
                uploadedFile.status === "processing" &&
                  "bg-blue-500 text-white animate-pulse",
                uploadedFile.status === "completed" &&
                  "bg-green-500 text-white",
                uploadedFile.status === "failed" && "bg-red-500 text-white"
              )}
            >
              {uploadedFile.status.charAt(0).toUpperCase() +
                uploadedFile.status.slice(1)}
            </span>

            {/* Ganti tombol remove dengan loading spinner saat memproses */}
            {uploadedFile.status === "processing" ? (
              <div className="absolute top-2 right-2 p-1 z-10 animate-spin h-6 w-6 rounded-full border-2 border-blue-500 border-t-transparent" />
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(uploadedFile.file.name);
                }}
                className="absolute top-2 right-2 p-1 bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                aria-label="Hapus file"
              >
                <TrashIcon
                  size={16}
                  className="transition-transform hover:scale-110"
                />
              </button>
            )}

            {uploadedFile.previewUrl ? (
              <Image
                src={uploadedFile.previewUrl}
                alt={`Pratinjau file ${uploadedFile.file.name}`}
                width={200}
                height={200}
                className="w-full h-40 object-cover rounded-md mb-2"
              />
            ) : (
              <div className="w-full h-40 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-md mb-2">
                <span className="text-gray-500 dark:text-gray-400">
                  {uploadedFile.status === "failed"
                    ? "Gagal memproses"
                    : "Tidak ada pratinjau"}
                </span>
              </div>
            )}

            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate w-full text-center">
              {uploadedFile.file.name}
            </span>
            <div className="text-xs text-gray-500">
              {uploadedFile.originalSize && (
                <span>
                  Ukuran Asli:{" "}
                  {(uploadedFile.originalSize / 1024 / 1024).toFixed(2)} MB
                </span>
              )}
              {uploadedFile.compressedSize && (
                <span>
                  , Kompresi:{" "}
                  {(uploadedFile.compressedSize / 1024 / 1024).toFixed(2)} MB
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Seret dan letakkan file di sini atau klik untuk memilih file
      </div>
    )}
  </div>
);

type OutputFormat = "webp" | "png" | "jpeg";

interface CompressionSettingsProps {
  maxSizeMB: number;
  onMaxSizeChange: (size: number) => void;
  outputFormat: OutputFormat;
  onOutputFormatChange: (format: OutputFormat) => void;
}

const CompressionSettings = ({
  maxSizeMB,
  onMaxSizeChange,
  outputFormat,
  onOutputFormatChange,
}: CompressionSettingsProps) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-4 border rounded-xl border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700">
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-1/2">
        <label
          htmlFor="maxSize"
          className="text-sm text-slate-700 dark:text-white flex-shrink-0"
        >
          Ukuran File Maksimal:
        </label>
        <input
          id="maxSize"
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={maxSizeMB}
          onChange={(e) => onMaxSizeChange(parseFloat(e.target.value))}
          className="w-full sm:w-auto flex-grow"
        />
        <span className="text-sm font-medium text-slate-800 dark:text-white flex-shrink-0">
          {maxSizeMB.toFixed(1)} MB
        </span>
      </div>

      <div className="flex items-center gap-4 w-full sm:w-1/2 justify-end">
        <label
          htmlFor="outputFormat"
          className="text-sm text-slate-700 dark:text-white flex-shrink-0"
        >
          Format Output:
        </label>
        <select
          id="outputFormat"
          value={outputFormat}
          onChange={(e) => onOutputFormatChange(e.target.value as OutputFormat)}
          className="w-auto p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-white"
        >
          <option value="webp">WebP</option>
          <option value="jpeg">JPEG</option>
          <option value="png">PNG</option>
        </select>
      </div>
    </div>
  );
};

export default function DropZoneCustom2() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [maxSizeMB, setMaxSizeMB] = useState(1);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("webp");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      uploadedFiles.forEach((uploadedFile) => {
        if (uploadedFile.previewUrl) {
          URL.revokeObjectURL(uploadedFile.previewUrl);
        }
      });
    };
  }, [uploadedFiles]);

  const compressImage = useCallback(
    async (file: File) => {
      try {
        const options = {
          maxSizeMB: maxSizeMB,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: `image/${outputFormat}`,
        };
        const compressedFile = await imageCompression(file, options);
        const nameWithoutExtension = file.name.replace(/\.[^/.]+$/, "");
        return new File(
          [compressedFile],
          `${nameWithoutExtension}.${outputFormat}`,
          {
            type: `image/${outputFormat}`,
          }
        );
      } catch (error) {
        console.error("Kompresi gambar gagal:", error);
        return file;
      }
    },
    [maxSizeMB, outputFormat]
  );

  const handleProcessFiles = async (files: File[]) => {
    setError(null);

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    const invalidFiles = files.filter(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFiles.length > 0) {
      setError(`Hanya file .png, .webp, dan .jpg yang diperbolehkan.`);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (files.length > 6) {
      setError(`Hanya diperbolehkan mengunggah hingga 6 file.`);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    uploadedFiles.forEach((file) => URL.revokeObjectURL(file.previewUrl || ""));

    const processingFiles: UploadedFile[] = files.map((file) => ({
      file,
      previewUrl: null,
      originalSize: file.size,
      status: "processing",
    }));

    setUploadedFiles(processingFiles);

    const compressedResults = await Promise.all(
      files.map(async (file, index) => {
        let compressedFile = file;
        let newPreviewUrl = null;
        let compressedSize = undefined;
        let status: UploadedFile["status"] = "completed";

        // Memperbarui status file spesifik menjadi 'processing'
        setUploadedFiles((prevFiles) => {
          const newFiles = [...prevFiles];
          newFiles[index] = { ...newFiles[index], status: "processing" };
          return newFiles;
        });

        try {
          compressedFile = await compressImage(file);
          newPreviewUrl = compressedFile.type.startsWith("image/")
            ? URL.createObjectURL(compressedFile)
            : null;
          compressedSize = compressedFile.size;
        } catch (error) {
          console.error("Kompresi gambar gagal:", error);
          status = "failed";
        }

        // Memperbarui state dengan hasil kompresi
        setUploadedFiles((prevFiles) => {
          const newFiles = [...prevFiles];
          newFiles[index] = {
            ...newFiles[index],
            file: compressedFile,
            previewUrl: newPreviewUrl,
            compressedSize,
            status,
          };
          return newFiles;
        });

        return {
          file: compressedFile,
          previewUrl: newPreviewUrl,
          originalSize: file.size,
          compressedSize,
          status,
        };
      })
    );

    // Perbarui state terakhir dengan hasil akhir (opsional, tapi disarankan)
    setUploadedFiles(compressedResults);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveFile = useCallback((fileName: string) => {
    setUploadedFiles((prevFiles) => {
      const fileToRemove = prevFiles.find((f) => f.file.name === fileName);
      if (fileToRemove?.previewUrl) {
        URL.revokeObjectURL(fileToRemove.previewUrl);
      }
      return prevFiles.filter(
        (uploadedFile) => uploadedFile.file.name !== fileName
      );
    });
  }, []);

  const handleClearFiles = useCallback(() => {
    uploadedFiles.forEach((uploadedFile) => {
      if (uploadedFile.previewUrl) {
        URL.revokeObjectURL(uploadedFile.previewUrl);
      }
    });
    setUploadedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [uploadedFiles]);

  const handleDownloadAll = useCallback(() => {
    if (uploadedFiles.length === 0) {
      console.log("Tidak ada file untuk diunduh.");
      return;
    }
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
  }, [uploadedFiles]);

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
      console.log(` - Nama: ${uploadedFile.file.name}`);
      console.log(` - Tipe: ${uploadedFile.file.type}`);
      console.log(` - Ukuran: ${uploadedFile.file.size} bytes`);
      console.log(` - Ukuran Asli: ${uploadedFile.originalSize} bytes`);
    });
  };

  return (
    <div className="bg-slate-900 min-h-screen flex flex-col items-center p-4 sm:p-8 text-white">
      <nav className="w-full max-w-4xl p-4 bg-white dark:bg-slate-800 rounded-xl shadow-lg mb-8 flex justify-center">
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">
          Compress Image
        </h1>
      </nav>

      <div className="w-full max-w-4xl p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-800 dark:text-white">
          Unggah File
        </h2>

        <Dropzone onDrop={handleProcessFiles} inputRef={fileInputRef}>
          {uploadedFiles.length > 0 ? (
            <DropzoneContent
              files={uploadedFiles}
              onRemove={handleRemoveFile}
            />
          ) : (
            <DropzoneEmptyState>
              <DownloadIcon size={32} className="text-slate-400" />
              <span className="text-sm text-slate-500 mt-2">
                Seret dan letakkan file di sini atau klik untuk memilih file
              </span>
            </DropzoneEmptyState>
          )}
        </Dropzone>

        <CompressionSettings
          maxSizeMB={maxSizeMB}
          onMaxSizeChange={setMaxSizeMB}
          outputFormat={outputFormat}
          onOutputFormatChange={setOutputFormat}
        />

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200">
            <div className="flex items-center gap-2">
              <AlertCircleIcon size={20} />
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        {uploadedFiles.length > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleCheckFiles}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white font-medium rounded-lg shadow-md hover:bg-blue-600 transition-colors"
            >
              <EyeIcon size={20} />
              Cek File di Konsol
            </button>
            <button
              onClick={handleDownloadAll}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white font-medium rounded-lg shadow-md hover:bg-green-600 transition-colors"
            >
              <DownloadIcon size={20} />
              Unduh Semua
            </button>
            <button
              onClick={handleClearFiles}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white font-medium rounded-lg shadow-md hover:bg-red-600 transition-colors"
            >
              <RotateCcwIcon size={20} />
              Ulangi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
