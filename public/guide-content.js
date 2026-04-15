import { downloadTextPdf } from "./pdf-utils.js";

export const GUIDE_META = {
  title: "How To Use The Calculator",
  intro: "Fill the calculator from top to bottom. Every number is entered by the grower or advisor, so the tool can be reused as costs and field conditions change.",
  pdfFileName: "salinas_valley_roi_calculator_how_to_use.pdf"
};

export const GUIDE_SECTIONS = [
  {
    heading: "1. Choose the program setup",
    items: [
      {
        label: "Crop program",
        text: "Choose whether you are evaluating lettuce only, other crops only, or lettuce together with other crops. This changes which input blocks appear and how ownership costs are spread."
      },
      {
        label: "Technology",
        text: "Choose AI sprayer when the machine can thin, weed, and precisely apply beneficial crop inputs. Choose laser weeder when the machine only kills plants or weeds and cannot spray beneficial products."
      },
      {
        label: "Acquisition",
        text: "Choose service when the grower expects to hire the machine by the acre. Choose purchase when the grower may buy the machine and needs depreciation, subscriptions, and model fees included."
      }
    ]
  },
  {
    heading: "2. Fill the lettuce block",
    items: [
      {
        label: "Current lettuce scenario",
        text: "This tells the calculator which kind of field workflow you are comparing against, such as hand thinning with a cultivator or Mantis with a follow-up crew."
      },
      {
        label: "Lettuce acres",
        text: "Enter the number of lettuce acres covered by this scenario. This scales all annual lettuce costs."
      },
      {
        label: "Weed pressure",
        text: "Use a low number for clean fields and a high number for dirty fields. Higher weed pressure increases current hand work and also slows the candidate machine."
      },
      {
        label: "Hand crew labor rate",
        text: "Use the total hourly labor cost the grower cares about, including wages, payroll burden, and benefits if that is how they budget labor."
      },
      {
        label: "Current cultivator passes and cost",
        text: "These fields capture how much the current program spends on mechanical cultivation before or after thinning."
      },
      {
        label: "Current thinning crew hours",
        text: "Use this when the current program still relies on hand thinning. If the current program uses Mantis instead, this can be zero."
      },
      {
        label: "Current Mantis service",
        text: "Use the custom service rate charged per acre when Mantis is part of the current lettuce program."
      },
      {
        label: "Current follow-up crew hours",
        text: "This captures the hand crew that comes after thinning to finish doubles, true doubles, and leftover weeds."
      },
      {
        label: "Candidate service fee, speed, operator rate, and fuel",
        text: "These fields define the annual cost of the new AI sprayer or laser weeder pass. Speed should reflect realistic field conditions, not the best-case marketing number."
      },
      {
        label: "Residual doubles, true doubles, and weeds",
        text: "These three inputs show how much hand cleanup still remains after the candidate machine. They are important because the ideal lettuce program is to remove follow-up hand work as much as possible."
      }
    ]
  },
  {
    heading: "3. Fill the other-crop block",
    items: [
      {
        label: "Current other-crop scenario",
        text: "Choose the closest current practice for broccoli, spinach, celery, carrots, or another specialty crop."
      },
      {
        label: "Other-crop acres",
        text: "Enter the acres expected to use the same machine for weed control or precision spraying outside lettuce."
      },
      {
        label: "Current cultivator and hand crew inputs",
        text: "These fields describe what the grower is spending today on mechanical cultivation and hand crews for non-lettuce fields."
      },
      {
        label: "Candidate service fee, speed, operator rate, and fuel",
        text: "These describe the machine economics for weed control or crop-safe operations in the other-crop block."
      },
      {
        label: "Residual follow-up crew hours",
        text: "Use this to capture any hand cleanup that still remains after the machine pass in other crops."
      }
    ]
  },
  {
    heading: "4. Fill precision crop application only for AI sprayers",
    items: [
      {
        label: "Precision application toggle",
        text: "Turn this on only when the AI sprayer is expected to reduce the cost of pesticide, fungicide, fertilizer, biological, or other beneficial applications in the other-crop block."
      },
      {
        label: "Application passes per year",
        text: "Enter how many times those beneficial products are normally applied during the season."
      },
      {
        label: "Blanket application input cost",
        text: "Use the current per-acre-per-pass input cost under the grower’s broad or blanket application approach."
      },
      {
        label: "Expected input reduction",
        text: "Enter the percent reduction expected from precise application. Higher reductions create more savings in the candidate program."
      },
      {
        label: "Important note for laser weeders",
        text: "Laser weeders cannot spray beneficial inputs, so these fields disappear automatically when laser is selected."
      }
    ]
  },
  {
    heading: "5. Fill shared machine economics for purchase scenarios",
    items: [
      {
        label: "Purchase price",
        text: "This is the upfront machine cost used to calculate annual depreciation."
      },
      {
        label: "Machine life",
        text: "Enter the expected years of useful life. Shorter lives raise annual ownership cost."
      },
      {
        label: "Annual subscription",
        text: "Use this for software, support, or access fees that continue each year after purchase."
      },
      {
        label: "Crop model fees",
        text: "Use crop-specific model fees when lettuce or other crops require separate annual access charges."
      }
    ]
  },
  {
    heading: "6. Read the result cards",
    items: [
      {
        label: "Current and candidate cost per acre",
        text: "These show whether the candidate machine lowers or raises the cost of the field program on a per-acre basis."
      },
      {
        label: "Annual savings",
        text: "This is the total difference between the current annual program cost and the candidate annual program cost."
      },
      {
        label: "Payback and ROI",
        text: "These only matter when savings are positive. They help a grower see whether a purchase can recover its ownership cost."
      },
      {
        label: "Labor hours saved and follow-up work",
        text: "These are often the most important metrics for Salinas Valley crews because the real value may come from removing follow-up labor and reducing crew pressure."
      },
      {
        label: "Comparison table",
        text: "The table breaks the total into clear line items so the grower can see exactly where the savings or extra costs are coming from."
      }
    ]
  }
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderGuideMarkup() {
  const sections = GUIDE_SECTIONS.map((section) => {
    const items = section.items.map((item) => `
      <li class="guide-list-item">
        <strong>${escapeHtml(item.label)}</strong>
        <p>${escapeHtml(item.text)}</p>
      </li>
    `).join("");

    return `
      <article class="guide-step">
        <h3>${escapeHtml(section.heading)}</h3>
        <ul class="guide-list">
          ${items}
        </ul>
      </article>
    `;
  }).join("");

  return `
    <div class="guide-grid">
      <section class="guide-intro">
        <p>${escapeHtml(GUIDE_META.intro)}</p>
      </section>
      ${sections}
    </div>
  `;
}

export function downloadGuidePdf() {
  const lines = [GUIDE_META.intro, ""];

  GUIDE_SECTIONS.forEach((section) => {
    lines.push(`${section.heading}:`);
    section.items.forEach((item) => {
      lines.push(`${item.label}: ${item.text}`);
    });
    lines.push("");
  });

  downloadTextPdf({
    title: GUIDE_META.title,
    fileName: GUIDE_META.pdfFileName,
    lines
  });
}
