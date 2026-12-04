/* Socket Communication & Virtual Machine deck data. T(bn, en). Numbers from the lecture; htons byte swap checked by script (5000 = 0x1388 → 0x8813 = 34835). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');
const TF = [T('সত্য', 'True'), T('মিথ্যা', 'False')];

window.Q = {
  ident:  { src: EX, a: 1, q: T('Socket কী দিয়ে চেনা যায়?', 'A socket is identified by:'),
            opts: [T('শুধু process ID', 'Process ID only'), T('IP address + port number', 'IP address concatenated with a port number'), T('শুধু MAC address', 'MAC address only'), T('File name ও inode', 'File name and inode')],
            s: T('Socket = <b>IP + port</b>; একটি connection = এক জোড়া socket।', 'Socket = <b>IP + port</b>; a connection = a pair of sockets.') },
  accept: { src: EX, a: 2, q: T('Server-এর কোন call client আসা পর্যন্ত <b>block</b> করে আর নতুন socket ফেরত দেয়?', 'Which server call <b>blocks</b> until a client connects and returns a new socket?'),
            opts: ['bind()', 'listen()', 'accept()', 'connect()'], s: T('<b>accept()</b>; listening socket অন্য client-এর জন্য খোলা থাকে।', '<b>accept()</b>; the listening socket stays open for others.') },
  udp:    { src: PR, a: 1, q: T('কোন socket type UDP ব্যবহার করে?', 'Which socket type uses UDP?'),
            opts: ['SOCK_STREAM', 'SOCK_DGRAM', 'SOCK_SEQPACKET', 'AF_UNIX'], s: T('<b>SOCK_DGRAM</b>: connectionless datagram।', '<b>SOCK_DGRAM</b>: connectionless datagrams.') },
  marsh:  { src: PR, a: 1, q: T('RPC-তে parameter-কে machine-independent রূপে নেওয়ার নাম?', 'In RPC, converting parameters to a machine-independent form is called:'),
            opts: ['Binding', T('Marshalling (XDR দিয়ে)', 'Marshalling (using XDR)'), 'Multiplexing', 'Paging'], s: T('<b>Marshalling</b>, XDR format-এ।', '<b>Marshalling</b>, into XDR.') },
  type2:  { src: EX, a: 2, q: T('কোনটি <b>type 2</b> (hosted) hypervisor?', 'Which is a <b>type 2</b> (hosted) hypervisor?'),
            opts: ['VMware ESXi', 'Xen', 'Oracle VirtualBox', 'Microsoft Hyper-V'], s: T('<b>VirtualBox</b> host OS-এর ওপর application; বাকিগুলো type 1।', '<b>VirtualBox</b> runs as an app on a host OS; the others are type 1.') },
  para:   { src: PR, a: 2, q: T('Guest OS পরিবর্তন করে hypercall দিয়ে সরাসরি hypervisor ডাকে:', 'A guest OS modified to call the hypervisor through hypercalls uses:'),
            opts: ['Emulation', 'Binary translation', 'Paravirtualisation', 'Containers'], s: T('<b>Paravirtualisation</b> (Xen)।', '<b>Paravirtualisation</b> (Xen).') },
  cont:   { src: EX, a: 1, q: T('Container (Docker) আর VM-এর মূল পার্থক্য: container…', 'The main difference between a container and a VM: a container…'),
            opts: [T('নিজের guest kernel চালায়', 'runs its own guest kernel'), T('host OS-এর kernel ভাগ করে', 'shares the host OS kernel'), T('type 1 hypervisor লাগে', 'needs a type 1 hypervisor'), T('অন্য CPU emulate করে', 'emulates a different CPU')],
            s: T('<b>Shared host kernel</b> → হালকা, দ্রুত, কিন্তু দুর্বল isolation।', '<b>Shared host kernel</b> → light and fast, weaker isolation.') },
  popf:   { src: PR, a: 1, q: T('পুরনো x86-এ শুধু trap-and-emulate চলত না কারণ:', 'Old x86 CPUs could not use pure trap-and-emulate because:'),
            opts: [T('User mode ছিল না', 'They had no user mode'), T('কিছু sensitive instruction (popf) user mode-এ trap না করে ভিন্ন আচরণ করত', 'Some sensitive instructions (popf) behaved differently in user mode without trapping'), T('Virtual memory ছিল না', 'They lacked virtual memory'), T('একাধিক process চালাতে পারত না', 'They could run only one process')],
            s: T('তাই VMware-এর <b>binary translation</b>।', 'Hence VMware’s <b>binary translation</b>.') },
  type0:  { src: PR, a: 0, q: T('IBM LPAR ও Oracle LDOM কোন ধরনের hypervisor?', 'IBM LPARs and Oracle LDOMs are which kind?'),
            opts: [T('Type 0 (firmware/hardware)', 'Type 0 (firmware/hardware)'), 'Type 1', 'Type 2', T('Programming-environment VM', 'Programming-environment VM')], s: T('<b>Type 0</b>', '<b>Type 0</b>') },
  bindc:  { src: EX, a: 1, q: T('TCP-তে client-কে সাধারণত connect()-এর আগে bind() করতেই হয়।', 'In TCP the client normally has to call bind() before connect().'),
            opts: TF, s: T('<b>মিথ্যা</b>: connect()-এর সময় OS ephemeral port দেয়।', '<b>False</b>: the OS assigns an ephemeral port during connect().') },
  udprel: { src: PR, a: 1, q: T('UDP socket ক্রম ও নির্ভরযোগ্য delivery নিশ্চিত করে।', 'UDP sockets guarantee in-order, reliable delivery.'),
            opts: TF, s: T('<b>মিথ্যা</b>: হারাতে বা ক্রম বদলাতে পারে।', '<b>False</b>: datagrams may be lost or reordered.') },
  fdrw:   { src: PR, a: 0, q: T('UNIX-এ socket descriptor-এ file-এর মতো read()/write() চলে।', 'In UNIX, read() and write() work on a socket descriptor like a file.'),
            opts: TF, s: T('<b>সত্য</b>: socket আরেকটি file descriptor।', '<b>True</b>: a socket is just another file descriptor.') },
  jvm:    { src: PR, a: 0, q: T('JVM একটি programming-environment virtual machine।', 'The JVM is a programming-environment virtual machine.'),
            opts: TF, s: T('<b>সত্য</b>: bytecode চালায়, hardware নয়।', '<b>True</b>: it runs bytecode, not a hardware VM.') },
  wk:     { src: EX, a: 1024, q: T('কোন সংখ্যার নিচের port-গুলো well-known?', 'Ports below which number are well known?'),
            s: T('<b>1024</b>; client পায় 1024-এর বেশি ephemeral port।', '<b>1024</b>; clients get ephemeral ports above 1024.') },
  http:   { src: PR, a: 80, q: T('HTTP server কোন well-known port-এ শোনে?', 'Which well-known port does an HTTP server listen on?'), s: '<b>80</b>' },
  https:  { src: PR, a: 443, q: T('HTTPS-এর port?', 'The HTTPS port?'), s: '<b>443</b>' },
  ssh:    { src: PR, a: 22, q: T('SSH-এর port?', 'The SSH port?'), s: T('<b>22</b> (FTP 21, Telnet 23, SMTP 25)', '<b>22</b> (FTP 21, Telnet 23, SMTP 25)') },
  dns:    { src: PR, a: 53, q: T('DNS-এর port?', 'The DNS port?'), s: '<b>53</b>' },
  maxp:   { src: PR, a: 65535, q: T('Port number 16 bit। সবচেয়ে বড় port কত?', 'Port numbers are 16 bits. The largest port?'), s: T('2¹⁶ − 1 = <b>65535</b>', '2¹⁶ − 1 = <b>65535</b>') },
  pre:    { src: EX, a: 3, q: T('Server accept()-এর আগে কয়টি socket system call করে?', 'How many socket system calls does the server make before accept()?'),
            s: T('socket, bind, listen → <b>3</b>', 'socket, bind, listen → <b>3</b>') },
  hs:     { src: PR, a: 3, q: T('connect() যে TCP handshake শুরু করে তাতে কয়টি ধাপ (way)?', 'The TCP handshake started by connect() is how many-way?'), s: T('<b>3</b>-way handshake', '<b>3</b>-way handshake') },
  nb:     { src: EX, a: 17, q: T('Server write(cfd, "Hello from server", 17) সফল হলে কত ফেরত দেয়?', 'On success, what does write(cfd, "Hello from server", 17) return?'), s: T('লেখা byte: <b>17</b>', 'Bytes written: <b>17</b>') },
  swap:   { src: EX, a: 34835, q: T('x86 server htons() ভুলে addr.sin_port = 5000 লিখল। আসলে কোন port-এ শুনবে?', 'An x86 server forgets htons() and sets sin_port = 5000. Which port does it really listen on?'),
            h: T('5000 = 0x1388; byte দুটি উল্টাও', '5000 = 0x1388; swap the two bytes'), s: T('0x8813 = <b>34835</b>', '0x8813 = <b>34835</b>') },
  vm370:  { src: PR, a: 1972, q: T('IBM VM/370 কোন সালে?', 'In which year did IBM VM/370 appear?'), s: '<b>1972</b>' }
};

window.L = [
  { ic: '⇄', t: T('Socket কী', 'What a socket is'), term: 'IP + port',
    learn: [T('Socket = যোগাযোগের endpoint = IP + port; connection = এক জোড়া socket।', 'Socket = endpoint = IP + port; a connection = a pair of sockets.'),
            T('Well-known port < 1024 (HTTP 80, HTTPS 443, SSH 22); client পায় > 1024।', 'Well-known ports < 1024 (HTTP 80, HTTPS 443, SSH 22); clients get > 1024.'),
            T('Stream (TCP) connection-oriented; datagram (UDP) connectionless।', 'Stream (TCP) is connection-oriented; datagram (UDP) is connectionless.')],
    f: '146.86.5.20:1625 ↔ 161.25.19.8:80', qs: ['ident', 'udp', 'udprel', 'wk', 'http', 'https', 'ssh', 'dns', 'maxp'] },
  { ic: '⚙', t: T('System-call ক্রম', 'The call sequence'), term: 'accept()',
    learn: [T('Server: socket → bind → listen → accept → read/write → close।', 'Server: socket → bind → listen → accept → read/write → close.'),
            T('Client: socket → connect → write/read → close; accept() নতুন socket দেয়।', 'Client: socket → connect → write/read → close; accept() returns a new socket.')],
    f: 'htons(5000) → network byte order',
    ex: { q: T('htons() ছাড়া 5000', '5000 without htons()'), steps: [T('5000 = 0x1388', '5000 = 0x1388'), T('little-endian-এ byte উল্টে যায় → 0x8813', 'little-endian swaps the bytes → 0x8813'), T('= <b>34835</b>', '= <b>34835</b>')] },
    qs: ['accept', 'bindc', 'fdrw', 'pre', 'hs', 'nb', 'swap'] },
  { ic: '☎', t: 'RPC', term: 'Stub · XDR',
    learn: [T('Socket low-level: শুধু byte; RPC remote procedure-কে local-এর মতো ডাকে।', 'Sockets are low-level bytes; RPC makes a remote call look local.'),
            T('Stub marshal করে (XDR); binding: fixed port বা matchmaker; লক্ষ্য exactly once।', 'Stubs marshal (XDR); binding: fixed port or matchmaker; aim for exactly once.')],
    f: 'call → stub → XDR → network → stub → proc', qs: ['marsh'] },
  { ic: '▣', t: T('Virtual machine', 'Virtual machines'), term: 'Host · VMM · guest',
    learn: [T('Hardware-কে কয়েকটি execution environment-এ ভাগ; প্রত্যেকে ভাবে তার নিজের computer।', 'Hardware abstracted into several environments, each thinking it has its own computer.'),
            T('Type 0 firmware, type 1 bare metal (ESXi, Xen, Hyper-V, KVM), type 2 hosted (VirtualBox)।', 'Type 0 firmware, type 1 bare metal (ESXi, Xen, Hyper-V, KVM), type 2 hosted (VirtualBox).')],
    f: 'hardware → VMM → guests', qs: ['type2', 'type0', 'para', 'cont', 'jvm', 'vm370'] },
  { ic: '↯', t: T('Guest kernel চালানো', 'Running a guest kernel'), term: 'Trap-and-emulate',
    learn: [T('Guest kernel আসলে real user mode-এ; privileged instruction → trap → VMM emulate করে।', 'The guest kernel runs in real user mode; a privileged instruction traps and the VMM emulates it.'),
            T('Trap না করা instruction → binary translation; আধুনিক CPU: VT-x, AMD-V, EPT।', 'Non-trapping ones → binary translation; modern CPUs: VT-x, AMD-V, EPT.')],
    f: 'trap → emulate → return', qs: ['popf'] }
];

window.SETS = {
  sock: { opts: [['s', 'Stream (TCP)'], ['d', 'Datagram (UDP)']],
    items: [
      [T('Web browsing', 'Web browsing'), 's', T('নির্ভরযোগ্য, ক্রমানুসার', 'Reliable, ordered')],
      ['DNS lookup', 'd', T('ছোট, দ্রুত প্রশ্ন-উত্তর', 'Short, fast query/reply')],
      ['SSH', 's', T('Connection-oriented session', 'A connection-oriented session')],
      ['VoIP call', 'd', T('দেরির চেয়ে হারানো ভালো', 'Better lost than late')],
      [T('File transfer', 'File transfer'), 's', T('একটি byte-ও হারানো চলবে না', 'No byte may be lost')]
    ] },
  hyp: { opts: [['0', 'Type 0'], ['1', 'Type 1'], ['2', 'Type 2']],
    items: [
      ['VMware ESXi', '1', T('Bare metal', 'Bare metal')],
      ['Oracle VirtualBox', '2', T('Host OS-এর ওপর app', 'An app on a host OS')],
      ['IBM LPAR', '0', T('Firmware feature', 'A firmware feature')],
      ['Microsoft Hyper-V', '1', T('Bare metal (Windows Server-এ built-in)', 'Bare metal (built into Windows Server)')],
      ['VMware Workstation', '2', T('Hosted, desktop-এ', 'Hosted, on desktops')]
    ] }
};

/* Socket call sequencer on #seqr. Order rules tested in node: the lecture order completes; connect before listen, listen before bind, read before write are rejected. */
window.WIDGETS = M => {
  const box = M.$('#seqr'); if (!box) return;
  const T = M.T;
  const MODES = {
    tcp: [['s_socket', 'S', 'socket()', [], 'lfd = socket(AF_INET, SOCK_STREAM, 0) = 3'],
          ['s_bind', 'S', 'bind()', ['s_socket'], 'bind(3, 0.0.0.0:5000) = 0'],
          ['s_listen', 'S', 'listen()', ['s_bind'], 'listen(3, 5) = 0   // passive, backlog 5'],
          ['s_accept', 'S', 'accept()', ['s_listen'], 'accept(3) …'],
          ['c_socket', 'C', 'socket()', [], 'fd = socket(AF_INET, SOCK_STREAM, 0) = 3'],
          ['c_connect', 'C', 'connect()', ['c_socket', 's_listen'], 'connect(3, 127.0.0.1:5000) = 0   // 3-way handshake'],
          ['c_write', 'C', 'write()', ['c_connect'], 'write(3, "Hello from client", 17) = 17'],
          ['s_read', 'S', 'read()', ['s_accept', 'c_connect', 'c_write'], 'read(4, buf, 99) = 17   → server got: Hello from client'],
          ['s_write', 'S', 'write()', ['s_read'], 'write(4, "Hello from server", 17) = 17'],
          ['c_read', 'C', 'read()', ['s_write'], 'read(3, buf, 99) = 17   → client got: Hello from server'],
          ['s_close', 'S', 'close()', ['s_write'], 'close(4); close(3)'],
          ['c_close', 'C', 'close()', ['c_read'], 'close(3)']],
    udp: [['s_socket', 'S', 'socket()', [], 'sfd = socket(AF_INET, SOCK_DGRAM, 0) = 3'],
          ['s_bind', 'S', 'bind()', ['s_socket'], 'bind(3, 0.0.0.0:5000) = 0'],
          ['c_socket', 'C', 'socket()', [], 'fd = socket(AF_INET, SOCK_DGRAM, 0) = 3'],
          ['c_sendto', 'C', 'sendto()', ['c_socket', 's_bind'], 'sendto(3, "hi", 2, 127.0.0.1:5000) = 2'],
          ['s_recvfrom', 'S', 'recvfrom()', ['s_bind', 'c_sendto'], 'recvfrom(3, buf, 99) = 2   // + sender address'],
          ['s_sendto', 'S', 'sendto()', ['s_recvfrom'], 'sendto(3, "ok", 2, client) = 2'],
          ['c_recvfrom', 'C', 'recvfrom()', ['s_sendto'], 'recvfrom(3, buf, 99) = 2'],
          ['s_close', 'S', 'close()', ['s_sendto'], 'close(3)'],
          ['c_close', 'C', 'close()', ['c_recvfrom'], 'close(3)']]
  };
  const WHY = {
    s_bind: T('আগে socket() চাই', 'socket() must come first'), s_listen: T('আগে bind() করে port দাও', 'bind() a port first'), s_accept: T('আগে listen() চাই', 'listen() first'),
    c_connect: T('connect: Connection refused — server এখনো listen করছে না', 'connect: Connection refused — the server is not listening yet'), c_sendto: T('আগে socket(); server bind না করলে datagram হারায়', 'socket() first; without a bound server the datagram is lost'),
    s_read: T('read() block করবে: connection/accept বা data এখনো নেই', 'read() would block: no accepted connection or data yet'), s_recvfrom: T('recvfrom() block করবে: data নেই', 'recvfrom() would block: no data yet'),
    c_write: T('আগে connect()', 'connect() first'), s_write: T('আগে request পড়ো', 'read the request first'), s_sendto: T('আগে request পড়ো', 'read the request first'),
    c_read: T('read() block করবে: reply আসেনি', 'read() would block: no reply yet'), c_recvfrom: T('reply আসেনি', 'no reply yet')
  };
  let mode = 'tcp', done = new Set(), log = [];
  const A = () => Object.fromEntries(MODES[mode].map(a => [a[0], a]));
  const side = (s, title) => `<div class="side"><h3>${title}</h3><div class="calls">${MODES[mode].filter(a => a[1] === s).map(a => `<button data-c="${a[0]}" class="${done.has(a[0]) ? 'done' : ''}">${a[2]}</button>`).join('')}</div>
      <p class="st">${s === 'S' ? (done.has('s_accept') && !done.has('c_connect') ? T('accept()-এ block হয়ে অপেক্ষা…', 'blocked in accept(), waiting…') : '') : ''}</p></div>`;
  const draw = () => {
    const all = done.size === MODES[mode].length;
    box.innerHTML = `
      <div style="grid-column:1/-1" class="row"><button class="sm ${mode === 'tcp' ? 'on' : ''}" data-m="tcp">TCP (SOCK_STREAM)</button><button class="sm ${mode === 'udp' ? 'on' : ''}" data-m="udp">UDP (SOCK_DGRAM)</button><button class="sm" data-m="reset">${T('রিসেট', 'Reset')}</button>
        <span class="mut" style="align-self:center">${T('সঠিক ক্রমে call চাপো; ভুল হলে কারণ দেখাবে।', 'Tap calls in a valid order; a wrong one explains why.')}</span></div>
      ${side('S', T('Server (port 5000)', 'Server (port 5000)'))}
      ${side('C', T('Client', 'Client'))}
      <div class="log">${log.join('\n') || '<span class="s">// strace-style log</span>'}${all ? '\n<span class="s">✓ ' + T('সম্পূর্ণ', 'complete') + '</span>' : ''}</div>`;
  };
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-m]');
    if (m) { if (m.dataset.m !== 'reset') mode = m.dataset.m; done = new Set(); log = []; draw(); return; }
    const b = e.target.closest('[data-c]'); if (!b) return;
    const id = b.dataset.c, a = A()[id]; if (done.has(id)) return;
    const miss = a[3].filter(r => !done.has(r));
    if (miss.length) { M.shake(b); M.toast(WHY[id] || T('আগের ধাপ বাকি', 'An earlier step is missing')); log.push('<span class="w">✗ ' + (a[1] === 'S' ? 'server ' : 'client ') + a[2] + ' — ' + (WHY[id] || '') + '</span>'); draw(); return; }
    done.add(id); log.push((a[1] === 'S' ? '<span class="s">S</span> ' : 'C ') + a[4]);
    if (mode === 'tcp' && (id === 'c_connect' && done.has('s_accept') || id === 's_accept' && done.has('c_connect'))) log.push('<span class="s">S</span> accept(3) returns NEW socket cfd = 4');
    draw();
    if (done.size === MODES[mode].length) M.confetti(40);
  });
  draw();
};
