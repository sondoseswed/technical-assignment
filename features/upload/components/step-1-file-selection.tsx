/**
 * Step 1: File Selection
 * Handles file upload via drag & drop or file picker
 */

'use client';

import { FileDropzone } from './file-dropzone';
import { useUploadWizard, type UploadFile } from '../hooks/use-upload-wizard';

interface Step1Props {
  files: UploadFile[];
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
}

export function Step1FileSelection({
  files,
  onFilesSelected,
  onRemoveFile,
}: Step1Props) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Select Files
      </h2>
      <p className="text-gray-600 mb-6">
        Choose the files you want to upload. You can select multiple files.
      </p>
      <FileDropzone
        onFilesSelected={onFilesSelected}
        selectedFiles={files}
        onRemoveFile={onRemoveFile}
      />
    </div>
  );
}


