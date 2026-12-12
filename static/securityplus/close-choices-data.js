export const CLOSE_QUESTIONS = [
  {
    "id": "close-1",
    "topic": "Availability",
    "prompt": "A transit website has three healthy web servers. One becomes overloaded during ticket sales while the other two have spare capacity. Which change most directly addresses the uneven demand?",
    "options": [
      "Mirror the ticket database",
      "Add a standby web server that activates only on failure",
      "Distribute incoming requests across the healthy servers",
      "Run the same servers as virtual machines"
    ],
    "answer": 2,
    "closest": 1,
    "clue": "Several servers are already healthy; the problem is how requests reach them.",
    "why": "A standby helps when an active server fails. It does not distribute requests during normal operation.",
    "change": "If one active server fails and the requirement is to switch service to an idle standby, choose failover."
  },
  {
    "id": "close-2",
    "topic": "Availability",
    "prompt": "A public status page has one active server and a standby. The standby must receive no user requests while the active server is healthy but take over automatically if it stops responding. What is the main requirement?",
    "options": [
      "Automatic failover",
      "Load balancing across active servers",
      "Storage mirroring",
      "An offline backup"
    ],
    "answer": 0,
    "closest": 1,
    "clue": "The standby must stay idle until the active server fails.",
    "why": "Balancing across active servers means sharing normal traffic, which the requirement rules out.",
    "change": "If both servers should serve requests while healthy, choose load balancing."
  },
  {
    "id": "close-3",
    "topic": "Availability",
    "prompt": "An archive service must keep an up-to-date duplicate of each disk write so that a single drive failure does not remove the current copy. Protection against accidental deletion is handled separately. Which control fits?",
    "options": [
      "Daily snapshots",
      "Traffic load balancing",
      "A hot standby application server",
      "Disk mirroring"
    ],
    "answer": 3,
    "closest": 0,
    "clue": "The duplicate must reflect each current write, not a prior point in time.",
    "why": "Daily snapshots preserve past states but can miss writes since the last snapshot.",
    "change": "If the goal is restoring a version from before an accidental deletion, use retained snapshots or a versioned backup."
  },
  {
    "id": "close-4",
    "topic": "Availability",
    "prompt": "A file is deleted by mistake, and the deletion immediately appears on both mirrored drives. The team needs the file contents from yesterday. What should it use?",
    "options": [
      "The surviving copy on the mirror",
      "A verified backup from before the deletion",
      "An application-cluster failover",
      "A load balancer health check"
    ],
    "answer": 1,
    "closest": 0,
    "clue": "Both mirrored drives already reflect the deletion; the team needs an earlier state.",
    "why": "A mirror protects against a drive failure, not against a deletion copied to both drives.",
    "change": "If one disk physically failed while the other still held the intact current file, the mirror would address that failure."
  },
  {
    "id": "close-5",
    "topic": "Data protection",
    "prompt": "A parking operator wants kiosks to refer to a payment without holding the original card number. A restricted payment service will resolve the reference when processing a refund. Which design best fits?",
    "options": [
      "Field masking in the kiosk display",
      "Encrypt the number and distribute decryption keys to every kiosk",
      "Issue a random token and keep the mapping in the payment service",
      "Encrypt traffic between the kiosk and server only"
    ],
    "answer": 2,
    "closest": 0,
    "clue": "The kiosk needs a substitute identifier and only the payment service may resolve it.",
    "why": "Display masking changes what the operator sees; by itself it does not replace the stored or transmitted identifier.",
    "change": "If the kiosk never handled the full card number and staff only needed to see the last four digits, choose masking for that display."
  },
  {
    "id": "close-6",
    "topic": "Data protection",
    "prompt": "A support dashboard must let agents verify the last four digits of a customer ID during a call. An approved back-office team still needs the original value for audits. Which control directly meets the dashboard requirement?",
    "options": [
      "Mask all but the last four digits in the agent view",
      "Replace the entire value in the dashboard with an unrelated random token",
      "Use full-disk encryption on the dashboard server",
      "Hash the full identifier before showing it"
    ],
    "answer": 0,
    "closest": 1,
    "clue": "Agents need to see part of the original value, not a different reference.",
    "why": "A random token does not preserve the original last four digits unless that behavior is separately engineered.",
    "change": "If agents needed an unrelated reference that a separate authorized service could resolve, choose tokenization."
  },
  {
    "id": "close-7",
    "topic": "Data protection",
    "prompt": "An approved finance service must recover the exact contents of a nightly settlement file. A stolen disk should not reveal the file, and the recovery secret is stored separately. Which control best fits?",
    "options": [
      "Mask the fields on the finance dashboard",
      "Encrypt only the connection used to send the file",
      "Hash the complete file and discard the original",
      "Encrypt the file at rest with separately controlled keys"
    ],
    "answer": 3,
    "closest": 1,
    "clue": "The original file must remain recoverable, and the stated risk is disk theft after storage.",
    "why": "Transport encryption protects the transfer, but not a file sitting unencrypted on a stolen disk.",
    "change": "If the file was already encrypted at rest and interception during upload was the remaining concern, protect the transport."
  },
  {
    "id": "close-8",
    "topic": "Data protection",
    "prompt": "Two services need a stable substitute for a member ID in their records. Neither service may recover the original; an authorized lookup service must be able to resolve it later. What fits best?",
    "options": [
      "A one-way hash without a lookup table",
      "Tokenization with a restricted mapping",
      "Masking the final four digits in reports",
      "Encrypt identifiers with a key shared by both services"
    ],
    "answer": 1,
    "closest": 0,
    "clue": "The identifier must be recoverable by one authorized service, but not by either consumer.",
    "why": "A one-way hash without a lookup cannot resolve the original value.",
    "change": "If the requirement changed to verifying that two copies of a file match, with no need to recover the contents from the digest, use a hash."
  },
  {
    "id": "close-9",
    "topic": "Identity and access",
    "prompt": "A company already has federated sign-in for its design SaaS. HR now needs hires created and departing employees disabled in that application automatically. What capability is missing?",
    "options": [
      "Automatic account provisioning and deprovisioning",
      "A second federated sign-in connector",
      "Just-in-time administrator elevation",
      "A new password complexity rule"
    ],
    "answer": 0,
    "closest": 1,
    "clue": "Sign-in already works; the missing operations are creating and disabling accounts.",
    "why": "Federated sign-in alone does not perform lifecycle actions in a separate application.",
    "change": "If accounts already existed and the problem was making users sign in through the company identity provider, use federation."
  },
  {
    "id": "close-10",
    "topic": "Identity and access",
    "prompt": "Engineers normally have read-only access. An approved engineer needs a defined restart permission for a 25-minute repair, then must lose it automatically. Which change meets the missing requirement?",
    "options": [
      "Permanent assignment to a narrowly scoped restart role",
      "A shared administrator password rotated weekly",
      "Just-in-time elevation into the restart role with automatic expiry",
      "Federated sign-in with the existing read-only permissions"
    ],
    "answer": 2,
    "closest": 0,
    "clue": "The specific permission is already known; the missing control is time-limited access.",
    "why": "A narrow permanent role limits what the engineer can do, but not when or for how long.",
    "change": "If restart permission were intentionally permanent for a clearly defined job function, the narrow standing role could fit."
  },
  {
    "id": "close-11",
    "topic": "Identity and access",
    "prompt": "Analyst accounts are provisioned before their first day. The account owners must now sign in to an external portal using the organization’s identity provider rather than a separate portal password. What should the team add?",
    "options": [
      "Just-in-time elevation",
      "Federated single sign-on",
      "Automated account provisioning",
      "Role-based report permissions"
    ],
    "answer": 1,
    "closest": 2,
    "clue": "The accounts already exist. The new requirement concerns who authenticates the user.",
    "why": "Provisioning can create the accounts, but it does not make the portal rely on the organization’s sign-in.",
    "change": "If sign-in was working and the issue was creating or disabling portal accounts, add provisioning."
  },
  {
    "id": "close-12",
    "topic": "Identity and access",
    "prompt": "Three help-desk shifts need the same limited permission to reset user passwords. Shift duration is not a constraint, but staff must not be able to change security policies. What should define the permissions?",
    "options": [
      "A shared organization-wide administrator account",
      "Federated sign-in to the ticket system",
      "A 30-minute grant of the unrestricted administrator role",
      "A least-privilege help-desk role limited to password resets"
    ],
    "answer": 3,
    "closest": 2,
    "clue": "The constraint is what the staff can do, not how long they hold access.",
    "why": "A temporary unrestricted role still grants excessive permissions while active.",
    "change": "If an incident commander genuinely needed the full admin role for 30 minutes and policy authorized it, a time-limited grant would fit."
  }
];
