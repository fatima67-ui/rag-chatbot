import React, { useEffect, useState } from "react";
import { RefreshCcw } from "lucide-react";
import AppLayout from "../components/AppLayout";
import FileDropzone from "../components/FileDropzone";
import DocumentCard from "../components/DocumentCard";
import { SkeletonList } from "../components/Skeleton";
import api from "../services/api";
import { useToast } from "../context/ToastContext";

export default function Upload() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [rebuilding, setRebuilding] = useState(false);
  const toast = useToast();

  const fetchDocuments = () => {
    setLoading(true);
    api
      .get("/api/documents")
      .then((res) => setDocuments(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(fetchDocuments, []);

  const handleFilesSelected = async (files) => {
    setUploading(true);
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));

    try {
      const res = await api.post("/api/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(res.data.message);
      fetchDocuments();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/api/documents/${id}`);
      toast.success("Document deleted and index updated.");
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRebuild = async () => {
    setRebuilding(true);
    try {
      const res = await api.post("/api/admin/rebuild-vector-db");
      toast.success(`${res.data.message} (${res.data.total_chunks} chunks)`);
      fetchDocuments();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Rebuild failed.");
    } finally {
      setRebuilding(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl text-parchment-100 light:text-ink-900">Documents</h1>
            <p className="text-sm text-parchment-300/50 mt-1">
              Upload the files your assistant should answer questions from.
            </p>
          </div>
          <button
            onClick={handleRebuild}
            disabled={rebuilding}
            className="flex items-center gap-2 text-sm border border-brass-700/30 hover:border-brass-500 text-brass-400 rounded-lg px-4 py-2 transition-colors disabled:opacity-50"
          >
            <RefreshCcw size={14} className={rebuilding ? "animate-spin" : ""} />
            Rebuild index
          </button>
        </div>

        <div className="mt-6">
          <FileDropzone onFilesSelected={handleFilesSelected} uploading={uploading} />
        </div>

        <div className="mt-8">
          <h2 className="font-display text-lg text-parchment-100 light:text-ink-900 mb-4">
            {documents.length} document{documents.length !== 1 ? "s" : ""} in archive
          </h2>

          {loading ? (
            <SkeletonList rows={4} />
          ) : documents.length ? (
            <div className="space-y-2">
              {documents.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} onDelete={handleDelete} deleting={deletingId === doc.id} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-parchment-300/40 text-center py-8">No documents uploaded yet.</p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
