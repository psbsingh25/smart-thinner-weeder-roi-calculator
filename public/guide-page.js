import { GUIDE_META, downloadGuidePdf, renderGuideMarkup } from "./guide-content.js";

document.title = GUIDE_META.title;
document.getElementById("guide-page-title").textContent = GUIDE_META.title;
document.getElementById("guide-page-intro").textContent = GUIDE_META.intro;
document.getElementById("guide-page-content").innerHTML = renderGuideMarkup();
document.getElementById("download-guide-page-pdf").addEventListener("click", downloadGuidePdf);
