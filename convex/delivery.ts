function requireSetting(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw Error("Missing test setting " + name);
  return value;
}

function authorize(key: string, recipient: string) {
  const allowed = requireSetting(key)
    .split(",")
    .map((x) => x.trim().toLowerCase());
  if (
    process.env.FYP_DELIVERY !== "test" ||
    !allowed.includes(recipient.toLowerCase())
  )
    throw Error("Delivery restricted to test accounts");
}

export async function email(to: string, url: string, subject: string) {
  authorize("FYP_EMAILS", to);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + requireSetting("FYP_RESEND_KEY"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: requireSetting("FYP_FROM"),
      to: [to],
      subject,
      text:
        subject +
        "\n\n" +
        url +
        "\n\nIgnore this email if you did not request it.",
    }),
  });
  if (!response.ok || !(await response.json()).id)
    throw Error("Email delivery failed");
}

export async function sms({
  phoneNumber,
  code,
}: {
  phoneNumber: string;
  code: string;
}) {
  authorize("FYP_PHONES", phoneNumber);
  const response = await fetch("https://api.veevotech.com/v3/sendsms", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      apikey: requireSetting("FYP_VEEVOTECH_HASH"),
      sendernum: requireSetting("FYP_SENDER"),
      receivernum: phoneNumber,
      textmessage:
        "Esports FYP verification code: " +
        code +
        ". Expires in 5 minutes. Do not share.",
    }),
  });
  const result = await response.json();
  if (
    !response.ok ||
    result.success === false ||
    !(
      result.success === true ||
      /^(success|successful|sent|queued|accepted|submitted)$/i.test(
        result.STATUS ?? result.status,
      )
    )
  )
    throw Error("SMS delivery failed");
}
