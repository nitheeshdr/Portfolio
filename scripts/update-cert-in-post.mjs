// One-off: expand the CERT-In/StartupTN follow-up post's content + cover image.
//   node --env-file=.env.local scripts/update-cert-in-post.mjs
import { MongoClient } from "mongodb";

const SLUG = "cert-in-startuptn-second-disclosure";
const COVER_IMAGE =
  "https://res.cloudinary.com/da9j5n4g4/image/upload/v1787574641/portfolio/yenit56mzz9z6imkiex0.jpg";

const CONTENT = `A few months ago I wrote about receiving a formal Letter of Recognition from StartupTN — Tamil Nadu's official Startup and Innovation Mission — after a responsible-disclosure security assessment on their platform. That first round was coordinated directly with their technical team. This second round went through a different, more formal channel: India's national CERT.

## Reporting through CERT-In

A few months after that first engagement, I came across another access-control issue on the same platform. Rather than reaching out to StartupTN directly again, I reported it through CERT-In (the Indian Computer Emergency Response Team) — the designated national agency for coordinated vulnerability disclosure under India's IT Act framework. CERT-In runs a structured process for exactly this kind of report: a researcher submits a disclosure, CERT-In registers it under a case reference number, and they take on the job of liaising with the affected organization so the researcher isn't negotiating directly with the vendor.

That structure matters more than it might sound. A lot of independent security research dies in the gap between "I found something" and "someone with the authority to fix it actually sees it." Having a national CERT in the loop closes that gap — there's a reference number to track, an agency with standing to get a vendor's attention, and a documented trail the whole way through.

## Verification isn't optional

CERT-In came back once StartupTN had pushed a fix, and asked me to independently verify it before the case could be closed. That's the part of the process I think gets skipped most often in casual bug-hunting: a vendor saying "it's fixed" and it actually being fixed are two different claims, and only one of them is backed by evidence.

So I treated it the same way I treated the original report — methodically, not just trusting the vendor's word. I set up a second, fully independent test identity, confirmed the original behavior was no longer reproducible against it, and reported that confirmation back through the same CERT-In channel. No technical specifics here, for the same reason as last time: responsible disclosure is about a safer platform, not a public write-up of the mechanics. But the verification itself was concrete — a real before/after test, not an assumption.

## Why this process works

What I keep coming back to with CERT-In's process is how complete the loop is: a national agency in the middle, a tracked reference number, a vendor that actually ships a fix, and a researcher who verifies that fix rather than taking anyone's word for it. Each of those steps closes a gap that, in less formal disclosure, usually just doesn't get closed. Reports get sent into a void. Fixes get claimed but never checked. Researchers get no paper trail if anything is ever disputed later.

Security research, for me, has always been the same curiosity I bring to building software — understanding how a system actually behaves under pressure, not just how it's supposed to behave on paper. Running more of that work through a structured, accountable process like CERT-In's is a good direction, and I expect this won't be the last time I go through it.`;

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB ?? "portfolio");
  const now = new Date();
  const result = await db.collection("blog_posts").updateOne(
    { slug: SLUG },
    { $set: { content: CONTENT, coverImage: COVER_IMAGE, updatedAt: now } }
  );
  console.log("matched:", result.matchedCount, "modified:", result.modifiedCount);
  await client.close();
}

main();
