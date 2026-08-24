export type PolicySection = {
  slug: string;
  title: string;
  summary: string;
  updated: string;
  sections: readonly {
    heading: string;
    paragraphs: readonly string[];
    linkLabel?: string;
    linkHref?: string;
  }[];
};

export const policySections = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "How ORSC MAKEYON handles information and privacy choices.",
    updated: "July 14, 2026",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          "ORSC MAKEYON is operated by ORSC MAKEYON INC, a Colorado corporation, entity ID 20261739934. The legal representative is Orrin Scott Mackey. The legal business address, also used for the DBA, is 1800 Wazee St STE 301, Denver, Colorado 80202. The legal phone number is 860-213-5468."
        ]
      },
      {
        heading: "Information used by this website",
        paragraphs: [
          "Your kit selections, account metadata, order metadata, and support-request metadata are stored in the current browser. You can remove individual items, clear the kit, or remove stored site data through your browser settings.",
          "Payment credentials are not collected by this site."
        ]
      },
      {
        heading: "Privacy rights and choices",
        paragraphs: [
          "Eligible residents may have rights concerning access, correction, deletion, a portable copy of covered personal information, an appeal where applicable, sale, sharing, targeted advertising, sensitive data, and non-discrimination.",
          "Privacy choices for this website are available through browser controls. You can remove stored site data, including account, order, and support-request metadata, through your browser settings."
        ],
        linkLabel: "Record a privacy request",
        linkHref: "/customer-service/"
      },
      {
        heading: "Retention and security",
        paragraphs: [
          "Information is retained only as reasonably necessary for the disclosed purpose, legal obligations, dispute resolution, and security. Reasonable administrative, technical, and organizational safeguards apply to the information and services used by this website."
        ]
      }
    ]
  },
  {
    slug: "terms",
    title: "Terms of Use and Sale",
    summary: "The terms governing use of ORSC MAKEYON content and purchases.",
    updated: "July 14, 2026",
    sections: [
      {
        heading: "Company information",
        paragraphs: [
          "The true legal name is ORSC MAKEYON INC. It is a corporation formed in Colorado under entity ID 20261739934. The legal representative is Orrin Scott Mackey.",
          "The legal business address, also used for the DBA, is 1800 Wazee St STE 301, Denver, Colorado 80202. The legal phone number is 860-213-5468."
        ]
      },
      {
        heading: "Financial institution information",
        paragraphs: [
          "Financial institution: Column N.A., 1 Letterman Drive, Building A, Suite A4-700, San Francisco, CA 94129."
        ]
      },
      {
        heading: "Website use",
        paragraphs: [
          "You may use this website for lawful personal shopping and product research. You may not interfere with the website, attempt unauthorized access, misuse its content, or use it in a way that violates another person's rights."
        ]
      },
      {
        heading: "Products, prices, and orders",
        paragraphs: [
          "Product descriptions, specifications, images, prices, and availability may be corrected when inaccurate. This website provides product and shopping information, and payment credentials are not collected by this site.",
          "If a product cannot be shipped within the stated time, ORSC MAKEYON will seek consent to a delay or cancel and issue the required refund."
        ]
      },
      {
        heading: "Intellectual property and responsibility",
        paragraphs: [
          "ORSC MAKEYON names, site design, editorial material, and original content are protected by applicable law. Third-party product names and marks belong to their respective owners.",
          "Nothing in these terms limits rights that cannot be waived under applicable law."
        ]
      }
    ]
  },
  {
    slug: "shipping",
    title: "Shipping Policy",
    summary: "Service area, charges, processing, delivery, and delay handling.",
    updated: "July 13, 2026",
    sections: [
      {
        heading: "Service area and rates",
        paragraphs: [
          "ORSC MAKEYON ships within the United States. Standard shipping is free when the merchandise subtotal is US$75 or more. Orders below US$75 are charged the standard shipping amount shown before purchase."
        ]
      },
      {
        heading: "Processing and delivery",
        paragraphs: [
          "Orders are normally processed within 1–2 business days. Standard delivery is normally estimated at 3–7 business days after processing. Alaska, Hawaii, remote destinations, PO boxes, military addresses, and United States territories may require additional time or different service."
        ]
      },
      {
        heading: "Delays and address accuracy",
        paragraphs: [
          "Delivery estimates are not guarantees. If ORSC MAKEYON cannot ship within the stated time, the customer will be offered a revised date and the choice to accept the delay or cancel for the refund required by law.",
          "Customers are responsible for providing a complete deliverable address. Carrier coverage and destination restrictions vary by destination and service."
        ]
      }
    ]
  },
  {
    slug: "returns-refunds",
    title: "Returns and Refunds",
    summary: "Eligibility, return shipping, inspection, and refund timing.",
    updated: "July 13, 2026",
    sections: [
      {
        heading: "Seven-day request window",
        paragraphs: [
          "A return or exchange must be requested within 7 calendar days after confirmed delivery. The item must be unused, unwashed, in its original packaging, and have its original tags attached. A used item is eligible only when it has a verified defect."
        ]
      },
      {
        heading: "Return shipping",
        paragraphs: [
          "ORSC MAKEYON pays return shipping when an item is defective, damaged in transit, or different from the item ordered. The customer pays return shipping for fit, preference, or change-of-mind returns. No product category or Final Sale exclusion applies to this policy."
        ]
      },
      {
        heading: "Inspection and refunds",
        paragraphs: [
          "Returned items are inspected against the eligibility conditions. After an eligible return passes inspection, ORSC MAKEYON initiates the refund to the original payment method within 5–10 business days. The bank or card issuer may require additional time to post the credit."
        ]
      }
    ]
  },
  {
    slug: "customer-service",
    title: "Customer Service",
    summary: "Help with products, delivery, returns, and account-free shopping.",
    updated: "July 13, 2026",
    sections: [
      {
        heading: "How we can help",
        paragraphs: [
          "The Customer Service form records product questions, address corrections before shipment, delivery concerns, damaged or incorrect items, and return or exchange requests.",
          "Use the Customer Service form to record the request details. Keep the request number provided after submission for your records."
        ],
        linkLabel: "Send a customer service request",
        linkHref: "/customer-service/"
      },
      {
        heading: "Information to provide",
        paragraphs: [
          "For efficient support, provide the order reference, the purchaser name, the item involved, and a concise description of the request. Photos may be requested when damage, an incorrect item, or a product defect must be verified."
        ]
      }
    ]
  },
  {
    slug: "accessibility",
    title: "Accessibility",
    summary: "Our commitment to accessible digital shopping and information.",
    updated: "July 13, 2026",
    sections: [
      {
        heading: "Our approach",
        paragraphs: [
          "ORSC MAKEYON aims to provide an experience that can be perceived, understood, navigated, and operated by people using a range of devices and assistive technologies. Our implementation targets WCAG 2.2 Level AA practices without claiming certification or perfect conformance."
        ]
      },
      {
        heading: "Accessibility features",
        paragraphs: [
          "The storefront is designed for keyboard use, visible focus, semantic headings, labelled controls, text alternatives, sufficient contrast, zoom and reflow, reduced-motion preferences, and understandable error feedback.",
          "Accessibility feedback and alternative-format requests can be submitted through Customer Service."
        ],
        linkLabel: "Request accessibility assistance",
        linkHref: "/customer-service/"
      }
    ]
  },
  {
    slug: "product-information",
    title: "Product Information",
    summary: "How to read product descriptions, specifications, images, and prices.",
    updated: "July 13, 2026",
    sections: [
      {
        heading: "Descriptions and specifications",
        paragraphs: [
          "ORSC MAKEYON presents shopper-facing product titles, descriptions, and specifications in English. Measurements, included items, materials, compatibility, care, and safety information should be reviewed together before purchase."
        ]
      },
      {
        heading: "Images, color, and variables",
        paragraphs: [
          "Displays and lighting may affect perceived color. A selectable color, size, capacity, or pack quantity appears only when it maps to a verified purchasable product variant. Decorative color information is not presented as a separate option."
        ]
      },
      {
        heading: "Prices and third-party information",
        paragraphs: [
          "Prices may be corrected when an error is identified. Third-party product names and marks belong to their respective owners and do not imply endorsement, authorization, or a supplier relationship."
        ]
      }
    ]
  }
] as const satisfies readonly PolicySection[];

export const findPolicySection = (slug: string): PolicySection | undefined =>
  policySections.find((policy) => policy.slug === slug);
