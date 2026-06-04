## 2024-05-18 - [Insecure ID Generation]
**Vulnerability:** Insecure ID generation using Date.now().
**Learning:** Using Date.now() for entity IDs is predictable and can lead to Insecure Direct Object Reference (IDOR) vulnerabilities or enumeration attacks.
**Prevention:** Use cryptographically secure random number generators like crypto.randomUUID() for generating IDs.
