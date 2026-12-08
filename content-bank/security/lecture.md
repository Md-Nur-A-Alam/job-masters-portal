## Information security in one page

Banks treat security as a core exam topic: the **CIA triad**, encryption, common attacks and Bangladesh laws.
(সিআইএ ট্রায়াড, এনক্রিপশন, সাধারণ আক্রমণ এবং বাংলাদেশের আইন: ব্যাংক পরীক্ষায় নিয়মিত আসে।)

## CIA triad and AAA

- **Confidentiality** (only authorised people read), **Integrity** (data is not altered), **Availability** (data is accessible when needed).
- Also: **Authentication** (who are you), **Authorization** (what may you do), **Accounting/Auditing**, **Non-repudiation** (cannot deny an action; digital signature).

## Cryptography

| Type | Key | Examples |
|---|---|---|
| Symmetric | One shared secret key | AES, DES, 3DES, RC4 |
| Asymmetric | Public + private key pair | RSA, ECC, Diffie-Hellman (key exchange) |
| Hash (one-way) | None | SHA-256, MD5 (broken), bcrypt |

- Encrypt for confidentiality with the **receiver's public key**; a digital signature is made with the **sender's private key**.
- AES block size is 128 bits (keys 128/192/256). DES key is 56 bits (insecure now). RSA security relies on factoring large numbers.
- **Caesar cipher** shifts letters; **steganography** hides data inside other files.
- **PKI**: a Certificate Authority (CA) issues digital certificates (X.509) that bind a public key to an identity.

## Common attacks

| Attack | Idea |
|---|---|
| Phishing | Fake email/site that steals credentials (spear phishing targets a person) |
| Vishing / Smishing | Phishing by voice call / SMS |
| DoS / DDoS | Flood a service so users are denied |
| SQL injection | Malicious SQL in input; stop with prepared statements |
| XSS | Script injected in a web page that runs in victims' browsers |
| CSRF | Tricks a logged-in user into sending a request |
| Man-in-the-middle | Attacker secretly relays and alters traffic |
| Brute force / dictionary | Guess passwords |
| Ransomware | Encrypts files, demands payment |
| Social engineering | Manipulating people |
| Zero-day | Exploit of an unknown, unpatched flaw |

**Malware**: virus (needs a host file), worm (self-spreads over networks), trojan (disguised), spyware, keylogger, rootkit, botnet.

## Defences

- **Firewall** filters traffic by rules; **IDS** detects, **IPS** blocks. **VPN** encrypts a tunnel. **DMZ** is a buffer network for public servers.
- **MFA**: something you know, have, are. **Biometrics**: fingerprint, iris. **OTP** is a one-time password.
- **Backup** 3-2-1 rule; **patching**; **least privilege**; **penetration testing** (ethical hacking).
- **SSL/TLS** secures HTTPS (port 443). **WPA2/WPA3** secure Wi-Fi; WEP is broken.

## Law and standards in Bangladesh

- **ICT Act 2006** (amended 2013) was the first cyber-crime law; the **Digital Security Act 2018** replaced parts of it, and the **Cyber Security Act 2023** replaced the Digital Security Act.
- Bangladesh Bank's **ICT Security Guideline** governs banks. International: **ISO/IEC 27001** (ISMS), **PCI DSS** (card data).
- National CIRT: **BGD e-GOV CIRT**.
