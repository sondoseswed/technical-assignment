/**
 * Custom hook for managing upload wizard state
 * Extracts state logic from UI components (Single Responsibility)
 */

'use client';

import { useState, useRef } from 'react';

export interface UploadFile {
  file: File;
  id: string;
}

export interface UploadWizardData {
  files: UploadFile[];
  title: string;
  description: string;
  categoryId: string;
  departmentId: string;
  tags: string[];
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
  'image/jpg',
];

export function useUploadWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<UploadWizardData>({
    files: [],
    title: '',
    description: '',
    categoryId: '',
    departmentId: '',
    tags: [],
  });

  // Counter for unique file IDs to ensure React keys are stable
  // Root cause: When multiple files selected simultaneously, Date.now() can be identical,
  // causing React key conflicts and preventing proper re-renders
  // Using useRef to persist counter across renders
  const fileIdCounterRef = useRef(0);

  const addFiles = (newFiles: File[]) => {
    const validFiles: UploadFile[] = [];
    const errors: string[] = [];

    newFiles.forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File size exceeds 50MB limit`);
        return;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(
          `${file.name}: Invalid file type. Allowed: PDF, DOCX, XLSX, PNG, JPG, JPEG`
        );
        return;
      }
      // Use counter + timestamp + random for truly unique IDs
      // This ensures React can properly track each file for re-rendering
      validFiles.push({
        file,
        id: `file-${Date.now()}-${++fileIdCounterRef.current}-${Math.random().toString(36).substr(2, 9)}`,
      });
    });

    // Use functional update to ensure state updates correctly
    // Root cause: State updates might be batched, causing UI not to reflect changes
    setData((prev) => ({
      ...prev,
      files: [...prev.files, ...validFiles],
    }));

    return errors;
  };

  const removeFile = (id: string) => {
    setData((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== id),
    }));
  };

  const updateData = (updates: Partial<UploadWizardData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step: number) => {
    if (step >= 1 && step <= 3 && step <= currentStep) {
      setCurrentStep(step);
    }
  };

  const reset = () => {
    setCurrentStep(1);
    setData({
      files: [],
      title: '',
      description: '',
      categoryId: '',
      departmentId: '',
      tags: [],
    });
  };

  return {
    currentStep,
    data,
    addFiles,
    removeFile,
    updateData,
    nextStep,
    prevStep,
    goToStep,
    reset,
  };
}


