
import dns from "node:dns/promises";
import ipaddr from "ipaddr.js";
import net from "node:net";

export const resolvePublicUrl = async (value) => {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("invalid URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed");
  }

  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed");
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");

  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("private or local addresses are not allowed");
  }

  let addresses;

  if (net.isIP(hostname)) {
    addresses = [{ address: hostname }];
  } else {
    try {
      addresses = await dns.lookup(hostname, {
        all: true,
        verbatim: true,
      });
    } catch {
      throw new Error("hostname could not be resolved");
    }
  }

  if (!addresses.length) {
    throw new Error("hostname could not be resolved");
  }

  for (const { address } of addresses) {
    if (
      !ipaddr.isValid(address) ||
      ipaddr.parse(address).range() !== "unicast"
    ) {
      throw new Error("private or reserved IP addresses are not allowed");
    }
  }

  return { url, hostname, addresses };
};
