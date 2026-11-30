type AddressRecord = Record<string, unknown>;

function readString(record: AddressRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

export function AddressBlock({ address }: { address: unknown }) {
  if (!address || typeof address !== "object" || Array.isArray(address)) {
    return <p className="text-[11.5px] text-muted-foreground">Not provided.</p>;
  }

  const record = address as AddressRecord;
  const fullName = readString(record, "fullName", "name");
  const line1 = readString(record, "line1", "address1");
  const line2 = readString(record, "line2", "address2");
  const city = readString(record, "city");
  const state = readString(record, "state");
  const pincode = readString(record, "pincode", "postalCode", "zip");
  const phone = readString(record, "phone");
  const email = readString(record, "email");
  const locality = [city, state].filter(Boolean).join(", ");

  const hasContent = fullName || line1 || city || pincode || phone || email;

  if (!hasContent) {
    return <p className="text-[11.5px] text-muted-foreground">Not provided.</p>;
  }

  return (
    <address className="not-italic text-[11.5px] leading-relaxed text-ink/80">
      {fullName ? <p className="font-medium text-ink">{fullName}</p> : null}
      {line1 ? <p className="mt-1">{line1}</p> : null}
      {line2 ? <p>{line2}</p> : null}
      {locality || pincode ? (
        <p>{[locality, pincode].filter(Boolean).join(" — ")}</p>
      ) : null}
      {phone ? <p className="mt-1 text-muted-foreground">{phone}</p> : null}
      {email ? <p className="text-muted-foreground">{email}</p> : null}
    </address>
  );
}
