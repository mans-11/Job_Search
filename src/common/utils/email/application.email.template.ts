export const acceptanceTemplate = (name: string, jobTitle: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: Arial, sans-serif; background: #f4f4f4; padding: 30px; }
    .card { background: #fff; border-radius: 8px; padding: 32px; max-width: 560px; margin: auto; box-shadow: 0 2px 12px rgba(0,0,0,.08); }
    h1 { color: #16a34a; }
    p { color: #374151; line-height: 1.6; }
    .badge { display: inline-block; background: #dcfce7; color: #166534; padding: 4px 14px; border-radius: 999px; font-weight: bold; margin: 12px 0; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🎉 Congratulations, ${name}!</h1>
    <p>We are thrilled to inform you that your application for the <strong>${jobTitle}</strong> position has been reviewed and you have been <span class="badge">Accepted</span>.</p>
    <p>Our HR team will reach out shortly with next steps. Stay tuned!</p>
    <p>Best regards,<br/><strong>Job Search Team</strong></p>
  </div>
</body>
</html>
`;

export const rejectionTemplate = (name: string, jobTitle: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: Arial, sans-serif; background: #f4f4f4; padding: 30px; }
    .card { background: #fff; border-radius: 8px; padding: 32px; max-width: 560px; margin: auto; box-shadow: 0 2px 12px rgba(0,0,0,.08); }
    h1 { color: #dc2626; }
    p { color: #374151; line-height: 1.6; }
    .badge { display: inline-block; background: #fee2e2; color: #991b1b; padding: 4px 14px; border-radius: 999px; font-weight: bold; margin: 12px 0; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Application Update</h1>
    <p>Dear ${name},</p>
    <p>Thank you for your interest in the <strong>${jobTitle}</strong> position. After careful consideration, we regret to inform you that your application has been <span class="badge">Rejected</span> at this time.</p>
    <p>We encourage you to apply for future openings that match your skills. Thank you for your time.</p>
    <p>Best regards,<br/><strong>Job Search Team</strong></p>
  </div>
</body>
</html>
`;
