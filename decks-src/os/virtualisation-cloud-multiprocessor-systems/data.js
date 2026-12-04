/* Virtualisation, cloud & multiprocessor deck data. T(bn, en). Numbers verified by script (scratchpad/virt_check.js). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  type1:  { src: EX, a: 2, q: T('কোনটি Type 1 (bare-metal) hypervisor?', 'Which of these is a Type 1 (bare-metal) hypervisor?'),
            opts: [T('Oracle VirtualBox', 'Oracle VirtualBox'), T('VMware Workstation', 'VMware Workstation'), T('VMware ESXi', 'VMware ESXi'), T('Parallels Desktop', 'Parallels Desktop')],
            h: T('কোনটি সরাসরি hardware-এ install হয়?', 'Which one installs straight onto the hardware?'),
            s: T('<b>ESXi</b> সরাসরি hardware-এ চলে; বাকি তিনটি host OS-এর উপর app (Type 2)।', '<b>ESXi</b> runs on the hardware; the other three are apps on a host OS (Type 2).') },
  gmail:  { src: EX, a: 2, q: T('Gmail ও Microsoft 365 কোন cloud service model?', 'Gmail and Microsoft 365 are which cloud service model?'),
            opts: [T('IaaS', 'IaaS'), T('PaaS', 'PaaS'), T('SaaS', 'SaaS'), T('NaaS', 'NaaS')],
            s: T('User শুধু তৈরি application ব্যবহার করে → <b>SaaS</b>', 'The user only uses a finished application → <b>SaaS</b>') },
  para:   { src: PR, a: 1, q: T('Paravirtualisation-এ…', 'In paravirtualisation…'),
            opts: [T('guest OS অপরিবর্তিত চলে', 'the guest OS runs unmodified'), T('guest OS বদলে hypervisor-কে hypercall করে', 'the guest OS is modified to make hypercalls'), T('প্রতিটি instruction অন্য ISA-র জন্য interpret হয়', 'every instruction is interpreted for another ISA'), T('hypervisor লাগে না', 'no hypervisor is needed')],
            s: T('Guest kernel বদলানো হয় (যেমন মূল Xen) → <b>hypercall</b>। অন্য ISA interpret করা হলো emulation।', 'The guest kernel is changed (e.g. original Xen) → <b>hypercalls</b>. Interpreting another ISA is emulation.') },
  cont:   { src: PR, a: 1, q: T('Container আর VM-এর মূল পার্থক্য: container…', 'The main difference: a container…'),
            opts: [T('নিজের kernel রাখে', 'has its own kernel'), T('host OS-এর kernel ভাগ করে', 'shares the host OS kernel'), T('hardware virtualisation লাগে', 'needs hardware virtualisation support'), T('CPU সীমিত করতে পারে না', 'cannot limit CPU use')],
            s: T('Container = একই kernel-এ আলাদা process group (namespaces + cgroups)। cgroups CPU সীমিত করে।', 'A container = an isolated process group on one shared kernel (namespaces + cgroups). cgroups do limit CPU.') },
  amp:    { src: EX, a: 1, q: T('Asymmetric multiprocessing (AMP)-এ…', 'In asymmetric multiprocessing (AMP)…'),
            opts: [T('সব CPU OS চালায় ও নিজে schedule করে', 'all CPUs run the OS and self-schedule'), T('একটি master CPU OS চালায় ও বাকিদের কাজ দেয়', 'one master CPU runs the OS and assigns work'), T('CPU-গুলোর shared memory নেই', 'the CPUs share no memory'), T('প্রতিটি CPU network-এ আলাদা OS চালায়', 'each CPU runs a different OS over a network')],
            s: T('AMP = master–slave। সব peer হলে SMP; shared memory নেই = multicomputer; আলাদা OS network-এ = distributed।', 'AMP = master–slave. All peers is SMP; no shared memory is a multicomputer; different OSs over a network is a distributed system.') },
  mcomp:  { src: EX, a: 1, q: T('Multicomputer, multiprocessor থেকে মূলত কোথায় আলাদা?', 'A multicomputer differs from a multiprocessor mainly because…'),
            opts: [T('CPU-গুলো একটি physical memory ভাগ করে', 'CPUs share one physical memory'), T('প্রতিটি node-এর নিজস্ব memory, message passing-এ যোগাযোগ', 'each node has private memory; nodes pass messages'), T('একটিই CPU থাকে', 'there is only one CPU'), T('node-গুলো আলাদা দেশে থাকতে হয়', 'nodes must be in different countries')],
            s: T('Multiprocessor = <b>shared</b> memory; multicomputer = <b>private</b> memory + দ্রুত interconnect-এ message।', 'Multiprocessor = <b>shared</b> memory; multicomputer = <b>private</b> memory + messages over a fast interconnect.') },
  gpu:    { src: PR, a: 1, q: T('Flynn অনুযায়ী, এক instruction অনেক data-তে চালানো GPU হলো…', "By Flynn's taxonomy, a GPU running one instruction over many data items is…"),
            opts: [T('SISD', 'SISD'), T('SIMD', 'SIMD'), T('MISD', 'MISD'), T('MIMD', 'MIMD')],
            s: T('<b>SIMD</b> (GPU-কে প্রায়ই SIMT বলে)। Multicore CPU হলো MIMD।', '<b>SIMD</b> (GPUs are often called SIMT). A multicore CPU is MIMD.') },
  popek:  { src: EX, a: 1, q: T('Popek–Goldberg: trap-and-emulate দিয়ে দক্ষভাবে virtualise করা যায় যদি…', 'Popek–Goldberg: a machine can be virtualised efficiently by trap-and-emulate if…'),
            opts: [T('অন্তত দুটি core থাকে', 'it has at least two cores'), T('sensitive instruction-গুলো privileged instruction-এর উপসেট', 'its sensitive instructions are a subset of its privileged instructions'), T('paging সমর্থন করে', 'it supports paging'), T('OS open source', 'its OS is open source')],
            h: T('কোন instruction user mode-এ trap করবে?', 'Which instructions must trap in user mode?'),
            s: T('তাহলে প্রতিটি sensitive instruction trap করে, VMM emulate করে। পুরোনো x86-এ POPF trap করত না।', 'Then every sensitive instruction traps and the VMM emulates it. Classic x86 broke this (POPF did not trap).') },
  balloon:{ src: PR, a: 1, q: T('Hypervisor-এ memory ballooning কী করে?', 'What does memory ballooning do?'),
            opts: [T('guest-এর RAM দ্বিগুণ করে', "doubles the guest's RAM"), T('guest-এর ভেতরের driver page নিয়ে নেয়, guest memory ছাড়ে, hypervisor তা অন্য VM-কে দেয়', 'a driver inside the guest grabs pages so the guest releases memory the hypervisor can give to other VMs'), T('hypervisor-এর code compress করে', "compresses the hypervisor's code"), T('VM-কে অন্য host-এ সরায়', 'moves a VM to another host')],
            s: T('Balloon "ফুলে" guest page আটকে রাখে; guest কম দরকারি page ছেড়ে দেয়। VM সরানো হলো live migration।', 'The balloon inflates, pinning guest pages; the guest gives up its least-needed pages. Moving a VM is live migration.') },
  amd8:   { src: EX, a: 1, q: T('25% serial program, 8 core। Amdahl speed-up কত?', 'A program is 25% serial. Amdahl speed-up on 8 cores?'),
            opts: [T('1.28', '1.28'), T('2.909', '2.909'), T('3.2', '3.2'), T('4', '4')],
            h: T('1 / (S + (1−S)/N)', '1 / (S + (1−S)/N)'),
            s: T('1 / (0.25 + 0.75/8) = 1 / 0.34375 = <b>2.909</b>। (1.28 আসে S-এর জায়গায় parallel অংশ বসালে।)', '1 / (0.25 + 0.75/8) = 1 / 0.34375 = <b>2.909</b>. (1.28 comes from using the parallel part as S.)') },
  amdmax: { src: EX, a: 4, q: T('25% serial program-এ অসীম core দিলে সর্বোচ্চ speed-up কত?', 'A program is 25% serial. Maximum speed-up with unlimited cores?'),
            h: T('N → ∞ হলে speed-up → 1/S', 'As N → ∞, speed-up → 1/S'), s: T('1 / 0.25 = <b>4</b>', '1 / 0.25 = <b>4</b>') },
  amd16:  { src: EX, a: 6.4, q: T('10% serial program, 16 core। Speed-up কত?', 'A program is 10% serial. Speed-up on 16 cores?'),
            s: T('1 / (0.1 + 0.9/16) = 1 / 0.15625 = <b>6.4</b>', '1 / (0.1 + 0.9/16) = 1 / 0.15625 = <b>6.4</b>') },
  eff16:  { src: PR, a: 40, q: T('আগের প্রশ্নে (10% serial, 16 core) efficiency কত শতাংশ?', 'Same program (10% serial, 16 cores): efficiency in percent?'),
            h: T('Efficiency = speed-up / N', 'Efficiency = speed-up / N'), s: T('6.4 / 16 = 0.40 = <b>40</b>%', '6.4 / 16 = 0.40 = <b>40</b>%') },
  amd20:  { src: PR, a: 2.5, q: T('20% serial program, 4 core। Speed-up কত?', 'A program is 20% serial. Speed-up on 4 cores?'),
            s: T('1 / (0.2 + 0.8/4) = 1 / 0.4 = <b>2.5</b>', '1 / (0.2 + 0.8/4) = 1 / 0.4 = <b>2.5</b>') },
  cores3: { src: PR, a: 9, q: T('25% serial program-এ 3× speed-up পেতে ন্যূনতম কত core?', 'A program is 25% serial. Fewest cores for a 3× speed-up?'),
            h: T('0.25 + 0.75/N = 1/3', '0.25 + 0.75/N = 1/3'), s: T('0.75/N = 1/12 → N = <b>9</b>', '0.75/N = 1/12 → N = <b>9</b>') },
  hosts:  { src: EX, a: 3, q: T('20 টি server, প্রতিটি গড়ে 10% ব্যস্ত। প্রতি host সর্বোচ্চ 70% চললে consolidation-এর পর কয়টি host?', '20 servers each run at 10%. Hosts needed after consolidation at no more than 70% each?'),
            h: T('মোট load ÷ 0.7, তারপর উপরের দিকে round', 'Total load ÷ 0.7, then round up'), s: T('20 × 0.1 = 2.0; ⌈2.0 / 0.7⌉ = ⌈2.86⌉ = <b>3</b>', '20 × 0.1 = 2.0; ⌈2.0 / 0.7⌉ = ⌈2.86⌉ = <b>3</b>') },
  hosts7: { src: PR, a: 7, q: T('50 টি server, প্রতিটি গড়ে 8% ব্যস্ত। লক্ষ্য 60% utilisation। কয়টি host?', '50 servers each run at 8%. Target 60% per host. How many hosts?'),
            s: T('50 × 0.08 = 4.0; ⌈4.0 / 0.6⌉ = ⌈6.67⌉ = <b>7</b>', '50 × 0.08 = 4.0; ⌈4.0 / 0.6⌉ = ⌈6.67⌉ = <b>7</b>') },
  vms:    { src: EX, a: 15, q: T('64 GB host, hypervisor-এর জন্য 4 GB রাখা। overcommit ছাড়া কয়টি 4 GB VM?', 'A 64 GB host reserves 4 GB for the hypervisor. How many 4 GB VMs fit without overcommitment?'),
            s: T('(64 − 4) / 4 = <b>15</b>', '(64 − 4) / 4 = <b>15</b>') }
};

window.L = [
  { ic: '⧉', t: T('Virtualisation-এর ধারণা', 'The idea'), term: 'Hypervisor, Popek–Goldberg',
    learn: [T('Hypervisor (VMM) একটি hardware-কে অনেক আলাদা VM-এ ভাগ করে।', 'A hypervisor (VMM) splits one machine into many isolated VMs.'),
            T('কৌশল: full (trap-and-emulate, binary translation), para (hypercall), hardware-assisted (VT-x/AMD-V)।', 'Techniques: full (trap-and-emulate, binary translation), para (hypercalls), hardware-assisted (VT-x/AMD-V).')],
    f: 'sensitive ⊆ privileged', ex: { q: T('20 server × 10%, লক্ষ্য 70%', '20 servers × 10%, target 70%'), steps: [T('load = 2.0', 'load = 2.0'), T('⌈2.0 / 0.7⌉ = <b>3</b> host', '⌈2.0 / 0.7⌉ = <b>3</b> hosts')] },
    qs: ['popek', 'para', 'hosts'] },
  { ic: '▤', t: T('Hypervisor', 'Hypervisors'), term: 'Type 1 vs Type 2',
    learn: [T('Type 1 সরাসরি hardware-এ (ESXi, Hyper-V, Xen, KVM)।', 'Type 1 runs on the hardware (ESXi, Hyper-V, Xen, KVM).'),
            T('Type 2 host OS-এর উপর app (VirtualBox, VMware Workstation)।', 'Type 2 is an app on a host OS (VirtualBox, VMware Workstation).')],
    f: 'VMs = (RAM − reserved) / VM size', ex: { q: T('64 GB, 4 GB রাখা, 4 GB VM', '64 GB, 4 GB reserved, 4 GB VMs'), steps: [T('64 − 4 = 60', '64 − 4 = 60'), T('60 / 4 = <b>15</b>', '60 / 4 = <b>15</b>')] },
    qs: ['type1', 'balloon', 'vms'] },
  { ic: '☁', t: T('Container ও cloud', 'Containers & cloud'), term: 'IaaS · PaaS · SaaS',
    learn: [T('VM hardware virtualise করে; container OS virtualise করে, kernel ভাগ করে।', 'A VM virtualises hardware; a container virtualises the OS and shares the kernel.'),
            T('IaaS → PaaS → SaaS: provider ক্রমশ বেশি সামলায়।', 'IaaS → PaaS → SaaS: the provider manages more each step.')],
    f: 'namespaces (see) + cgroups (use)', qs: ['cont', 'gmail', 'hosts7'] },
  { ic: '⚙', t: T('Multiprocessor ও distributed', 'Multiprocessor & distributed'), term: 'SMP, NUMA, Flynn',
    learn: [T('SMP: সব CPU সমান; AMP: master OS চালায়।', 'SMP: all CPUs are peers; AMP: a master runs the OS.'),
            T('Shared memory = multiprocessor; private + message = multicomputer।', 'Shared memory = multiprocessor; private memory + messages = multicomputer.'),
            T('Flynn: SISD, SIMD, MISD, MIMD।', 'Flynn: SISD, SIMD, MISD, MIMD.')],
    f: 'ns · µs · ms', qs: ['amp', 'mcomp', 'gpu'] },
  { ic: '÷', t: T("Amdahl's law", "Amdahl's law"), term: 'Speed-up',
    learn: [T('S = serial অংশ। Speed-up কখনো 1/S বা N ছাড়ায় না।', 'S = serial fraction. Speed-up never exceeds 1/S or N.')],
    f: 'Speed-up = 1 / (S + (1 − S)/N)',
    ex: { q: T('25% serial, 8 core', '25% serial, 8 cores'), steps: [T('0.25 + 0.75/8 = 0.34375', '0.25 + 0.75/8 = 0.34375'), T('1 / 0.34375 = <b>2.909</b>', '1 / 0.34375 = <b>2.909</b>')] },
    qs: ['amd8', 'amdmax', 'amd16', 'eff16', 'amd20', 'cores3'] }
];

window.SETS = {
  technique: { opts: [['f', T('Full / BT', 'Full / BT')], ['p', T('Para', 'Para')], ['h', T('HW-assisted', 'HW-assisted')], ['e', T('Emulation', 'Emulation')]],
    items: [
      [T('IBM VM/370: privileged instruction trap করে, VMM emulate করে', 'IBM VM/370: privileged instructions trap, the VMM emulates'), 'f', T('Trap-and-emulate = full virtualisation', 'Trap-and-emulate = full virtualisation')],
      [T('মূল Xen: guest kernel বদলে hypercall', 'Original Xen: guest kernel changed to make hypercalls'), 'p', T('Guest বদলানো = paravirtualisation', 'Modified guest = paravirtualisation')],
      [T('KVM + VT-x: sensitive instruction-এ VM exit', 'KVM + VT-x: sensitive instructions cause VM exits'), 'h', T('CPU-র নতুন mode (VMX root/non-root)', 'A new CPU mode (VMX root / non-root)')],
      [T('x86 laptop-এ ARM program চালানো (QEMU TCG)', 'Running ARM code on an x86 laptop (QEMU TCG)'), 'e', T('ভিন্ন ISA → emulation', 'Different ISA → emulation')],
      [T('পুরোনো VMware: guest kernel code চলতে চলতে rewrite', 'Early VMware: rewrites guest kernel code on the fly'), 'f', T('Binary translation, guest অপরিবর্তিত', 'Binary translation; guest unmodified')]
    ] },
  vmct: { opts: [['v', T('VM', 'VM')], ['c', T('Container', 'Container')]],
    items: [
      [T('নিজের kernel আছে', 'Has its own kernel'), 'v', T('প্রতিটি VM-এ পুরো guest OS', 'Each VM boots a full guest OS')],
      [T('Millisecond থেকে কয়েক second-এ চালু হয়', 'Starts in milliseconds to seconds'), 'c', T('শুধু process চালু হয়, OS boot নয়', 'Just processes start; no OS boot')],
      [T('Linux host-এ Windows চালানো', 'Running Windows on a Linux host'), 'v', T('ভিন্ন kernel লাগে → VM', 'Needs a different kernel → VM')],
      [T('cgroups দিয়ে CPU ও memory সীমিত', 'CPU and memory limited by cgroups'), 'c', T('cgroups = কতটা ব্যবহার করবে; namespaces = কী দেখবে', 'cgroups = what it can use; namespaces = what it can see')],
      [T('Hardware সীমানায় সবচেয়ে শক্ত isolation', 'Strongest isolation, at a hardware boundary'), 'v', T('Kernel bug সব container-কে ছুঁতে পারে', 'A kernel bug can reach every container')]
    ] }
};

window.SORTS = {
  hyp: { bins: [['1', T('Type 1 (bare-metal)', 'Type 1 (bare-metal)')], ['2', T('Type 2 (hosted)', 'Type 2 (hosted)')]],
    cards: [
      ['VMware ESXi', '1', T('সরাসরি hardware-এ install হয়', 'Installs directly on the hardware')],
      ['Oracle VirtualBox', '2', T('Windows/Linux/macOS-এর উপর app', 'An app on Windows, Linux or macOS')],
      ['Microsoft Hyper-V', '1', T('Hardware-এর উপর; Windows নিজেই একটি parent partition', 'On the hardware; Windows itself runs in a parent partition')],
      ['VMware Workstation', '2', T('Desktop OS-এর উপর চলে', 'Runs on a desktop OS')],
      ['Xen', '1', T('Bare-metal; driver থাকে dom0-তে', 'Bare-metal; drivers live in dom0')],
      ['Parallels Desktop', '2', T('macOS-এর উপর app', 'An app on macOS')],
      ['KVM', '1', T('Linux kernel module, Linux-কে Type 1 বানায়', 'A Linux kernel module that turns Linux into a Type 1')],
      [T('QEMU (KVM ছাড়া)', 'QEMU (without KVM)'), '2', T('সাধারণ user-space app হিসেবে চলে', 'Runs as an ordinary user-space app')]
    ] },
  cloud: { bins: [['i', 'IaaS'], ['p', 'PaaS'], ['s', 'SaaS']],
    cards: [
      ['AWS EC2', 'i', T('VM পাও, OS নিজে সামলাও', 'You get a VM and manage its OS')],
      ['Gmail', 's', T('তৈরি application শুধু ব্যবহার', 'You just use a finished application')],
      ['Heroku', 'p', T('শুধু নিজের code deploy', 'You deploy only your own code')],
      ['Microsoft 365', 's', T('Office app সরাসরি ব্যবহার', 'You use the Office apps directly')],
      ['Google App Engine', 'p', T('Runtime provider-এর', 'The provider runs the runtime')],
      [T('Azure VMs', 'Azure VMs'), 'i', T('Virtual machine ভাড়া', 'Rented virtual machines')],
      ['Zoom', 's', T('তৈরি software', 'Finished software')],
      ['AWS Elastic Beanstalk', 'p', T('Code upload করো, platform বাকিটা সামলায়', 'Upload code; the platform handles the rest')],
      [T('DigitalOcean droplet', 'DigitalOcean droplet'), 'i', T('একটি VPS = IaaS', 'A VPS = IaaS')],
      ['Salesforce', 's', T('CRM application ভাড়া', 'A rented CRM application')]
    ] },
  arch: { bins: [['s', 'SMP'], ['a', 'AMP'], ['m', T('Multicomputer', 'Multicomputer')], ['d', T('Distributed', 'Distributed')]],
    cards: [
      [T('8-core laptop-এ Linux', 'Linux on an 8-core laptop'), 's', T('সব core peer, প্রত্যেকে kernel চালায়', 'All cores are peers; each runs the kernel')],
      [T('Beowulf cluster', 'Beowulf cluster'), 'm', T('প্রতিটি node-এর নিজস্ব memory, দ্রুত interconnect', 'Private memory per node; fast interconnect')],
      [T('World Wide Web ও DNS', 'The web and DNS'), 'd', T('সারা পৃথিবীর স্বাধীন computer', 'Independent computers worldwide')],
      [T('Phone SoC: application core + real-time core', 'Phone SoC: an application core plus a real-time core'), 'a', T('একটি core নিয়ন্ত্রণ করে, অন্যটি নির্দিষ্ট কাজ', 'One core controls; the other runs set jobs')],
      [T('Dual-socket Windows server', 'Dual-socket Windows server'), 's', T('Windows SMP OS', 'Windows is an SMP OS')],
      [T('InfiniBand-যুক্ত supercomputer', 'Supercomputer on InfiniBand'), 'm', T('µs latency-তে message passing', 'Message passing at µs latency')],
      [T('Email ও blockchain', 'Email and blockchain'), 'd', T('LAN/WAN-এ message, ms latency', 'Messages over LAN/WAN, ms latency')],
      [T('CPU-নিয়ন্ত্রিত GPU', 'A GPU controlled by a CPU'), 'a', T('CPU master, GPU কাজ পায়', 'The CPU is master; the GPU is handed work')]
    ] }
};

/* Amdahl's law explorer on #amdahl. Core formula tested against the lecture table (scratchpad/amdahl_widget_test.js). */
window.WIDGETS = M => {
  const box = M.$('#amdahl'); if (!box) return;
  const T = M.T;
  const SS = [5, 10, 20, 25, 50], NS = [1, 2, 4, 8, 16, 64, 1024], BARS = [1, 2, 4, 8, 16, 32, 64];
  const sp = (S, N) => 1 / (S + (1 - S) / N);
  const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
  const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
  let s = 25, n = 8;
  const chart = () => {
    const S = s / 100, lim = 1 / S, top = Math.max(lim, 2) * 1.12, W = 440, H = 250, x0 = 34, y0 = 214, bw = 44, gap = 14;
    const y = v => y0 - (v / top) * (y0 - 16);
    const bars = BARS.map((N, k) => {
      const v = sp(S, N), x = x0 + 10 + k * (bw + gap), on = N === n;
      return `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y0 - y(v)}" rx="6" fill="${on ? 'var(--hot)' : 'var(--primary)'}" opacity="${on ? 1 : .55}"/>
        <text x="${x + bw / 2}" y="${y(v) - 5}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${f1(v)}</text>
        <text x="${x + bw / 2}" y="${y0 + 18}" text-anchor="middle" font-size="13" fill="var(--mut)">${N}</text>`;
    }).join('');
    return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Speed-up against number of cores">
      <line x1="${x0}" y1="${y0}" x2="${W - 6}" y2="${y0}" stroke="var(--line-2)" stroke-width="2"/>
      <line x1="${x0}" y1="${y(lim)}" x2="${W - 6}" y2="${y(lim)}" stroke="var(--no)" stroke-width="2" stroke-dasharray="6 5"/>
      <text x="${W - 8}" y="${y(lim) - 6}" text-anchor="end" font-size="13" font-weight="800" fill="var(--no)">1/S = ${f1(lim)}</text>
      ${bars}
      <text x="${x0 + 200}" y="${H - 2}" text-anchor="middle" font-size="12" fill="var(--mut)">N (cores)</text>
    </svg>`;
  };
  const draw = () => {
    const S = s / 100, v = sp(S, n);
    box.innerHTML = `
      <div class="ctl">
        <span class="label"><i></i>${T('Serial অংশ S', 'Serial fraction S')}</span>
        <div class="row">${SS.map(x => `<button class="sm ${x === s ? 'on' : ''}" data-s="${x}">${x}%</button>`).join('')}</div>
        <span class="label"><i></i>${T('Core সংখ্যা N', 'Cores N')}</span>
        <div class="row">${NS.map(x => `<button class="sm ${x === n ? 'on' : ''}" data-n="${x}">${x}</button>`).join('')}</div>
        <div class="card"><span class="mut">Speed-up = 1 / (${f1(S * 100) / 100} + ${(1 - S).toFixed(2)}/${n})</span><div class="big">${f3(v)}×</div></div>
        <div class="kv">
          <div class="card"><span class="mut">${T('Efficiency', 'Efficiency')}</span><b>${f1(100 * v / n)}%</b></div>
          <div class="card"><span class="mut">${T('সীমা 1/S', 'Limit 1/S')}</span><b>${f1(1 / S)}×</b></div>
          <div class="card"><span class="mut">${T('সীমার কত %', '% of limit')}</span><b>${f1(100 * v * S)}%</b></div>
        </div>
      </div>
      <div class="card">${chart()}<p class="mut mini">${T('লাল দাগ = 1/S। Core যতই বাড়াও, bar এই দাগ ছাড়ায় না।', 'Red line = 1/S. However many cores you add, no bar crosses it.')}</p></div>`;
  };
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-s]'), b = e.target.closest('[data-n]');
    if (a) s = +a.dataset.s; else if (b) n = +b.dataset.n; else return;
    draw();
    if (n === 1024 && sp(s / 100, n) > 0.97 / (s / 100)) M.toast(T('প্রায় সীমায়: আরও core দিয়ে লাভ সামান্য', 'Almost at the limit: more cores barely help'));
  });
  draw();
};
