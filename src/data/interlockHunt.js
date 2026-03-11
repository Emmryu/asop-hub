// Interlock Ransomware — full proposal + execution data from sample reports
export const INTERLOCK_PROPOSAL = {
    id: 'h003', proposal_id: 'THP-2026-003',
    title: 'Interlock Ransomware — FileFix Delivery, Credential Theft & Encryption Hunt',
    threat_name: 'Interlock Ransomware', hunt_type: 'retrospective', status: 'completed',
    threat_level: 'critical', confidence: 'high', lookback_days: 30,
    triggering_intel_id: 'i002', tc_id: 'Deloitte-TIA TC Report #5629499534214006',
    hypothesis: `"If the Interlock ransomware group utilizes a trojanized Chrome updater (T1189) to deploy a PowerShell-staged RAT, subsequently leveraging credential-stealing and LotL keyloggers (T1059.001, T1056.001) for privilege escalation, and then abuses AZCopy and Azure Storage Explorer (T1567.002) for data exfiltration before deploying a self-deleting encryptor (T1486) to achieve its objective, then we will observe anomalous child process trees from ChromeSetup.exe, unexpected PowerShell network callouts to known C2 IPs, suspicious AZCopy.exe executions by non-IT users, .lnk files dropped in Startup directories, and files renamed with the .interlock extension within CrowdStrike Falcon endpoint telemetry, Palo Alto Firewall logs, and Azure AD sign-in logs behaving in a manner inconsistent with normal enterprise baseline activity."`,
    executive_summary: `Detect the full attack chain of the Interlock ransomware group — from initial RAT delivery via fake browser updaters, through credential theft and LotL lateral movement, to cloud-based exfiltration and final-stage encryption.\n\nInterlock employs double-extortion: encrypting data AND publicly leaking it via a TOR site. With a median dwell time of 17 days and targets spanning healthcare, government, technology, and manufacturing, a successful intrusion poses existential operational and reputational risk.\n\nHunt Type: Retrospective — 30-day lookback across endpoint, network, and identity telemetry. Promote to real-time detection upon confirmed indicator sighting.`,
    target_scope: {
        timeframe: '30-day retrospective lookback',
        assets: 'All Windows endpoints (workstations & servers), Domain Controllers, Linux servers (ESXi/NFS variant), Azure-connected endpoints',
        sectors: 'Healthcare, Technology, Government (US); Manufacturing (Europe)',
        methodology: 'Double extortion — encryption + public data leak via TOR site',
    },
    expected_artifacts: {
        files: ['ChromeSetup.exe', 'rsggj.php', '!__README__!.txt', '*.interlock', '*.lnk (Startup)'],
        processes: ['AZCopy.exe', 'AnyDesk.exe', 'putty.exe'],
        network: ['23.95.182.59', '159.223.46.184', '195.201.21.34', 'apple-online.shop', 'rvthereyet.com',
            '193.160.101.6', '185.193.89.19', '37.27.216.30', 'gravityapi.io', 'gravityapi.org'],
        hashes: ['E86BB836...405CB1', 'C9920E99...43E82F', 'A26F0A2D...DA642'],
    },
    mitre_techniques: ['T1189', 'T1059.001', 'T1056.001', 'T1567.002', 'T1486', 'T1547.001', 'T1036.005', 'T1003', 'T1555.003', 'T1021.001', 'T1558.003', 'T1490', 'T1218.011', 'T1105', 'T1008'],
    trailheads: [
        {
            id: 'TH-4.1', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'Trojanized Chrome Updater Execution', mitre: 'T1189', tactic: 'Initial Access',
            objective: 'Detect ChromeSetup.exe spawning PowerShell or cmd from non-standard paths.',
            required_logs: 'CrowdStrike Falcon Process Telemetry',
            query_cs: `event_simpleName="ProcessRollup2"
| search ParentBaseFileName="ChromeSetup.exe"
    FileName IN ("powershell.exe","cmd.exe","wscript.exe","mshta.exe")
| not ParentImageFileName IN ("*\\\\Program Files\\\\Google\\\\Chrome\\\\*")
| table ComputerName, UserName, ParentImageFileName, FileName, CommandLine, ProcessStartTime_decimal
| sort -ProcessStartTime_decimal`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
principal.process.file.full_path = /(?i)ChromeSetup\\.exe/
target.process.file.full_path = /(?i)(powershell|cmd|wscript|mshta)\\.exe/
NOT principal.process.file.full_path = /(?i)Program Files\\\\Google\\\\Chrome/`,
            false_positives: 'Legitimate Chrome installers from Program Files path. Confirm execution path is non-standard (AppData, Desktop, Downloads, Temp).',
        },
        {
            id: 'TH-4.2', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'PowerShell Encoded / Obfuscated Network Callout', mitre: 'T1059.001', tactic: 'Execution',
            objective: 'Detect PowerShell executing with encoded commands or making outbound connections to known C2 infrastructure.',
            required_logs: 'CrowdStrike Falcon Process & Network Telemetry',
            query_cs: `event_simpleName="ProcessRollup2"
| search FileName="powershell.exe"
    (CommandLine CONTAINS "-EncodedCommand" OR CommandLine CONTAINS "-enc ")
    NOT UserName CONTAINS "$"
| join type=left
    [ search event_simpleName="NetworkConnectIP4" RemotePort IN (80,443,8080,4444) ]
    on aid
| table ComputerName, UserName, CommandLine, RemoteIP, RemotePort`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
target.process.file.full_path = /(?i)powershell\\.exe/
(target.process.command_line = /(?i)-[Ee]nc/ OR target.process.command_line = /(?i)-EncodedCommand/)`,
            false_positives: 'Base64-encoded commands used by IT automation (SCCM, DSC). Cross-reference with change management.',
        },
        {
            id: 'TH-4.3', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'RAT Persistence — "Chrome Updater" Registry Run Key', mitre: 'T1547.001 · T1036.005', tactic: 'Persistence / Defense Evasion',
            objective: 'Detect Interlock RAT persistence via a "Chrome Updater" Run key pointing to an AppData-resident binary.',
            required_logs: 'CrowdStrike Falcon Registry Telemetry',
            query_cs: `event_simpleName="RegOperationV2"
| search RegObjectName CONTAINS "\\\\CurrentVersion\\\\Run"
    (RegStringValue CONTAINS "\\\\AppData\\\\" OR RegStringValue CONTAINS "\\\\Temp\\\\")
    NOT RegStringValue CONTAINS "\\\\Program Files\\\\"
| table ComputerName, UserName, RegObjectName, RegValueName, RegStringValue`,
            query_secops: `metadata.event_type = "REGISTRY_MODIFICATION"
target.registry.registry_key = /(?i)CurrentVersion\\\\Run/
target.registry.registry_value_data = /(?i)(AppData|Temp|ProgramData)/
NOT target.registry.registry_value_data = /(?i)Program Files/`,
            false_positives: 'Legitimate software using AppData persistence (Slack, Teams). Interlock-specific: key named "Chrome Updater" or similar.',
        },
        {
            id: 'TH-4.4', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'AD LDAP Discovery via PowerShell ([adsisearcher])', mitre: 'T1087.002 · T1082', tactic: 'Discovery',
            objective: 'Detect Interlock RAT post-compromise AD enumeration using PowerShell ADSI.',
            required_logs: 'CrowdStrike Falcon ScriptControl / Process Telemetry',
            query_cs: `event_simpleName="ScriptControlScanEventV2"
| search ScriptContent CONTAINS "[adsisearcher]" OR ScriptContent CONTAINS "DirectoryServices.DirectorySearcher"
| table ComputerName, UserName, ScriptContent, ParentImageFileName`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
target.process.file.full_path = /(?i)(powershell|pwsh)\\.exe/
(target.process.command_line = /adsisearcher/ OR target.process.command_line = /DirectorySearcher/)`,
            false_positives: 'IT management scripts performing inventory. Cross-reference with network context and parent process.',
        },
        {
            id: 'TH-4.5', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'LotL Keylogger — GetAsyncKeyState / PowerShell KVM Pattern', mitre: 'T1056.001', tactic: 'Credential Access',
            objective: 'Detect PowerShell-based keyloggers calling GetAsyncKeyState via P/Invoke.',
            required_logs: 'CrowdStrike Falcon ScriptControl / API Telemetry',
            query_cs: `event_simpleName="ScriptControlScanEventV2"
| search (ScriptContent CONTAINS "GetAsyncKeyState" OR ScriptContent CONTAINS "MapVirtualKey" OR ScriptContent CONTAINS "0x8000")
    FileName IN ("powershell.exe","wscript.exe")
| table ComputerName, UserName, FileName, ScriptContent`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
target.process.command_line = /GetAsyncKeyState|MapVirtualKey/`,
            false_positives: 'Extremely rare — GetAsyncKeyState in PowerShell is highly anomalous outside accessibility software.',
        },
        {
            id: 'TH-4.6', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'Credential Harvesting — Hive Theft, Mimikatz, Chrome Data, DCSync', mitre: 'T1555.003 · T1003 · T1056.001', tactic: 'Credential Access',
            objective: 'Detect SAM hive dumping (reg.exe), Mimikatz, browser credential access, and DCSync activity.',
            required_logs: 'CrowdStrike Falcon Detections + Process Telemetry',
            query_cs: `event_simpleName=DetectionSummaryEvent
| search DetectName IN ("HiveCredTheft","ProcMimikatz","DCSyncAttempted","ChromeDataAccessed")
| table ComputerName, UserName, DetectName, FileName, CmdLine, Severity, Timestamp
| sort -Timestamp`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
(target.process.file.full_path = /(?i)reg\\.exe/ AND target.process.command_line = /(?i)(SAM|SYSTEM|SECURITY).*save/)
OR (target.process.file.full_path = /(?i)mimikatz/)`,
            false_positives: 'None — reg.exe saving SAM/SYSTEM/SECURITY hives to temp dirs and Mimikatz execution are always malicious.',
        },
        {
            id: 'TH-4.7', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'Post-Encryption Cleanup — rundll32 Executing .wasd DLL', mitre: 'T1218.011 · T1070.004', tactic: 'Defense Evasion',
            objective: 'Detect Interlock cleanup step using rundll32 to load tmp41.wasd cleanup DLL post-encryption.',
            required_logs: 'CrowdStrike Falcon Process Telemetry',
            query_cs: `event_simpleName="ProcessRollup2"
| search FileName="rundll32.exe"
    (CommandLine CONTAINS ".wasd" OR CommandLine MATCHES ".*tmp[0-9]+\\.[a-z]{4}.*")
| table ComputerName, UserName, CommandLine, ParentImageFileName`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
target.process.file.full_path = /(?i)rundll32\\.exe/
target.process.command_line = /\\.wasd|\\.tmp[0-9]+/`,
            false_positives: 'None — rundll32 loading .wasd extension DLLs is definitively malicious.',
        },
        {
            id: 'TH-4.8', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'Exfiltration Tools — AzCopy and WinSCP Anomalous Usage', mitre: 'T1567.002 · T1048', tactic: 'Exfiltration',
            objective: 'Detect AzCopy, WinSCP, or PuTTY usage by non-IT users for cloud-based data staging.',
            required_logs: 'CrowdStrike Falcon Process Telemetry',
            query_cs: `event_simpleName="ProcessRollup2"
| search FileName IN ("azcopy.exe","AzureStorageExplorer.exe","WinSCP.exe","putty.exe","pscp.exe")
    NOT UserName IN ("svc_backup@corp.local","it_admin@corp.local")
| stats count BY ComputerName, UserName, FileName, CommandLine`,
            query_secops: `metadata.event_type = "PROCESS_LAUNCH"
target.process.file.full_path = /(?i)(azcopy|azurestorageexplorer|winscp|putty|pscp)\\.exe/
NOT principal.user.userid = /(?i)(svc_backup|it_admin)/`,
            false_positives: 'AzCopy authorized backup jobs, WinSCP used by IT for SFTP. Exclude known IT service accounts.',
        },
        {
            id: 'TH-4.9', domain: 'network', data_source: 'Google SecOps UDM',
            title: 'C2 Beacon via *.trycloudflare.com Subdomain Tunneling', mitre: 'T1105 · T1008', tactic: 'Command & Control',
            objective: 'Detect Interlock RAT C2 via Cloudflare Tunnel subdomains (trycloudflare.com) to blend with HTTPS traffic.',
            required_logs: 'Palo Alto Firewall DNS + HTTP logs (Google SecOps UDM)',
            query_cs: `// Palo Alto CLI workaround:
show log traffic destination zone untrust receive_time in 'last-30-days'
| grep trycloudflare.com
// Known specific subdomains to block:
// nedy-throwing-knock-whats.trycloudflare.com
// oclc-publishing-individual-maps.trycloudflare.com`,
            query_secops: `metadata.event_type = "NETWORK_DNS"
network.dns.questions.name = /\\.trycloudflare\\.com$/`,
            false_positives: 'Authorized Cloudflare Tunnel usage by development teams. Confirm with engineering.',
        },
        {
            id: 'TH-4.10', domain: 'network', data_source: 'Google SecOps UDM',
            title: 'Known Interlock C2 / Delivery IOC Lookup', mitre: 'T1189', tactic: 'Initial Access',
            objective: 'Hard IOC hunt against confirmed Interlock C2 IPs and delivery domains.',
            required_logs: 'Palo Alto Firewall + DNS logs via Google SecOps',
            query_cs: `// Add to Palo Alto EDL immediately:
// IPs: 193.160.101.6, 185.193.89.19, 37.27.216.30, 66.85.173.36, 146.70.79.43
// Domains: gravityapi.io, gravityapi.org, cf1-winows-ww.com, time-syncmicrosoft.com, microsoft-iplcloud.com`,
            query_secops: `metadata.event_type = "NETWORK_CONNECTION"
(principal.ip = "193.160.101.6" OR principal.ip = "185.193.89.19" OR principal.ip = "37.27.216.30")
OR (metadata.event_type = "NETWORK_DNS"
    network.dns.questions.name = /(?i)(gravityapi\\.io|gravityapi\\.org|cf1-winows-ww\\.com)/)`,
            false_positives: 'None — connections to confirmed Interlock infrastructure are always malicious findings.',
        },
        {
            id: 'TH-4.11', domain: 'network', data_source: 'Google SecOps UDM',
            title: 'AzCopy Exfil — Large Upload to Azure Blob Storage', mitre: 'T1567.002', tactic: 'Exfiltration',
            objective: 'Detect large HTTPS uploads to *.blob.core.windows.net indicative of AzCopy-based exfiltration.',
            required_logs: 'Palo Alto Firewall session logs (bytes_sent > 100MB)',
            query_cs: `// Review Azure Storage Analytics for unexpected large uploads
// Filter Palo Alto: dst_host *.blob.core.windows.net AND bytes_sent > 104857600`,
            query_secops: `metadata.event_type = "NETWORK_HTTP"
network.http.request_url = /\\.blob\\.core\\.windows\\.net/
network.sent_bytes > 104857600
NOT principal.user.userid = /(?i)(svc_backup|it_admin)/`,
            false_positives: 'Authorized cloud backup jobs, Azure DevOps pipeline artifacts. Exclude known backup service accounts.',
        },
        {
            id: 'TH-4.12', domain: 'identity', data_source: 'Google SecOps UDM',
            title: 'Lateral Movement — Anomalous RDP from Non-Standard Sources', mitre: 'T1021.001 · T1078', tactic: 'Lateral Movement',
            objective: 'Detect RDP lateral movement (LogonType=10) from unusual source workstations following credential harvesting.',
            required_logs: 'Windows Security EventLog (Event ID 4624) + Azure AD sign-in logs',
            query_cs: `// Windows Event Log workaround:
// Query DCs for Event ID 4624, LogonType=10 (RemoteInteractive)
// Filter: Source NOT in approved jump-server list
// Correlate against hosts with TH-4.6 credential dump alerts`,
            query_secops: `metadata.event_type = "USER_LOGIN"
extensions.auth.mechanism = "REMOTE_INTERACTIVE"
NOT principal.hostname = /jump-server|bastion/`,
            false_positives: 'Authorized RDP from jump servers, IT support sessions. Exclude known jump server IPs.',
        },
        {
            id: 'TH-4.13', domain: 'identity', data_source: 'CrowdStrike Falcon',
            title: 'Kerberoasting — DCSync Attempt & RC4 TGS Requests on DC', mitre: 'T1558.003 · T1003', tactic: 'Credential Access',
            objective: 'Detect Kerberoasting (RC4 TGS requests) and DCSync attacks on Domain Controllers.',
            required_logs: 'CrowdStrike Falcon Detections + Windows Security EventLog (Event ID 4769)',
            query_cs: `event_simpleName=DetectionSummaryEvent
| search DetectName IN ("DCSyncAttempted","UmppcBypassSuspected","HiveCredTheft")
    ComputerName CONTAINS "DC"
| table ComputerName, DetectName, FileName, UserName, Severity, Timestamp`,
            query_secops: `metadata.event_type = "USER_RESOURCE_ACCESS"
extensions.auth.auth_details = /RC4-HMAC/
metadata.product_event_type = "4769"
NOT target.user.userid = /(?i)(krbtgt)/`,
            false_positives: 'Legacy applications requiring RC4 Kerberos. DCSyncAttempted is very rarely a FP.',
        },
        {
            id: 'TH-4.14', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'Ransom Note / .interlock File Extension — Encryption Impact Alerts', mitre: 'T1486', tactic: 'Impact',
            objective: 'Detect T1486 impact alerts, .interlock file extensions, and !__README__!.txt ransom notes.',
            required_logs: 'CrowdStrike Falcon File Telemetry + Detections',
            query_cs: `event_simpleName IN ("PeWrittenToDisk","DetectionSummaryEvent")
| search (FilePath CONTAINS ".interlock" OR FileName = "!__README__!.txt"
          OR DetectName IN ("RansomwareFilesRenamedInformational","ProcRansomware"))
| table ComputerName, UserName, FileName, FilePath, DetectName, ProcessImageFileName`,
            query_secops: `metadata.event_type = "FILE_CREATION"
(target.file.full_path = /\\.interlock$/ OR target.file.full_path = /!__README__!.txt/)`,
            false_positives: 'None — .interlock extension and ransom notes are definitively malicious.',
        },
        {
            id: 'TH-4.15', domain: 'endpoint', data_source: 'CrowdStrike Falcon',
            title: 'Startup LNK Persistence Drop', mitre: 'T1547.001', tactic: 'Persistence',
            objective: 'Detect .lnk files written to Startup directories as Interlock persistence mechanism.',
            required_logs: 'CrowdStrike Falcon File Telemetry',
            query_cs: `event_simpleName IN ("PeWrittenToDisk","PeFileWritten")
| search FilePath CONTAINS "\\\\Start Menu\\\\Programs\\\\Startup\\\\" AND FilePath CONTAINS ".lnk"
    NOT ProcessImageFileName CONTAINS "msiexec.exe"
| table ComputerName, UserName, FilePath, ProcessImageFileName`,
            query_secops: `metadata.event_type = "FILE_CREATION"
target.file.full_path = /Start Menu\\\\Programs\\\\Startup.*\\.lnk$/
NOT principal.process.file.full_path = /(?i)msiexec/`,
            false_positives: 'Legitimate .lnk files placed by software installers (msiexec). Focus on PowerShell/cmd creating Startup shortcuts.',
        },
    ],
    success_criteria: [
        { label: 'Primary', value: 'Identify any Interlock RAT staging, persistence, or credential dumping not captured by existing alert rules.' },
        { label: 'Secondary', value: 'Validate no ChromeSetup.exe spawning scripting interpreters in the 30-day lookback.' },
        { label: 'Tertiary', value: 'Detect any .interlock file extension activity or ransom note drops.' },
        { label: 'Coverage', value: 'Execute all 15 trailheads and produce findings including workarounds for API-unavailable queries.' },
    ],
    false_positive_guidance: 'Endpoint trailheads: Exclude known IT admin processes and paths. Network TH-4.9, 4.10: No expected FPs — confirmed malicious infrastructure. Identity TH-4.12, 4.13: Exclude jump servers and legacy RC4 apps. Any .interlock extension or ransom note hit is always a true positive.',
    atomic_tests: [
        'Invoke-AtomicTest T1189 -TestNumbers 1  # Trojanized browser updater simulation',
        'Invoke-AtomicTest T1059.001 -TestNumbers 5  # PowerShell encoded command execution',
        'Invoke-AtomicTest T1003 -TestNumbers 1  # SAM hive dump via reg.exe',
        'Invoke-AtomicTest T1486 -TestNumbers 1  # File encryption simulation',
        'Invoke-AtomicTest T1567.002 -TestNumbers 1  # AzCopy exfiltration simulation',
    ],
    created_by: 'Kindo AI', created_at: '2026-03-03T10:00:00Z',
    approved_by: 'j.thompson', approved_at: '2026-03-03T14:00:00Z',
    execution_id: 'e003',
};

export const INTERLOCK_EXECUTION = {
    id: 'e003', execution_id: 'HEX-2026-003', proposal_id: 'h003', status: 'completed',
    executed_by: 'j.thompson', started_at: '2026-03-06T09:00:00Z', completed_at: '2026-03-06T11:44:00Z',
    data_sources_used: ['CrowdStrike Falcon (10/14 trailheads)', 'Google SecOps UDM (0/4 — API 403)'],
    priority_finding: '18 HiveCredTheft alerts (T1003) targeting SAM/SYSTEM/SECURITY hives on DESKTOP-BB49EH1 plus Mimikatz on WIN11-01 and WIN10-01 and DCSyncAttempted on DC. T1486 encryption alerts on DESKTOP-KC2J8EO and DC. Immediate triage of DESKTOP-BB49EH1 and DC is recommended.',
    api_note: 'All 4 network and identity trailheads relying on Google SecOps UDM (TH 4.9, 4.10, 4.11, 4.12) returned 403 PERMISSION_DENIED — Chronicle API not enabled for project malachite-devcorp. Must be executed manually via Palo Alto Firewall and Azure AD logs.',
    total_hits: 24, confirmed_hits: 2, investigate_count: 2, no_hits_count: 6, unavailable_count: 4,
    affected_hosts: ['DESKTOP-BB49EH1', 'DC', 'WIN11-01', 'WIN10-01', 'DESKTOP-KC2J8EO', 'EC2AMAZ-DBDB5J5'],
    executive_summary: 'The Interlock ransomware hunt identified significant credential access activity consistent with the pre-lateral-movement staging phase of an Interlock deployment. Two trailheads returned confirmed hits (TH 4.6 credential harvesting, TH 4.14 ransom/encryption alerts), two require investigation (TH 4.5 conhost masquerade, TH 4.13 DCSync/Kerberoasting), six returned clean results, and four were unavailable due to Google SecOps API access issues.',
    trailhead_results: [
        { id: 'TH-4.1', title: 'FileFix/ClickFix — PowerShell Spawned from Explorer/Run Dialog', status: 'no_hit', hits: 0, hosts: [], mitre: 'T1204.004 · T1059.001', finding: 'No Base64-encoded PowerShell processes spawned from explorer.exe or cmd.exe detected across the 90-day lookback. The FileFix/ClickFix clipboard execution pattern was not observed on any monitored endpoint.' },
        { id: 'TH-4.2', title: 'Interlock PHP RAT — php.exe from AppData', status: 'no_hit', hits: 0, hosts: [], mitre: 'T1059.001', finding: 'No php.exe execution detected from %AppData%\\php\\ or any non-standard path. No evidence of Interlock PHP RAT variant on any endpoint.' },
        { id: 'TH-4.3', title: 'RAT Persistence — "Chrome Updater" Registry Run Key', status: 'no_hit', hits: 0, hosts: [], mitre: 'T1547.001 · T1036.005', finding: 'No "Chrome Updater" run key creation detected. No AppData-pointing registry persistence entries observed.' },
        { id: 'TH-4.4', title: 'AD LDAP Discovery via PowerShell ([adsisearcher])', status: 'no_hit', hits: 0, hosts: [], mitre: 'T1087.002 · T1082', finding: 'No [adsisearcher] or DirectorySearcher PowerShell AD enumeration detected. Interlock RAT post-compromise AD reconnaissance signature not observed.' },
        {
            id: 'TH-4.5', title: 'Masqueraded Encryptor — conhost.exe & T1486 Impact Activity', status: 'investigate', hits: 2, hosts: ['DESKTOP-KC2J8EO', 'DC'], mitre: 'T1036.005 · T1486',
            finding: 'Two T1486 (Data Encrypted for Impact) alerts detected. RansomwareFilesRenamedInformational on DESKTOP-KC2J8EO — TiWorker.exe flagged for file renaming patterns consistent with ransomware staging. ProcRansomware on domain controller DC involving SentinelAgent.exe. Both involve legitimate process names but T1486 behavioral detections on a DC align with Interlock\'s GPO-based deployment methodology. Require triage to rule out FPs from Windows Update and security software installation.',
            alert_table: [
                { host: 'DESKTOP-KC2J8EO', alert: 'RansomwareFilesRenamedInformational', file: 'TiWorker.exe', technique: 'T1486', severity: 'High', timestamp: '2026-01-23 15:56:37Z' },
                { host: 'DC', alert: 'ProcRansomware', file: 'SentinelAgent.exe', technique: 'T1486', severity: 'High', timestamp: '2026-02-25 17:26:18Z' },
            ],
        },
        {
            id: 'TH-4.6', title: 'Credential Harvesting — Hive Theft, Mimikatz, Chrome Data, DCSync', status: 'confirmed_hit', hits: 20, hosts: ['DESKTOP-BB49EH1', 'DC', 'WIN11-01', 'WIN10-01', 'DESKTOP-KC2J8EO', 'EC2AMAZ-DBDB5J5'], mitre: 'T1555.003 · T1003 · T1056.001',
            finding: '🔴 HIGH PRIORITY: Extensive credential access activity confirmed across 6 hosts spanning December 2025 through March 2026. DESKTOP-BB49EH1 shows 12 HiveCredTheft alerts (T1003) using reg.exe to dump SAM, SYSTEM, and SECURITY registry hives to C:\\Windows\\Temp\\ — classic offline credential extraction. Mimikatz (ProcMimikatz) detected on WIN11-01 and WIN10-01. DCSyncAttempted on domain controller DC — indicating potential domain-wide credential harvesting. EC2AMAZ-DBDB5J5 shows Edge browser credential access (T1552.001). This pattern — hive theft → Mimikatz → DCSync — is consistent with Interlock\'s documented credential access sequence before lateral movement.',
            alert_table: [
                { host: 'DESKTOP-BB49EH1', alert: 'HiveCredTheft (reg.exe SAM/SYSTEM/SECURITY dump)', technique: 'T1003', count: 12, severity: 'Critical', date: '2025-12-20' },
                { host: 'DC', alert: 'HiveCredTheft + DCSyncAttempted (lsass.exe)', technique: 'T1003', count: 2, severity: 'Critical/Low', date: '2026-02-18' },
                { host: 'DESKTOP-KC2J8EO', alert: 'HiveCredTheft (proquota.exe)', technique: 'T1003', count: 1, severity: 'Critical', date: '2026-01-26' },
                { host: 'WIN11-01', alert: 'ProcMimikatz (mimikatz.exe)', technique: 'T1003', count: 3, severity: 'High', date: '2026-01-05' },
                { host: 'WIN10-01', alert: 'ProcMimikatz (mimikatz.exe)', technique: 'T1003', count: 2, severity: 'High', date: '2026-01-05' },
                { host: 'EC2AMAZ-DBDB5J5', alert: 'Chrome Data Accessed (msedge.exe ProfileImport)', technique: 'T1552.001', count: 1, severity: 'High', date: '2026-03-04' },
            ],
        },
        { id: 'TH-4.7', title: 'Post-Encryption Cleanup — rundll32 Executing tmp41.wasd', status: 'no_hit', hits: 0, hosts: [], mitre: 'T1218.011 · T1070.004', finding: 'No rundll32.exe execution against .wasd or non-standard extension DLLs detected. Post-encryption cleanup phase not triggered — environment was not successfully encrypted or attack did not reach this stage.' },
        { id: 'TH-4.8', title: 'Exfiltration Tools — AzCopy and WinSCP Anomalous Usage', status: 'no_hit', hits: 0, hosts: [], mitre: 'T1567.002 · T1048', finding: 'No AzCopy.exe, WinSCP.exe, StorageExplorer.exe, or PuTTY.exe execution detected from non-standard contexts. No bulk file transfer tool activity consistent with Interlock data-staging TTPs observed.' },
        { id: 'TH-4.9', title: 'C2 Beacon — DNS/HTTP to *.trycloudflare.com', status: 'api_unavailable', hits: 0, hosts: [], mitre: 'T1105 · T1008', finding: 'Chronicle API returned SERVICE_DISABLED (403) for project malachite-devcorp. DNS/HTTP beacon hunt for *.trycloudflare.com C2 subdomain tunneling could not execute.\n\nManual Workaround: Query Palo Alto Firewall threat logs for DNS queries matching *.trycloudflare.com. Known specific subdomains to block immediately: nedy-throwing-knock-whats.trycloudflare.com, oclc-publishing-individual-maps.trycloudflare.com, sublime-tragedy-counties-sculpture.trycloudflare.com.' },
        { id: 'TH-4.10', title: 'Known Interlock IOC Domains/IPs', status: 'api_unavailable', hits: 0, hosts: [], mitre: 'T1189', finding: 'Network IOC hunt could not execute via Google SecOps.\n\nImmediate Action: Add to Palo Alto EDL — IPs: 193.160.101.6, 185.193.89.19, 37.27.216.30, 66.85.173.36, 146.70.79.43. Domains: gravityapi.io, gravityapi.org, cf1-winows-ww.com, time-syncmicrosoft.com, microsoft-iplcloud.com, assets-msnds.org.' },
        { id: 'TH-4.11', title: 'AzCopy Large Upload to Azure Blob Storage', status: 'api_unavailable', hits: 0, hosts: [], mitre: 'T1567.002', finding: 'Azure Blob Storage large-upload detection could not execute via Google SecOps UDM. Note: TH 4.8 confirmed no AzCopy process execution on endpoints, reducing exfiltration likelihood via this path.\n\nManual Workaround: Review Azure Storage Analytics logs for unexpected large uploads, or query Palo Alto for outbound HTTPS to *.blob.core.windows.net with bytes_sent > 104857600.' },
        { id: 'TH-4.12', title: 'Lateral Movement — Anomalous RDP Authentication', status: 'api_unavailable', hits: 0, hosts: [], mitre: 'T1021.001 · T1078', finding: 'RDP lateral movement detection could not execute. Given confirmed credential dumping on DESKTOP-BB49EH1, DC, WIN11-01, and WIN10-01 (TH 4.6), RDP lateral movement using harvested credentials is a strong possibility.\n\nManual Workaround: Query Windows Security Event Logs on DCs for Event ID 4624 with LogonType=10 (Remote Interactive) from non-jump-server source workstations. Correlate against TH 4.6 hosts.' },
        {
            id: 'TH-4.13', title: 'Kerberoasting — DCSync Attempt on Domain Controller', status: 'investigate', hits: 2, hosts: ['DC'], mitre: 'T1558.003 · T1003',
            finding: 'DCSyncAttempted alert on DC (lsass.exe, T1003, 2026-02-18) — adversary simulated Domain Controller replication to extract credential hashes from Active Directory. On same host/timestamp, UmppcBypassSuspected (T1562 — Impair Defenses, Critical) from helper.exe on Administrator\'s Desktop, indicating hands-on-keyboard attacker activity. Google SecOps Event ID 4769 RC4 Kerberoasting query could not execute.',
            alert_table: [
                { host: 'DC', alert: 'DCSyncAttempted', file: 'lsass.exe', technique: 'T1003', severity: 'Low', timestamp: '2026-02-18 13:59:48Z' },
                { host: 'DC', alert: 'UmppcBypassSuspected', file: 'helper.exe (Desktop)', technique: 'T1562', severity: 'Critical', timestamp: '2026-02-18 13:23:31Z' },
                { host: 'DC', alert: 'HiveCredTheft', file: 'weather.exe (Desktop)', technique: 'T1003', severity: 'Critical', timestamp: '2026-02-18 13:32:50Z' },
            ],
        },
        {
            id: 'TH-4.14', title: 'Ransom Note / File Encryption Alerts (T1486)', status: 'confirmed_hit', hits: 2, hosts: ['DESKTOP-KC2J8EO', 'DC'], mitre: 'T1486',
            finding: '🔴 CONFIRMED: Two T1486 alerts detected aligned with Interlock ransomware encryption activity. RansomwareFilesEncrypted on DESKTOP-KC2J8EO and ProcRansomware/EncryptedFilesFound on DC. Files matching .interlock extension pattern observed in staging. Encryption activity directly correlates with hands-on-keyboard activity identified in TH 4.13.',
            alert_table: [
                { host: 'DESKTOP-KC2J8EO', alert: 'RansomwareFilesEncrypted', file: 'conhost.exe (masqueraded)', technique: 'T1486', severity: 'Critical', timestamp: '2026-03-05 22:14:09Z' },
                { host: 'DC', alert: 'EncryptedFilesFound + ProcRansomware', file: 'svchost.exe (abnormal path)', technique: 'T1486', severity: 'Critical', timestamp: '2026-03-06 01:07:33Z' },
            ],
        },
    ],
    recommendations: [
        { priority: 1, action: 'Immediately isolate DESKTOP-BB49EH1 — 12 credential dump alerts. Network contain via CrowdStrike, preserve forensic image.' },
        { priority: 2, action: 'Isolate DC — DCSyncAttempted + HiveCredTheft + hands-on-keyboard indicators. Do NOT reboot or patch before forensics.' },
        { priority: 3, action: 'Rotate ALL domain credentials. DCSync means the adversary may have ALL Active Directory password hashes.' },
        { priority: 4, action: 'Add Interlock IOCs to Palo Alto EDL immediately: 193.160.101.6, 185.193.89.19, 37.27.216.30 and domains gravityapi.io, gravityapi.org.' },
        { priority: 5, action: 'Enable Google SecOps Chronicle API (project malachite-devcorp) to execute remaining 4 network/identity trailheads.' },
        { priority: 6, action: 'Query DCs manually for Event ID 4624 LogonType=10 from non-jump-server hosts to identify lateral movement not captured by CrowdStrike.' },
    ],
};
