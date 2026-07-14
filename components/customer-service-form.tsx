"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCustomer } from "@/components/customer-provider";
import { SUPPORT_CATEGORIES, validateAttachments, validateSupportFields, type SupportFields } from "@/lib/support";

type SelectedFile = { file: File; url: string };

const emptyFields = (): SupportFields => ({
  name: "",
  email: "",
  category: "",
  orderId: "",
  subject: "",
  message: ""
});

const fileSize = (size: number) => `${(size / 1024 / 1024).toFixed(1)} MB`;

export function CustomerServiceForm() {
  const { account, orders, ready, submitSupportRequest } = useCustomer();
  const [fields, setFields] = useState<SupportFields>(emptyFields);
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const editedContact = useRef({ name: false, email: false });
  const mounted = useRef(true);
  const fieldRefs = useRef<Record<string, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>>({});
  const filesRef = useRef<SelectedFile[]>([]);

  useEffect(() => {
    if (!account) return;
    setFields((current) => ({
      ...current,
      name: editedContact.current.name ? current.name : account.name,
      email: editedContact.current.email ? current.email : account.email
    }));
  }, [account]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      filesRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    };
  }, []);

  const updateField = (field: keyof SupportFields, value: string) => {
    if (field === "name" || field === "email") editedContact.current[field] = true;
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const { [field]: removed, ...remaining } = current;
      return remaining;
    });
    setStatus("");
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const added = Array.from(incoming);
    const nextFiles = [...files.map(({ file }) => file), ...added];
    const attachmentError = validateAttachments(nextFiles.map(({ name, type, size }) => ({ id: "", name, type, size }))).attachments;
    if (attachmentError) {
      setErrors((current) => ({ ...current, attachments: attachmentError }));
      return;
    }
    setFiles((current) => [...current, ...added.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    setErrors((current) => {
      const { attachments, ...remaining } = current;
      return remaining;
    });
  };

  const removeFile = (index: number) => {
    setFiles((current) => {
      const item = current[index];
      if (item) URL.revokeObjectURL(item.url);
      return current.filter((_, fileIndex) => fileIndex !== index);
    });
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fieldErrors = validateSupportFields(fields);
    const attachmentErrors = validateAttachments(files.map(({ file }) => ({ id: "", name: file.name, type: file.type, size: file.size })));
    const nextErrors = { ...fieldErrors, ...attachmentErrors };
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStatus("Please correct the highlighted details.");
      const first = Object.keys(nextErrors)[0];
      requestAnimationFrame(() => fieldRefs.current[first]?.focus());
      return;
    }

    setSubmitting(true);
    setStatus("Submitting request.");
    const result = await submitSupportRequest(fields, files.map(({ file }) => file));
    if (!mounted.current) return;
    setSubmitting(false);
    if (!result.ok) {
      if (fields.orderId.trim() && result.message === "Choose an order from your account.") {
        setErrors((current) => ({ ...current, orderId: result.message }));
      }
      setStatus(result.message);
      return;
    }
    files.forEach(({ url }) => URL.revokeObjectURL(url));
    setFiles([]);
    setFields((current) => ({ ...current, category: "", orderId: "", subject: "", message: "" }));
    setErrors({});
    setStatus(`Request received: ${result.request.requestNumber}`);
  };

  return (
    <section className="support-form" aria-labelledby="support-form-title">
      <h2 id="support-form-title">Customer service request</h2>
      <p className="muted">Provide the details below and keep the request number for your records.</p>
      <form noValidate onSubmit={submit}>
        {status ? <div className="support-status" role="status" aria-live="polite" aria-atomic="true">{status}</div> : null}
        <div className="form-grid">
          <div className="support-field">
            <label htmlFor="support-name">Full name
              <input ref={(node) => { fieldRefs.current.name = node; }} id="support-name" autoComplete="name" disabled={submitting} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "support-name-error" : undefined} value={fields.name} onChange={(event) => updateField("name", event.target.value)} />
            </label>
            {errors.name ? <p className="field-error" id="support-name-error">{errors.name}</p> : null}
          </div>
          <div className="support-field">
            <label htmlFor="support-email">Email address
              <input ref={(node) => { fieldRefs.current.email = node; }} id="support-email" type="email" autoComplete="email" disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "support-email-error" : undefined} value={fields.email} onChange={(event) => updateField("email", event.target.value)} />
            </label>
            {errors.email ? <p className="field-error" id="support-email-error">{errors.email}</p> : null}
          </div>
          <div className="support-field">
            <label htmlFor="support-category">Category
              <select ref={(node) => { fieldRefs.current.category = node; }} id="support-category" disabled={submitting} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "support-category-error" : undefined} value={fields.category} onChange={(event) => updateField("category", event.target.value)}>
                <option value="">Choose a category</option>
                {SUPPORT_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            {errors.category ? <p className="field-error" id="support-category-error">{errors.category}</p> : null}
          </div>
          <div className="support-field">
            <label htmlFor="support-order">Related order <span className="muted">(optional)</span>
              <select ref={(node) => { fieldRefs.current.orderId = node; }} id="support-order" disabled={submitting} aria-invalid={Boolean(errors.orderId)} aria-describedby={errors.orderId ? "support-order-error" : undefined} value={fields.orderId} onChange={(event) => updateField("orderId", event.target.value)}>
                <option value="">No related order</option>
                {ready && account ? orders.map((order) => <option key={order.id} value={order.id}>{order.number}</option>) : null}
              </select>
            </label>
            {errors.orderId ? <p className="field-error" id="support-order-error">{errors.orderId}</p> : null}
          </div>
          <div className="support-field form-grid-full">
            <label htmlFor="support-subject">Subject
              <input ref={(node) => { fieldRefs.current.subject = node; }} id="support-subject" disabled={submitting} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "support-subject-error" : undefined} value={fields.subject} onChange={(event) => updateField("subject", event.target.value)} />
            </label>
            {errors.subject ? <p className="field-error" id="support-subject-error">{errors.subject}</p> : null}
          </div>
          <div className="support-field form-grid-full">
            <label htmlFor="support-message">Message
              <textarea ref={(node) => { fieldRefs.current.message = node; }} id="support-message" rows={6} disabled={submitting} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "support-message-error" : undefined} value={fields.message} onChange={(event) => updateField("message", event.target.value)} />
            </label>
            {errors.message ? <p className="field-error" id="support-message-error">{errors.message}</p> : null}
          </div>
          <div className="support-field form-grid-full">
            <label htmlFor="support-images">Images <span className="muted">(up to 3, 3 MB each)</span>
              <input ref={(node) => { fieldRefs.current.attachments = node; }} id="support-images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={submitting || files.length >= 3} aria-invalid={Boolean(errors.attachments)} aria-describedby={errors.attachments ? "support-images-error" : undefined} onChange={(event) => { addFiles(event.currentTarget.files); event.currentTarget.value = ""; }} />
            </label>
            {errors.attachments ? <p className="field-error" id="support-images-error">{errors.attachments}</p> : null}
          </div>
        </div>
        {files.length ? <ul className="attachment-list" aria-label="Selected images">
          {files.map(({ file, url }, index) => <li key={url}>
            <Image src={url} alt="" width={80} height={80} unoptimized />
            <span>{file.name} ({fileSize(file.size)})</span>
            <button type="button" disabled={submitting} onClick={() => removeFile(index)}>Remove {file.name}</button>
          </li>)}
        </ul> : null}
        {/*
        <button className="button button-dark" disabled={submitting} type="submit">{submitting ? "Sending…" : "Send request"}</button>
        */}
        <button className="button button-dark" disabled={submitting} type="submit">{submitting ? "Submitting…" : "Submit request"}</button>
      </form>
    </section>
  );
}
