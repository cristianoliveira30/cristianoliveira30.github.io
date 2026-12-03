import type { Locale } from '@/i18n'

export type Tone = 'blue' | 'purple' | 'emerald'

export interface DiagramNode {
  id: string
  x: number
  y: number
  w: number
  h: number
  tone: Tone
  title: string
  sub: string[]
  /** Popover text, one per site language. */
  info: Record<Locale, string>
}

export interface DiagramEdge {
  from: string
  to: string
  /** Line coordinates (kept from the original hand-made diagrams). */
  d: [number, number, number, number]
  label?: string
  dashed?: boolean
}

export interface Diagram {
  /** viewBox height; width is always 1280. */
  height: number
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  footer: string
}

// Diagrams were drawn with a 150px title band; coordinates below are shifted up by it.
const shiftNodes = (list: DiagramNode[]) => list.map((node) => ({ ...node, y: node.y - 110 }))
const shiftEdges = (list: DiagramEdge[]) => list.map((edge): DiagramEdge => ({ ...edge, d: [edge.d[0], edge.d[1] - 110, edge.d[2], edge.d[3] - 110] }))

export const pereDiagram: Diagram = {
  height: 500,
  footer: 'Local only · Docker Compose · Terraform (AWS EC2, SSM) · pytest + GitHub Actions',
  nodes: shiftNodes([
    { id: 'flutter', x: 60, y: 220, w: 260, h: 120, tone: 'blue', title: 'Flutter client', sub: ['voice · chat · settings'], info: {
      pt: 'App Flutter que grava a voz, mostra o chat e envia tudo ao backend por WebSocket.',
      en: 'Flutter app that records voice, shows the chat and streams everything to the backend over WebSocket.',
      de: 'Flutter-App, die Sprache aufnimmt, den Chat anzeigt und alles per WebSocket ans Backend streamt.' } },
    { id: 'api', x: 430, y: 220, w: 320, h: 120, tone: 'blue', title: 'FastAPI backend', sub: ['WebSocket voice · REST', 'token auth · HTTPS'], info: {
      pt: 'Orquestrador: autentica por token, recebe o áudio e coordena transcrição, modelo, voz e memória.',
      en: 'The orchestrator: token auth, receives audio and coordinates transcription, model, voice and memory.',
      de: 'Der Orchestrator: Token-Auth, empfängt Audio und koordiniert Transkription, Modell, Stimme und Speicher.' } },
    { id: 'whisper', x: 900, y: 150, w: 320, h: 90, tone: 'purple', title: 'Whisper', sub: ['speech to text'], info: {
      pt: 'Transcreve a fala localmente, sem enviar áudio para a nuvem.',
      en: 'Transcribes speech locally; no audio is sent to the cloud.',
      de: 'Transkribiert Sprache lokal; kein Audio geht in die Cloud.' } },
    { id: 'ollama', x: 900, y: 290, w: 320, h: 90, tone: 'purple', title: 'Ollama LLM', sub: ['local models'], info: {
      pt: 'Modelos de linguagem rodando na própria máquina; responde e decide quais ferramentas usar.',
      en: 'Language models running on the machine itself; answers and decides which tools to use.',
      de: 'Sprachmodelle direkt auf dem Rechner; antworten und entscheiden, welche Tools genutzt werden.' } },
    { id: 'kokoro', x: 900, y: 430, w: 320, h: 90, tone: 'purple', title: 'Kokoro', sub: ['text to speech'], info: {
      pt: 'Transforma a resposta em voz natural, também localmente.',
      en: 'Turns the answer into natural speech, also locally.',
      de: 'Wandelt die Antwort in natürliche Sprache um, ebenfalls lokal.' } },
    { id: 'qdrant', x: 430, y: 470, w: 150, h: 100, tone: 'emerald', title: 'Qdrant', sub: ['vector memory'], info: {
      pt: 'Memória de longo prazo: guarda conversas como vetores para buscar contexto relevante.',
      en: 'Long-term memory: stores conversations as vectors to retrieve relevant context.',
      de: 'Langzeitgedächtnis: speichert Gespräche als Vektoren, um relevanten Kontext zu finden.' } },
    { id: 'sqlite', x: 600, y: 470, w: 150, h: 100, tone: 'emerald', title: 'SQLite', sub: ['state · alarms'], info: {
      pt: 'Estado simples e persistente: configurações, alarmes e lembretes.',
      en: 'Simple persistent state: settings, alarms and reminders.',
      de: 'Einfacher persistenter Zustand: Einstellungen, Wecker und Erinnerungen.' } },
    { id: 'agents', x: 60, y: 470, w: 300, h: 100, tone: 'blue', title: 'Agents + MCP tools', sub: ['confirm before executing'], info: {
      pt: 'Agentes executam ferramentas via MCP, sempre pedindo confirmação antes de agir.',
      en: 'Agents run tools through MCP and always ask for confirmation before acting.',
      de: 'Agenten führen Tools über MCP aus und fragen vor jeder Aktion nach Bestätigung.' } },
  ]),
  edges: shiftEdges([
    { from: 'flutter', to: 'api', d: [320, 280, 430, 280], label: 'audio · chat' },
    { from: 'api', to: 'whisper', d: [750, 255, 900, 195] },
    { from: 'api', to: 'ollama', d: [750, 285, 900, 335] },
    { from: 'api', to: 'kokoro', d: [750, 315, 900, 475] },
    { from: 'api', to: 'qdrant', d: [505, 340, 505, 470] },
    { from: 'api', to: 'sqlite', d: [675, 340, 675, 470] },
    { from: 'api', to: 'agents', d: [470, 340, 260, 470] },
  ]),
}

export const homelabDiagram: Diagram = {
  height: 540,
  footer: 'Termux · Cloudflare Tunnel · Tailscale · Prometheus + Grafana + Terraform · backups diários · deploy com dry-run',
  nodes: shiftNodes([
    { id: 'tunnel', x: 60, y: 150, w: 280, h: 100, tone: 'blue', title: 'Cloudflare Tunnel', sub: ['conexão de saída', 'sem porta aberta'], info: {
      pt: 'Liga o domínio ao celular por uma conexão de saída: nada é aberto no roteador.',
      en: 'Connects the domain to the phone through an outbound connection: nothing is opened on the router.',
      de: 'Verbindet die Domain über eine ausgehende Verbindung mit dem Handy: am Router wird nichts geöffnet.' } },
    { id: 'vpn', x: 60, y: 330, w: 280, h: 110, tone: 'blue', title: 'Tailscale', sub: ['VPN privada', 'SSH e Grafana fora de casa'], info: {
      pt: 'Acesso administrativo de qualquer lugar. O Grafana só abre por essa VPN (tailscale serve).',
      en: 'Administrative access from anywhere. Grafana is only reachable through this VPN (tailscale serve).',
      de: 'Administrativer Zugriff von überall. Grafana ist nur über dieses VPN erreichbar (tailscale serve).' } },
    { id: 'caddy', x: 470, y: 150, w: 310, h: 100, tone: 'blue', title: 'Caddy', sub: ['só em 127.0.0.1', 'log · banimento de IPs'], info: {
      pt: 'Proxy reverso que escuta só em loopback (o Android derruba sockets presos ao IP da VPN) e bloqueia IPs banidos.',
      en: 'Reverse proxy listening on loopback only (Android destroys sockets bound to the VPN address) and blocking banned IPs.',
      de: 'Reverse Proxy nur auf Loopback (Android zerstört an die VPN-Adresse gebundene Sockets), sperrt gebannte IPs.' } },
    { id: 'sites', x: 470, y: 330, w: 310, h: 110, tone: 'blue', title: '3 sites no celular', sub: ['2 Laravel · 1 Nuxt', 'MariaDB · PostgreSQL'], info: {
      pt: 'Dois sites Laravel (um com Vue e WebSocket em tempo real) e um Nuxt, com php-fpm, Node e dois bancos, em 3,8 GB de RAM.',
      en: 'Two Laravel sites (one with Vue and real-time WebSocket) and one Nuxt site, with php-fpm, Node and two databases, in 3.8 GB of RAM.',
      de: 'Zwei Laravel-Seiten (eine mit Vue und Echtzeit-WebSocket) und eine Nuxt-Seite, mit php-fpm, Node und zwei Datenbanken in 3,8 GB RAM.' } },
    { id: 'guards', x: 470, y: 510, w: 310, h: 110, tone: 'emerald', title: 'Vigias no celular', sub: ['reinício automático · backups', 'guarda de IPs · alertas de reserva'], info: {
      pt: 'Reiniciam banco e php-fpm se caírem (voltaram em 35 s num teste real), fazem backup diário e baniem IPs abusivos.',
      en: 'Restart the database and php-fpm if they fail (back in 35 s in a real test), run daily backups and ban abusive IPs.',
      de: 'Starten Datenbank und php-fpm bei Ausfall neu (im echten Test nach 35 s wieder da), sichern täglich und sperren missbräuchliche IPs.' } },
    { id: 'exporter', x: 900, y: 150, w: 320, h: 100, tone: 'purple', title: 'Exporter em Python', sub: ['só biblioteca padrão', 'RAM · bateria · disco · serviços'], info: {
      pt: 'Entrega ao Prometheus as métricas do aparelho, do Caddy e do túnel.',
      en: 'Feeds the phone, Caddy and tunnel metrics to Prometheus.',
      de: 'Liefert die Metriken von Handy, Caddy und Tunnel an Prometheus.' } },
    { id: 'grafana', x: 900, y: 330, w: 320, h: 110, tone: 'purple', title: 'Prometheus + Grafana', sub: ['Docker no PC · blackbox', 'painel e alertas via Terraform'], info: {
      pt: 'O blackbox acessa os sites como um visitante, então o monitor não depende do que ele monitora. Painel e alertas são código.',
      en: 'The blackbox probe visits the sites like a visitor, so the monitor does not depend on what it monitors. Dashboard and alerts are code.',
      de: 'Die Blackbox-Sonde ruft die Seiten wie ein Besucher auf, der Monitor hängt also nicht vom Überwachten ab. Dashboard und Alarme sind Code.' } },
    { id: 'mail', x: 900, y: 510, w: 320, h: 110, tone: 'emerald', title: 'Alertas por e-mail', sub: ['10 regras', 'RAM · bateria · site fora · 5xx'], info: {
      pt: 'Dez alertas: RAM, swap, bateria, disco, serviço fora, site fora, erros 5xx, latência, backup atrasado e celular mudo.',
      en: 'Ten alerts: RAM, swap, battery, disk, service down, site down, 5xx errors, latency, late backup and silent phone.',
      de: 'Zehn Alarme: RAM, Swap, Akku, Festplatte, Dienst aus, Seite aus, 5xx-Fehler, Latenz, verspätetes Backup und stummes Handy.' } },
  ]),
  edges: shiftEdges([
    { from: 'tunnel', to: 'caddy', d: [340, 200, 470, 200], label: 'loopback' },
    { from: 'caddy', to: 'sites', d: [625, 250, 625, 330] },
    { from: 'guards', to: 'sites', d: [625, 510, 625, 440], label: 'reinicia', dashed: true },
    { from: 'vpn', to: 'sites', d: [340, 385, 470, 385], label: 'SSH · deploy' },
    { from: 'caddy', to: 'exporter', d: [780, 200, 900, 200], label: 'métricas' },
    { from: 'exporter', to: 'grafana', d: [1060, 250, 1060, 330], label: 'scrape' },
    { from: 'grafana', to: 'mail', d: [1060, 440, 1060, 510] },
    { from: 'guards', to: 'mail', d: [780, 565, 900, 565], label: 'se o PC cair', dashed: true },
  ]),
}

export const studentsDiagram: Diagram = {
  height: 500,
  footer: 'Monorepo · Docker Compose · GitLab CI com lock, backup e rollback · Vitest + Playwright',
  nodes: shiftNodes([
    { id: 'vue', x: 60, y: 220, w: 260, h: 120, tone: 'blue', title: 'Vue 3 app', sub: ['aluno · painel admin', 'Pinia · WebSocket'], info: {
      pt: 'App do aluno e painel de administração; fala com a API por HTTP e recebe eventos por WebSocket ligado à sessão.',
      en: 'Student app and admin panel; talks to the API over HTTP and receives events over a session-bound WebSocket.',
      de: 'Studierenden-App und Admin-Panel; spricht per HTTP mit der API und erhält Ereignisse über einen sitzungsgebundenen WebSocket.' } },
    { id: 'api', x: 430, y: 220, w: 320, h: 120, tone: 'blue', title: 'NestJS API', sub: ['monólito modular · /api/v1', 'Core determinístico · JWT + refresh'], info: {
      pt: 'Regras de estudo (mastery, retenção, sessão) vivem num Core determinístico; o LLM nunca decide regra de negócio.',
      en: 'Study rules (mastery, retention, session) live in a deterministic Core; the LLM never decides business rules.',
      de: 'Lernregeln (Mastery, Retention, Sitzung) liegen in einem deterministischen Core; das LLM entscheidet nie über Geschäftsregeln.' } },
    { id: 'router', x: 900, y: 150, w: 320, h: 90, tone: 'purple', title: 'Roteador de IA', sub: ['multi-provedor · fallback'], info: {
      pt: 'Escolhe o modelo por plano, troca de provedor em caso de erro e cobra a cota por tokens do modelo que respondeu.',
      en: 'Picks the model by plan, switches provider on errors and charges quota by the tokens of the model that answered.',
      de: 'Wählt das Modell je Tarif, wechselt bei Fehlern den Anbieter und rechnet das Kontingent nach Tokens des antwortenden Modells ab.' } },
    { id: 'rag', x: 900, y: 290, w: 320, h: 90, tone: 'purple', title: 'apex-rag', sub: ['FastAPI · embeddings · /retrieve'], info: {
      pt: 'Serviço Python que só recupera trechos; prompt, modelo e cobrança ficam no backend, e o conteúdo recuperado nunca é autoridade.',
      en: 'Python service that only retrieves passages; prompt, model and billing stay in the backend, and retrieved content is never authority.',
      de: 'Python-Dienst, der nur Passagen abruft; Prompt, Modell und Abrechnung bleiben im Backend, abgerufene Inhalte sind nie Autorität.' } },
    { id: 'pay', x: 900, y: 430, w: 320, h: 90, tone: 'purple', title: 'Aurora Payments', sub: ['gateway independente'], info: {
      pt: 'Cobrança por um serviço separado, chamado só pelo backend; benefícios e limites continuam determinísticos no Core.',
      en: 'Billing through a separate service called only by the backend; benefits and limits stay deterministic in the Core.',
      de: 'Abrechnung über einen separaten Dienst, den nur das Backend aufruft; Vorteile und Limits bleiben deterministisch im Core.' } },
    { id: 'pg', x: 430, y: 470, w: 150, h: 100, tone: 'emerald', title: 'Postgres 17', sub: ['RLS · migrations'], info: {
      pt: 'SQL parametrizado, migrations com checksum e Row-Level Security isolando os dados de cada organização.',
      en: 'Parameterized SQL, checksummed migrations and Row-Level Security isolating each organization’s data.',
      de: 'Parametrisiertes SQL, Migrationen mit Prüfsumme und Row-Level Security, die die Daten jeder Organisation trennt.' } },
    { id: 's3', x: 600, y: 470, w: 150, h: 100, tone: 'emerald', title: 'Storage S3', sub: ['documentos'], info: {
      pt: 'Armazenamento compatível com S3 para documentos; o mesmo adapter aceita RustFS, MinIO ou S3.',
      en: 'S3-compatible storage for documents; the same adapter accepts RustFS, MinIO or S3.',
      de: 'S3-kompatibler Speicher für Dokumente; derselbe Adapter akzeptiert RustFS, MinIO oder S3.' } },
    { id: 'worker', x: 60, y: 470, w: 300, h: 100, tone: 'blue', title: 'Worker de filas', sub: ['outbox no Postgres', 'ingestão · embeddings'], info: {
      pt: 'Processo separado que consome a fila durável (documentos, URLs, reindexação) e chama o RAG.',
      en: 'A separate process that consumes the durable queue (documents, URLs, reindexing) and calls the RAG service.',
      de: 'Eigener Prozess, der die dauerhafte Queue (Dokumente, URLs, Neuindizierung) abarbeitet und den RAG-Dienst aufruft.' } },
  ]),
  edges: shiftEdges([
    { from: 'vue', to: 'api', d: [320, 280, 430, 280], label: 'HTTP · WS' },
    { from: 'api', to: 'router', d: [750, 255, 900, 195] },
    { from: 'api', to: 'rag', d: [750, 285, 900, 335] },
    { from: 'api', to: 'pay', d: [750, 315, 900, 475] },
    { from: 'api', to: 'pg', d: [505, 340, 505, 470] },
    { from: 'api', to: 's3', d: [675, 340, 675, 470] },
    { from: 'api', to: 'worker', d: [470, 340, 260, 470], label: 'fila', dashed: true },
  ]),
}

export const belemDiagram: Diagram = {
  height: 500,
  footer: 'Nuxt 4 · Docker Compose · Vitest · hospedado no homelab (celular Android)',
  nodes: shiftNodes([
    { id: 'web', x: 60, y: 220, w: 260, h: 120, tone: 'blue', title: 'App Nuxt (PWA)', sub: ['visitante · cidadão', 'mapa Leaflet · protocolo'], info: {
      pt: 'Interface instalável: o cidadão registra a ocorrência, acompanha pelo protocolo e vê as demais no mapa.',
      en: 'Installable interface: citizens report an issue, track it by protocol number and see others on the map.',
      de: 'Installierbare Oberfläche: Bürger melden ein Problem, verfolgen es per Protokollnummer und sehen andere auf der Karte.' } },
    { id: 'api', x: 430, y: 220, w: 320, h: 120, tone: 'blue', title: 'API Nitro', sub: ['Zod · CPF validado no servidor', 'cidadão · servidor · admin'], info: {
      pt: 'Valida tudo no servidor e aplica as permissões por papel; o dashboard devolve 401 sem login e 403 para cidadão.',
      en: 'Validates everything on the server and enforces role permissions; the dashboard returns 401 without login and 403 for citizens.',
      de: 'Validiert alles auf dem Server und erzwingt Rollenrechte; das Dashboard liefert 401 ohne Login und 403 für Bürger.' } },
    { id: 'auth', x: 900, y: 150, w: 320, h: 90, tone: 'purple', title: 'Better Auth', sub: ['sessões · Google opcional'], info: {
      pt: 'Autenticação e contas; servidores são criados pelo administrador e trocam a senha no primeiro acesso.',
      en: 'Authentication and accounts; staff are created by the administrator and change their password on first login.',
      de: 'Authentifizierung und Konten; Mitarbeitende legt der Admin an, sie ändern das Passwort beim ersten Login.' } },
    { id: 'pg', x: 900, y: 290, w: 320, h: 90, tone: 'emerald', title: 'PostgreSQL 16', sub: ['contas · ocorrências'], info: {
      pt: 'Guarda contas e ocorrências; a consulta pública por protocolo não expõe dados pessoais.',
      en: 'Stores accounts and reports; the public lookup by protocol exposes no personal data.',
      de: 'Speichert Konten und Meldungen; die öffentliche Abfrage per Protokoll zeigt keine personenbezogenen Daten.' } },
    { id: 'panel', x: 60, y: 470, w: 300, h: 100, tone: 'blue', title: 'Painel do servidor', sub: ['fila · dashboard ApexCharts'], info: {
      pt: 'Área restrita para priorizar atendimentos, atualizar o status e acompanhar indicadores.',
      en: 'Restricted area to prioritize requests, update status and follow indicators.',
      de: 'Geschützter Bereich, um Anfragen zu priorisieren, den Status zu aktualisieren und Kennzahlen zu verfolgen.' } },
  ]),
  edges: shiftEdges([
    { from: 'web', to: 'api', d: [320, 280, 430, 280], label: 'HTTPS' },
    { from: 'api', to: 'auth', d: [750, 255, 900, 195] },
    { from: 'api', to: 'pg', d: [750, 295, 900, 335], label: 'SQL' },
    { from: 'panel', to: 'api', d: [260, 470, 470, 340], label: 'só servidores', dashed: true },
  ]),
}

export const platformDiagram: Diagram = {
  height: 560,
  footer: 'CI/CD · GitHub Actions · Docker images · automated deploys',
  nodes: shiftNodes([
    { id: 'core', x: 60, y: 230, w: 310, h: 140, tone: 'blue', title: 'dashboard-core', sub: ['vanilla JS · cards · charts', 'filters · drill-down · TV mode', 'IndexedDB offline cache'], info: {
      pt: 'Front-end compartilhado por todos os clientes: cards, gráficos, filtros e modo TV, com cache offline.',
      en: 'Front end shared by every client: cards, charts, filters and TV mode, with an offline cache.',
      de: 'Von allen Kunden geteiltes Frontend: Karten, Diagramme, Filter und TV-Modus mit Offline-Cache.' } },
    { id: 'laravel', x: 470, y: 230, w: 310, h: 140, tone: 'blue', title: 'Laravel 12 monolith', sub: ['routes per sector · RBAC', 'Sanctum · Pest tests'], info: {
      pt: 'Backend único com rotas por setor, controle de acesso por papéis e testes em Pest.',
      en: 'A single backend with per-sector routes, role-based access control and Pest tests.',
      de: 'Ein Backend mit Routen pro Bereich, rollenbasierter Zugriffskontrolle und Pest-Tests.' } },
    { id: 'queue', x: 900, y: 130, w: 320, h: 100, tone: 'purple', title: 'Queue jobs', sub: ['report generation'], info: {
      pt: 'Relatórios pesados vão para a fila, então a interface nunca trava esperando.',
      en: 'Heavy reports go to a queue, so the interface never blocks waiting.',
      de: 'Aufwendige Berichte laufen in einer Queue, die Oberfläche blockiert nie.' } },
    { id: 'worker', x: 900, y: 330, w: 320, h: 110, tone: 'purple', title: 'PDF / DOCX worker', sub: ['Node · TypeScript · Playwright'], info: {
      pt: 'Serviço Node que renderiza os relatórios em PDF e DOCX e avisa o Laravel ao terminar.',
      en: 'Node service that renders reports to PDF and DOCX and calls Laravel back when done.',
      de: 'Node-Dienst, der Berichte als PDF und DOCX rendert und Laravel nach Abschluss zurückruft.' } },
    { id: 'reverb', x: 470, y: 520, w: 310, h: 110, tone: 'emerald', title: 'Reverb + Web Push', sub: ['real-time notifications'], info: {
      pt: 'Notificações em tempo real no painel e push no navegador quando um relatório fica pronto.',
      en: 'Real-time notifications in the dashboard and browser push when a report is ready.',
      de: 'Echtzeit-Benachrichtigungen im Dashboard und Browser-Push, wenn ein Bericht fertig ist.' } },
    { id: 'postgres', x: 900, y: 540, w: 320, h: 100, tone: 'emerald', title: 'PostgreSQL', sub: ['one connection per sector'], info: {
      pt: 'Uma conexão por setor isola os dados de cada cliente.',
      en: 'One connection per sector keeps each client’s data isolated.',
      de: 'Eine Verbindung pro Bereich hält die Daten jedes Kunden getrennt.' } },
  ]),
  edges: shiftEdges([
    { from: 'core', to: 'laravel', d: [370, 300, 470, 300], label: 'JSON' },
    { from: 'laravel', to: 'queue', d: [780, 260, 900, 190], label: 'dispatch' },
    { from: 'queue', to: 'worker', d: [1060, 230, 1060, 330], label: 'HTTP' },
    { from: 'worker', to: 'laravel', d: [900, 400, 780, 345], label: 'callback', dashed: true },
    { from: 'laravel', to: 'reverb', d: [625, 370, 625, 520] },
    { from: 'reverb', to: 'core', d: [470, 575, 215, 370], label: 'notify', dashed: true },
    { from: 'laravel', to: 'postgres', d: [700, 370, 940, 540], label: 'queries' },
  ]),
}

export const parishDiagram: Diagram = {
  height: 500,
  footer: '85 Pest tests incl. encryption · CI builds assets and publishes a deploy branch',
  nodes: shiftNodes([
    { id: 'login', x: 60, y: 230, w: 250, h: 120, tone: 'blue', title: 'Login', sub: ['rate limiting', 'audit log'], info: {
      pt: 'Login com limite de tentativas e registro de auditoria de cada acesso.',
      en: 'Login with attempt limits and an audit log of every access.',
      de: 'Login mit Versuchslimit und Audit-Log für jeden Zugriff.' } },
    { id: 'perms', x: 360, y: 230, w: 250, h: 120, tone: 'blue', title: 'Permissions', sub: ['Gates · policies', 'first-access check'], info: {
      pt: 'Gates e policies decidem o que cada perfil pode ver; no primeiro acesso a senha deve ser trocada.',
      en: 'Gates and policies decide what each role can see; first access forces a password change.',
      de: 'Gates und Policies steuern, was jede Rolle sieht; beim ersten Login muss das Passwort geändert werden.' } },
    { id: 'controllers', x: 660, y: 230, w: 250, h: 120, tone: 'blue', title: 'Controllers', sub: ['events · groups', 'retreats · rooms'], info: {
      pt: 'Regras de eventos, grupos, retiros e quartos da comunidade.',
      en: 'Business rules for the community’s events, groups, retreats and rooms.',
      de: 'Geschäftsregeln für Veranstaltungen, Gruppen, Freizeiten und Räume der Gemeinde.' } },
    { id: 'encrypted', x: 960, y: 230, w: 260, h: 120, tone: 'emerald', title: 'Encrypted models', sub: ['health fields'], info: {
      pt: 'Dados de saúde dos participantes ficam criptografados no banco.',
      en: 'Participants’ health data is encrypted in the database.',
      de: 'Gesundheitsdaten der Teilnehmenden werden verschlüsselt gespeichert.' } },
    { id: 'events', x: 360, y: 470, w: 250, h: 110, tone: 'purple', title: 'Domain events', sub: ['NotificationSent'], info: {
      pt: 'Ações importantes emitem eventos de domínio, desacoplando quem avisa de quem é avisado.',
      en: 'Important actions emit domain events, decoupling who notifies from who is notified.',
      de: 'Wichtige Aktionen lösen Domain-Events aus und entkoppeln Sender und Empfänger.' } },
    { id: 'job', x: 660, y: 470, w: 250, h: 110, tone: 'purple', title: 'Queued job', sub: ['SendWebPushForUser'], info: {
      pt: 'O envio de push roda em fila, então a página responde na hora.',
      en: 'Push delivery runs on a queue, so the page responds instantly.',
      de: 'Push-Versand läuft in einer Queue, die Seite antwortet sofort.' } },
    { id: 'push', x: 960, y: 470, w: 260, h: 110, tone: 'emerald', title: 'Reverb + Push', sub: ['real-time and Web Push'], info: {
      pt: 'O aviso chega em tempo real na tela aberta e como push no celular.',
      en: 'The notice arrives in real time on open screens and as a push on the phone.',
      de: 'Die Nachricht erscheint in Echtzeit auf offenen Seiten und als Push auf dem Handy.' } },
  ]),
  edges: shiftEdges([
    { from: 'login', to: 'perms', d: [310, 290, 360, 290] },
    { from: 'perms', to: 'controllers', d: [610, 290, 660, 290] },
    { from: 'controllers', to: 'encrypted', d: [910, 290, 960, 290] },
    { from: 'controllers', to: 'events', d: [720, 350, 540, 470], label: 'emit' },
    { from: 'events', to: 'job', d: [610, 525, 660, 525] },
    { from: 'job', to: 'push', d: [910, 525, 960, 525] },
  ]),
}

// Drawn directly in the 1280-wide space (no title band to remove).
export const tudoCoreDiagram: Diagram = {
  height: 520,
  footer: 'Laravel 12 · PHP 8.3 · Pest in CI · separate queue and scheduler containers',
  nodes: [
    { id: 'browser', x: 60, y: 40, w: 280, h: 110, tone: 'blue', title: 'Dashboard', sub: ['IndexedDB cache · retry'], info: {
      pt: 'A tela carrega bloco a bloco e guarda o último resultado no navegador; um bloco indisponível tenta de novo sozinho.',
      en: 'The page loads block by block and keeps the last result in the browser; an unavailable block retries on its own.',
      de: 'Die Seite lädt Block für Block und speichert das letzte Ergebnis im Browser; ein nicht verfügbarer Block versucht es selbst erneut.' } },
    { id: 'laravel', x: 450, y: 40, w: 330, h: 110, tone: 'blue', title: 'Laravel 12 modules', sub: ['Comercial · Financeiro · RH…'], info: {
      pt: 'Monólito modular: cada domínio e cada dashboard tem sua pasta, sobre uma base comum com cache.',
      en: 'Modular monolith: each domain and each dashboard has its own folder, on a shared cached base.',
      de: 'Modularer Monolith: jede Domäne und jedes Dashboard hat einen eigenen Ordner auf einer gemeinsamen Cache-Basis.' } },
    { id: 'reverb', x: 900, y: 40, w: 320, h: 110, tone: 'emerald', title: 'Reverb + Push', sub: ['real-time updates'], info: {
      pt: 'Atualizações em tempo real e notificações push para quem está com a tela aberta.',
      en: 'Real-time updates and push notifications for whoever has the page open.',
      de: 'Echtzeit-Updates und Push-Benachrichtigungen für alle mit geöffneter Seite.' } },
    { id: 'scheduler', x: 60, y: 220, w: 280, h: 100, tone: 'purple', title: 'Scheduler', sub: ['pre-aggregation 5–30 min'], info: {
      pt: 'Calcula os números pesados em segundo plano, sem sobreposição, antes de alguém pedir.',
      en: 'Computes the heavy numbers in the background, without overlap, before anyone asks.',
      de: 'Berechnet die aufwendigen Zahlen im Hintergrund, ohne Überlappung, bevor jemand fragt.' } },
    { id: 'lock', x: 450, y: 220, w: 330, h: 100, tone: 'purple', title: 'Locked cache', sub: ['1 calc / 10 s · 24 h fallback'], info: {
      pt: 'Pedidos simultâneos compartilham um único cálculo; se a fonte falha, entrega o último resultado válido marcado como desatualizado.',
      en: 'Simultaneous requests share one calculation; if the source fails, it serves the last good result marked as stale.',
      de: 'Gleichzeitige Anfragen teilen eine Berechnung; fällt die Quelle aus, kommt das letzte gültige Ergebnis als veraltet markiert.' } },
    { id: 'worker', x: 900, y: 220, w: 320, h: 100, tone: 'purple', title: 'Export worker', sub: ['Node · queue'], info: {
      pt: 'Exportações pesadas saem da requisição e rodam num worker Node separado.',
      en: 'Heavy exports leave the request and run in a separate Node worker.',
      de: 'Aufwendige Exporte verlassen den Request und laufen in einem separaten Node-Worker.' } },
    { id: 'limiter', x: 450, y: 390, w: 330, h: 100, tone: 'emerald', title: 'Query limiter', sub: ['cap on heavy queries'], info: {
      pt: 'Limita quantas consultas pesadas rodam ao mesmo tempo, protegendo o banco do ERP.',
      en: 'Caps how many heavy queries run at once, protecting the ERP database.',
      de: 'Begrenzt, wie viele schwere Abfragen gleichzeitig laufen, und schützt die ERP-Datenbank.' } },
    { id: 'vr', x: 60, y: 390, w: 280, h: 100, tone: 'emerald', title: 'ERP (PostgreSQL)', sub: ['read-only snapshot'], info: {
      pt: 'Cópia somente leitura do ERP; SQL parametrizado, sem N+1 e sem loops O(n²) em PHP.',
      en: 'Read-only copy of the ERP; parameterized SQL, no N+1 and no O(n²) PHP loops.',
      de: 'Schreibgeschützte ERP-Kopie; parametrisiertes SQL, kein N+1 und keine O(n²)-Schleifen in PHP.' } },
    { id: 'legacy', x: 900, y: 390, w: 320, h: 100, tone: 'emerald', title: 'Legacy database', sub: ['migrated module by module'], info: {
      pt: 'O banco do sistema antigo continua acessível enquanto os módulos migram um a um.',
      en: 'The old system’s database stays reachable while modules migrate one by one.',
      de: 'Die Datenbank des Altsystems bleibt erreichbar, während Module nacheinander migrieren.' } },
  ],
  edges: [
    { from: 'browser', to: 'laravel', d: [340, 95, 450, 95], label: 'HTTP' },
    { from: 'laravel', to: 'reverb', d: [780, 95, 900, 95] },
    { from: 'laravel', to: 'lock', d: [615, 150, 615, 220] },
    { from: 'laravel', to: 'worker', d: [780, 130, 900, 240], label: 'queue', dashed: true },
    { from: 'scheduler', to: 'lock', d: [340, 270, 450, 270], label: 'warm' },
    { from: 'lock', to: 'limiter', d: [615, 320, 615, 390] },
    { from: 'limiter', to: 'vr', d: [450, 440, 340, 440], label: 'SQL' },
    { from: 'limiter', to: 'legacy', d: [780, 440, 900, 440] },
  ],
}
