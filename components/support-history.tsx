"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getRequestAttachments, type StoredAttachment } from "@/lib/attachment-store";
import { useCustomer } from "@/components/customer-provider";

type PreviewAttachment = StoredAttachment & { url: string };

export function SupportHistory() {
  const { account, orders, requests } = useCustomer();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<PreviewAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState("");

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    if (!expandedId) return () => undefined;
    getRequestAttachments(expandedId).then((items) => {
      if (!active) return;
      const previews = items.map((attachment) => {
        const url = URL.createObjectURL(attachment.blob);
        urls.push(url);
        return { ...attachment, url };
      });
      setAttachments(previews);
    }).catch(() => {
      if (active) setAttachmentError("Attachments could not be loaded right now.");
    });
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [expandedId]);

  const toggleExpanded = (requestId: string) => {
    setAttachments([]);
    setAttachmentError("");
    setExpandedId((current) => current === requestId ? null : requestId);
  };

  if (!account) return null;

  return <section className="support-history" aria-labelledby="request-history-title">
    <h2 id="request-history-title">Request history</h2>
    {requests.length === 0 ? <p className="muted">Your submitted requests will appear here.</p> : <ul>
      {requests.map((request) => {
        const expanded = expandedId === request.id;
        const relatedOrder = request.orderId ? orders.find((order) => order.id === request.orderId)?.number ?? request.orderId : null;
        return <li key={request.id}>
          <div className="support-history-row">
            <div><strong>{request.requestNumber}</strong><span>{new Date(request.createdAt).toLocaleDateString()}</span></div>
            <div><span>{request.category}</span><strong>{request.subject}</strong></div>
            <span className="status-badge">Received</span>
            <button type="button" aria-expanded={expanded} aria-controls={`request-${request.id}`} onClick={() => toggleExpanded(request.id)}>{expanded ? "Hide details" : "View details"}</button>
          </div>
          {expanded ? <div id={`request-${request.id}`}>
            {relatedOrder ? <p>Related order: {relatedOrder}</p> : null}
            <p>{request.message}</p>
            <p>Status: {request.status}</p>
            {attachmentError ? <p className="muted">{attachmentError}</p> : null}
            {attachments.length ? <ul className="attachment-list" aria-label="Request attachments">
              {attachments.map((attachment) => <li key={attachment.id}><Image src={attachment.url} alt="" width={80} height={80} unoptimized /><span>{attachment.name}</span></li>)}
            </ul> : request.attachmentIds.length ? <p className="muted">Loading attachments…</p> : null}
          </div> : null}
        </li>;
      })}
    </ul>}
  </section>;
}
