# sec | Computer Security | 4
>> topics:misc
>> bank:security

@1 Security basics and attacks
! Security fundamentals :: CIA triad; authentication, authorisation, accounting (AAA); non-repudiation; threat, vulnerability, risk, exploit; security policy
? [w] Explain the CIA triad with an example of an attack on each property.
? [w] Differentiate threat, vulnerability and risk.
? [w] Differentiate authentication and authorisation.
? [w] What is non-repudiation? How is it achieved?
! Malware :: virus, worm, trojan horse, ransomware, spyware, adware, rootkit, keylogger, botnet, logic bomb
? [w] Differentiate virus, worm and trojan horse.
? [w] What is ransomware? How can an organisation protect itself?
? [w] What is a botnet?
! Social engineering and phishing :: phishing, spear phishing, whaling, vishing, smishing, pretexting, baiting
? [w] What is phishing? How do you recognise a phishing email?
? [w] Differentiate phishing and spear phishing.
! Network attacks :: passive vs active attacks; DoS and DDoS; man-in-the-middle; spoofing (IP, ARP, DNS); sniffing; replay; session hijacking
? [w] Differentiate active and passive attacks with examples.
? [w] Differentiate DoS and DDoS. How can they be mitigated?
? [w] Explain a man-in-the-middle attack and how HTTPS prevents it.
! Web application attacks :: SQL injection; cross-site scripting (stored, reflected, DOM); CSRF; OWASP Top 10
? [w] What is SQL injection? Show an example and how prepared statements prevent it.
? [w] Differentiate XSS and CSRF.
? [v] Name five items from the OWASP Top 10.

@2 Cryptography
! Cryptography basics :: plaintext, ciphertext, key, encryption, decryption; cryptanalysis; symmetric vs asymmetric; block vs stream cipher; substitution vs transposition
> learn:misc/cryptography
? [w] Differentiate symmetric and asymmetric key cryptography.
? [w] Differentiate block cipher and stream cipher.
? [w] Differentiate substitution and transposition ciphers.
! Classical ciphers :: Caesar, monoalphabetic, Vigenère, Playfair, rail fence, columnar transposition, one-time pad
? [m] Encrypt HELLO with a Caesar cipher, key 3. (KHOOR)
? [m] Encrypt ATTACKATDAWN with the Vigenère key LEMON.
? [m] Encrypt a message with the Playfair cipher using a given key.
? [m] Encrypt a message using rail fence with depth 2.
! Symmetric algorithms :: DES (block 64, key 56, 16 rounds, Feistel); 3DES; AES (block 128, keys 128/192/256, rounds 10/12/14); modes ECB, CBC
? [w] Compare DES and AES.
? [w] What is a Feistel structure?
? [w] Why is ECB mode insecure?
! RSA :: key generation; encryption and decryption; why RSA is secure
? [m] RSA with p = 3, q = 11, e = 7: find n, φ(n), d, and encrypt M = 5.
? [m] RSA with p = 17, q = 11, e = 7: find d and encrypt M = 88. (d = 23, C = 11)
? [w] Why is RSA hard to break?
+ Diffie–Hellman key exchange :: shared secret; man-in-the-middle weakness
? [m] Diffie–Hellman with q = 23, α = 5, private keys 6 and 15: find the shared key.
? [w] Why is plain Diffie–Hellman vulnerable to a man-in-the-middle attack?

@3 Integrity, authentication and access control
! Hash functions and MAC :: properties of cryptographic hash; MD5, SHA-1, SHA-256; collision; MAC and HMAC; password hashing and salting
? [w] What properties must a cryptographic hash function have?
? [w] Differentiate hashing and encryption.
? [w] What is salting and why is it used for passwords?
! Digital signature and PKI :: signing and verifying; digital certificate; certificate authority; X.509; SSL/TLS handshake; HTTPS
? [w] Explain how a digital signature provides authentication, integrity and non-repudiation.
? [w] What is a digital certificate? What is the role of a certificate authority?
? [w] Explain the SSL/TLS handshake in simple steps.
! Authentication methods :: passwords and policies; multi-factor authentication; biometrics (FAR, FRR); tokens and OTP; single sign-on; Kerberos
? [w] What is multi-factor authentication? Give the three factor types.
? [w] Differentiate FAR and FRR in biometric systems.
? [w] Explain how Kerberos works.
+ Access control models :: DAC, MAC, RBAC, ABAC; principle of least privilege; separation of duties
? [w] Differentiate DAC, MAC and RBAC.
? [w] What is the principle of least privilege?

@4 Network and system security
! Firewalls, IDS and IPS :: packet filter, stateful, application-level/proxy firewall; DMZ; IDS vs IPS; signature vs anomaly detection; honeypot
> learn:net/network-security-basics
? [w] Differentiate IDS and IPS.
? [w] Differentiate signature-based and anomaly-based intrusion detection.
? [w] What is a DMZ? Why is it used?
! VPN and IPsec :: VPN types; tunnelling; IPsec AH vs ESP; transport vs tunnel mode
? [w] Differentiate IPsec AH and ESP.
? [w] Differentiate transport mode and tunnel mode.
+ Wireless security :: WEP, WPA, WPA2, WPA3; rogue access point; evil twin
? [w] Why is WEP considered insecure? Compare WPA2 and WPA3.
+ System and software security :: buffer overflow; zero-day; patch management; secure coding; backup (3-2-1 rule)
? [w] What is a buffer overflow attack? How can it be prevented?
? [w] What is a zero-day vulnerability?
~ Cyber law, forensics and emerging topics :: Bangladesh ICT Act 2006 and later cyber security laws (check the law currently in force); digital forensics; blockchain basics; cloud security
? [w] What is digital forensics? Describe its main steps.
? [w] How does blockchain ensure the integrity of records?
? [v] Which cyber security law is currently in force in Bangladesh, and what does it cover?
