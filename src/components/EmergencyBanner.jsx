import React from "react";
import { AlertCircle, PhoneCall } from "lucide-react";

// Patient-safety note for acute situations: HEMA is a community coordination
// prototype, so life-threatening emergencies belong with local emergency
// services first (#146).
function EmergencyBanner() {
  return (
    <div className="emergency-banner" role="note" aria-label="Emergency guidance">
      <AlertCircle size={16} className="emergency-banner-icon" aria-hidden="true" />
      <p className="emergency-banner-text">
        <strong>HEMA is a community coordination prototype.</strong> In a
        life-threatening emergency, call your local emergency services right away
        (<span className="emergency-banner-number">108</span> /{" "}
        <span className="emergency-banner-number">112</span> /{" "}
        <span className="emergency-banner-number">911</span>) or contact the nearest
        hospital blood bank.
      </p>
      <PhoneCall size={16} className="emergency-banner-icon" aria-hidden="true" />
    </div>
  );
}

export default React.memo(EmergencyBanner);
