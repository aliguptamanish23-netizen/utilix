/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  Printer,
  Copy,
  Check,
  Trash2,
  Wifi,
  Mail,
  Phone,
  MessageSquare,
  MapPin,
  User,
  Link2,
  Type,
  Sliders,
  Sparkles,
  Info,
  RefreshCw,
  Eye,
  Settings2,
  AlertTriangle,
  Globe,
  Heading
} from 'lucide-react';

interface QRCodeGeneratorProps {
  tool: any;
}

type QRType = 'url' | 'text' | 'wifi' | 'contact' | 'email' | 'phone' | 'sms' | 'location';

export const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ tool }) => {
  const [activeTab, setActiveTab] = useState<QRType>('url');
  
  // Tab-specific form states
  const [url, setUrl] = useState<string>('https://utilix.app');
  const [text, setText] = useState<string>('Hello from Utilix!');
  
  const [wifiSsid, setWifiSsid] = useState<string>('HomeNetwork');
  const [wifiPassword, setWifiPassword] = useState<string>('securePassword123');
  const [wifiEncryption, setWifiEncryption] = useState<string>('WPA');

  const [vcardName, setVcardName] = useState<string>('Alex Johnson');
  const [vcardPhone, setVcardPhone] = useState<string>('+1 (555) 019-2834');
  const [vcardEmail, setVcardEmail] = useState<string>('alex@example.com');
  const [vcardOrg, setVcardOrg] = useState<string>('Utilix Studio');
  const [vcardTitle, setVcardTitle] = useState<string>('Lead Engineer');
  const [vcardAddress, setVcardAddress] = useState<string>('123 Tech Boulevard, Suite 500');
  const [vcardUrl, setVcardUrl] = useState<string>('https://utilix.app');

  const [emailAddress, setEmailAddress] = useState<string>('support@example.com');
  const [emailSubject, setEmailSubject] = useState<string>('Inquiry about Utilix');
  const [emailBody, setEmailBody] = useState<string>('Hello, I would like to learn more about the offline-first Utilix platform.');

  const [phoneNumber, setPhoneNumber] = useState<string>('+15550192834');

  const [smsPhone, setSmsPhone] = useState<string>('+15550192834');
  const [smsMessage, setSmsMessage] = useState<string>('Please call me back when you get a moment.');

  const [locLat, setLocLat] = useState<string>('37.7749');
  const [locLng, setLocLng] = useState<string>('-122.4194');
  const [locAddress, setLocAddress] = useState<string>('San Francisco, CA');
  const [locMode, setLocMode] = useState<'coords' | 'address'>('address');

  // Design/Style States
  const [size, setSize] = useState<number>(512);
  const [fgColor, setFgColor] = useState<string>('#0f172a'); // slate-900
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('Q');
  const [margin, setMargin] = useState<number>(4);

  // Interaction States
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Compute final QR payload
  const getPayload = (): string => {
    switch (activeTab) {
      case 'url': {
        if (!url.trim()) return '';
        let finalUrl = url.trim();
        if (!/^https?:\/\//i.test(finalUrl)) {
          finalUrl = 'https://' + finalUrl;
        }
        return finalUrl;
      }
      case 'text':
        return text;
      case 'wifi': {
        if (!wifiSsid.trim()) return '';
        const esc = (val: string) => val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/:/g, '\\:').replace(/,/g, '\\,');
        return `WIFI:S:${esc(wifiSsid)};T:${wifiEncryption};P:${esc(wifiPassword)};;`;
      }
      case 'contact': {
        if (!vcardName.trim()) return '';
        const nameParts = vcardName.trim().split(' ');
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
        const firstName = nameParts.slice(0, nameParts.length - 1).join(' ') || nameParts[0];
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${lastName};${firstName};;;`,
          `FN:${vcardName.trim()}`,
          vcardOrg.trim() ? `ORG:${vcardOrg.trim()}` : '',
          vcardTitle.trim() ? `TITLE:${vcardTitle.trim()}` : '',
          vcardPhone.trim() ? `TEL;TYPE=CELL:${vcardPhone.trim()}` : '',
          vcardEmail.trim() ? `EMAIL;TYPE=PREF,INTERNET:${vcardEmail.trim()}` : '',
          vcardAddress.trim() ? `ADR;TYPE=WORK:;;${vcardAddress.trim()};;;;` : '',
          vcardUrl.trim() ? `URL:${vcardUrl.trim()}` : '',
          'END:VCARD'
        ].filter(Boolean).join('\n');
      }
      case 'email': {
        if (!emailAddress.trim()) return '';
        const subject = encodeURIComponent(emailSubject.trim());
        const body = encodeURIComponent(emailBody.trim());
        return `mailto:${emailAddress.trim()}?subject=${subject}&body=${body}`;
      }
      case 'phone': {
        if (!phoneNumber.trim()) return '';
        return `tel:${phoneNumber.trim()}`;
      }
      case 'sms': {
        if (!smsPhone.trim()) return '';
        return `SMSTO:${smsPhone.trim()}:${smsMessage}`;
      }
      case 'location': {
        if (locMode === 'coords') {
          if (!locLat.trim() || !locLng.trim()) return '';
          return `https://www.google.com/maps/search/?api=1&query=${locLat.trim()},${locLng.trim()}`;
        } else {
          if (!locAddress.trim()) return '';
          return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locAddress.trim())}`;
        }
      }
      default:
        return '';
    }
  };

  const payload = getPayload();

  // Render QR Code onto the Canvas element
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!payload) {
      // Clear canvas if payload is empty
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setGenerationError('Please fill in the required fields to generate a QR Code.');
      return;
    }

    setGenerationError(null);

    QRCode.toCanvas(
      canvas,
      payload,
      {
        width: size,
        margin: margin,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: errorCorrection,
      },
      (error) => {
        if (error) {
          console.error('QR Code generation error:', error);
          setGenerationError('Error compiling QR Code. Your payload might be too large for this correction level.');
        }
      }
    );
  }, [
    payload,
    size,
    fgColor,
    bgColor,
    errorCorrection,
    margin
  ]);

  // Download logic
  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `utilix-qrcode-${activeTab}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSVG = () => {
    if (!payload) return;

    QRCode.toString(
      payload,
      {
        type: 'svg',
        width: size,
        margin: margin,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: errorCorrection,
      },
      (err, svgString) => {
        if (err) {
          console.error('Error generating SVG:', err);
          return;
        }
        const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const dlUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = dlUrl;
        link.download = `utilix-qrcode-${activeTab}.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(dlUrl);
      }
    );
  };

  const handleCopyPayload = () => {
    if (!payload) return;
    navigator.clipboard.writeText(payload);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const handleClearForm = () => {
    switch (activeTab) {
      case 'url':
        setUrl('');
        break;
      case 'text':
        setText('');
        break;
      case 'wifi':
        setWifiSsid('');
        setWifiPassword('');
        break;
      case 'contact':
        setVcardName('');
        setVcardPhone('');
        setVcardEmail('');
        setVcardOrg('');
        setVcardTitle('');
        setVcardAddress('');
        setVcardUrl('');
        break;
      case 'email':
        setEmailAddress('');
        setEmailSubject('');
        setEmailBody('');
        break;
      case 'phone':
        setPhoneNumber('');
        break;
      case 'sms':
        setSmsPhone('');
        setSmsMessage('');
        break;
      case 'location':
        setLocLat('');
        setLocLng('');
        setLocAddress('');
        break;
    }
  };

  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    const dataUrl = canvas.toDataURL('image/png');
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Print QR Code - Utilix</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 90vh;
                margin: 0;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                color: #0f172a;
                background-color: #ffffff;
                text-align: center;
              }
              .container {
                border: 2px dashed #cbd5e1;
                border-radius: 24px;
                padding: 40px;
                max-width: 500px;
                box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
              }
              img {
                width: 320px;
                height: 320px;
                object-fit: contain;
                margin-bottom: 24px;
              }
              h2 {
                font-size: 24px;
                font-weight: 800;
                margin: 0 0 8px 0;
                letter-spacing: -0.025em;
              }
              p {
                font-size: 14px;
                color: #64748b;
                margin: 0 0 16px 0;
              }
              .footer {
                font-size: 11px;
                color: #94a3b8;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                font-weight: 700;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <img src="${dataUrl}" alt="QR Code" />
              <h2>Scan QR Code</h2>
              <p>Type: ${activeTab.toUpperCase()} | Generated securely via Utilix</p>
              <div class="footer">UTILIX.APP • OFFLINE FIRST</div>
            </div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                  window.close();
                }, 300);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const tabsMeta: { id: QRType; label: string; icon: any; placeholder: string }[] = [
    { id: 'url', label: 'Website URL', icon: Link2, placeholder: 'https://example.com' },
    { id: 'text', label: 'Plain Text', icon: Type, placeholder: 'Write some text...' },
    { id: 'wifi', label: 'Wi-Fi Network', icon: Wifi, placeholder: 'Configure credentials...' },
    { id: 'contact', label: 'Contact (vCard)', icon: User, placeholder: 'vCard Details...' },
    { id: 'email', label: 'Email', icon: Mail, placeholder: 'Draft email structure...' },
    { id: 'phone', label: 'Phone Call', icon: Phone, placeholder: 'Enter phone number...' },
    { id: 'sms', label: 'SMS Message', icon: MessageSquare, placeholder: 'Draft text message...' },
    { id: 'location', label: 'Location Map', icon: MapPin, placeholder: 'Map Coordinates/Address...' }
  ];

  return (
    <div className="w-full flex flex-col gap-8" id="qrcode-generator-workspace">
      
      {/* Tab Navigation Segment */}
      <div className="flex overflow-x-auto pb-1 scrollbar-thin">
        <div className="flex p-1.5 bg-slate-100/80 dark:bg-slate-900/60 rounded-2xl border border-slate-200/40 dark:border-slate-800/60 w-full min-w-max gap-1">
          {tabsMeta.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id);
                  setGenerationError(null);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-sans transition-all cursor-pointer select-none ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/30'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form Column */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Active Input Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-1.5 h-5 bg-blue-600 dark:bg-blue-500 rounded-full" />
                QR Code Content
              </h3>
              {payload && (
                <button
                  onClick={handleClearForm}
                  className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors py-1 px-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                  title="Clear form inputs"
                >
                  <Trash2 size={13} />
                  <span>Clear Inputs</span>
                </button>
              )}
            </div>

            {/* TAB FORMS */}
            <div className="space-y-4">
              
              {/* URL */}
              {activeTab === 'url' && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Website Link (URL)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                      <Link2 size={16} className="text-slate-400" />
                    </div>
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="e.g., https://utilix.app"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400">Scanners will automatically launch this website when the QR is read.</span>
                </div>
              )}

              {/* Text */}
              {activeTab === 'text' && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Plain Text Raw Content</label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter any static message, description, or serial keys you'd like to encode..."
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans resize-none"
                  />
                  <span className="text-[11px] text-slate-400">Perfect for encoding offline notes, codes, passwords, or encrypted tokens.</span>
                </div>
              )}

              {/* Wi-Fi */}
              {activeTab === 'wifi' && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Network Name (SSID)</label>
                    <input
                      type="text"
                      value={wifiSsid}
                      onChange={(e) => setWifiSsid(e.target.value)}
                      placeholder="e.g., MyHomeWifi_5G"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Wi-Fi Password</label>
                      <input
                        type="text"
                        value={wifiPassword}
                        onChange={(e) => setWifiPassword(e.target.value)}
                        placeholder="Leave blank for open networks"
                        disabled={wifiEncryption === 'nopass'}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans disabled:opacity-50"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Security Protocol</label>
                      <select
                        value={wifiEncryption}
                        onChange={(e) => setWifiEncryption(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans cursor-pointer"
                      >
                        <option value="WPA">WPA/WPA2/WPA3 (Standard)</option>
                        <option value="WEP">WEP (Legacy)</option>
                        <option value="nopass">Unsecured / Open Network</option>
                      </select>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 block">Scanning devices will automatically connect to this Wi-Fi network without requiring manual password entries.</span>
                </div>
              )}

              {/* Contact (vCard) */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Full Name *</label>
                      <input
                        type="text"
                        value={vcardName}
                        onChange={(e) => setVcardName(e.target.value)}
                        placeholder="e.g., Alex Johnson"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Phone Number</label>
                      <input
                        type="text"
                        value={vcardPhone}
                        onChange={(e) => setVcardPhone(e.target.value)}
                        placeholder="e.g., +15551234567"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        value={vcardEmail}
                        onChange={(e) => setVcardEmail(e.target.value)}
                        placeholder="e.g., alex@example.com"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Company / Org</label>
                      <input
                        type="text"
                        value={vcardOrg}
                        onChange={(e) => setVcardOrg(e.target.value)}
                        placeholder="e.g., Utilix Labs"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Title</label>
                      <input
                        type="text"
                        value={vcardTitle}
                        onChange={(e) => setVcardTitle(e.target.value)}
                        placeholder="e.g., Senior Systems Analyst"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Website URL</label>
                      <input
                        type="text"
                        value={vcardUrl}
                        onChange={(e) => setVcardUrl(e.target.value)}
                        placeholder="e.g., https://utilix.app"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Physical Work Address</label>
                    <input
                      type="text"
                      value={vcardAddress}
                      onChange={(e) => setVcardAddress(e.target.value)}
                      placeholder="e.g., San Francisco, CA"
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 block">Scanning devices will prompt the user to instantly save this contact profile into their address book.</span>
                </div>
              )}

              {/* Email */}
              {activeTab === 'email' && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Recipient Email Address</label>
                    <input
                      type="email"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="e.g., target@example.com"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email Subject</label>
                    <input
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="e.g., General Feedback"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email Message Body</label>
                    <textarea
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      placeholder="Draft pre-filled mail body content here..."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Phone */}
              {activeTab === 'phone' && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Recipient Phone Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g., +15551234567"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                  />
                  <span className="text-[11px] text-slate-400">Scanners will automatically launch the cellular dialer loaded with this phone number.</span>
                </div>
              )}

              {/* SMS */}
              {activeTab === 'sms' && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Phone Number</label>
                    <input
                      type="tel"
                      value={smsPhone}
                      onChange={(e) => setSmsPhone(e.target.value)}
                      placeholder="e.g., +15551234567"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pre-defined SMS Message</label>
                    <textarea
                      value={smsMessage}
                      onChange={(e) => setSmsMessage(e.target.value)}
                      placeholder="Type the message that will populate in the user's SMS client..."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Location */}
              {activeTab === 'location' && (
                <div className="space-y-4">
                  <div className="flex border-b border-slate-100 dark:border-slate-800/80 pb-3 gap-4">
                    <button
                      type="button"
                      onClick={() => setLocMode('address')}
                      className={`text-xs font-bold pb-2 transition-all cursor-pointer ${
                        locMode === 'address'
                          ? 'border-b-2 border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-400 font-extrabold'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      Physical Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocMode('coords')}
                      className={`text-xs font-bold pb-2 transition-all cursor-pointer ${
                        locMode === 'coords'
                          ? 'border-b-2 border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-400 font-extrabold'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      Geographical Coordinates
                    </button>
                  </div>

                  {locMode === 'coords' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Latitude</label>
                        <input
                          type="text"
                          value={locLat}
                          onChange={(e) => setLocLat(e.target.value)}
                          placeholder="e.g., 37.7749"
                          className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Longitude</label>
                        <input
                          type="text"
                          value={locLng}
                          onChange={(e) => setLocLng(e.target.value)}
                          placeholder="e.g., -122.4194"
                          className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Full Address / Landmark Location</label>
                      <input
                        type="text"
                        value={locAddress}
                        onChange={(e) => setLocAddress(e.target.value)}
                        placeholder="e.g., Eiffel Tower, Paris, France"
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-sans"
                      />
                    </div>
                  )}
                  <span className="text-[11px] text-slate-400 block">Scanners will launch Google Maps pinpointed immediately to the specified coordinate location or physical address.</span>
                </div>
              )}

            </div>
          </div>

          {/* Design & Style Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <Settings2 size={16} className="text-blue-600 dark:text-blue-500" />
              Customize Appearance
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Foreground Color Picker */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Foreground (Dark)</label>
                  <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">{fgColor.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-12 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer p-0.5 overflow-hidden"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {['#0f172a', '#1e3a8a', '#065f46', '#701a75', '#9f1239'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setFgColor(c)}
                        className="w-6 h-6 rounded-md border border-white/20 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Background Color Picker */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Background (Light)</label>
                  <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">{bgColor.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-12 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer p-0.5 overflow-hidden"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {['#ffffff', '#f8fafc', '#f1f5f9', '#fef2f2', '#f0fdf4'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setBgColor(c)}
                        className="w-6 h-6 rounded-md border border-slate-200 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* Sizes & Margins Slider row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 dark:border-slate-800/80 pt-5">
              
              {/* QR Size slider */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">QR Code Image Size</label>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">{size} &times; {size} px</span>
                </div>
                <input
                  type="range"
                  min={128}
                  max={1024}
                  step={32}
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex gap-2">
                  {[256, 512, 1024].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-md border transition-all cursor-pointer ${
                        size === s
                          ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30'
                          : 'bg-slate-50 dark:bg-slate-800/50 text-slate-400 border-slate-200/40 dark:border-slate-700/80 hover:text-slate-700'
                      }`}
                    >
                      {s}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Margin Control Slider */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Margin (Quiet Zone)</label>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">{margin} modules</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={margin}
                  onChange={(e) => setMargin(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-[10px] text-slate-400 leading-normal">White spacing border modules surrounding the barcode matrix.</span>
              </div>

            </div>

            {/* Error Correction Level Segment */}
            <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Error Correction Capacity</label>
                <div className="flex items-center gap-1 text-slate-400">
                  <Info size={12} />
                  <span className="text-[10px] font-medium">Allows scanning even when partially damaged</span>
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-100 dark:border-slate-800/60">
                {(['L', 'M', 'Q', 'H'] as const).map((level) => {
                  const desc = {
                    L: '7% recovery',
                    M: '15% recovery',
                    Q: '25% recovery',
                    H: '30% recovery'
                  }[level];
                  const isActive = errorCorrection === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setErrorCorrection(level)}
                      className={`flex flex-col items-center justify-center py-2.5 rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-900/60 text-blue-600 dark:text-blue-400 shadow-3xs'
                          : 'bg-transparent border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="text-sm font-black font-sans">{level}</span>
                      <span className="text-[9px] font-medium tracking-tight opacity-80 mt-0.5">{desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* Right Output/Preview Column */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Main Visual QR Display Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6 items-center">
            
            <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest self-start">Live Interactive Preview</span>

            {/* Outer Container containing Canvas */}
            <div className="relative border border-slate-100 dark:border-slate-800/60 rounded-3xl p-6 bg-slate-50 dark:bg-slate-950/40 w-full flex items-center justify-center min-h-[280px]">
              {generationError ? (
                <div className="flex flex-col items-center justify-center text-center p-6 max-w-xs gap-3">
                  <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400">
                    <QrCode size={36} className="opacity-40 animate-pulse" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 leading-relaxed">
                    {generationError}
                  </span>
                </div>
              ) : (
                <div className="relative flex flex-col items-center max-w-full">
                  <canvas
                    ref={canvasRef}
                    className="max-w-full aspect-square border border-black/5 dark:border-white/5 rounded-2xl shadow-md cursor-zoom-in"
                    title="Right-click to save manually"
                  />
                  <span className="text-[10px] text-slate-400 font-medium mt-3 uppercase tracking-wider">HD Vector Generation</span>
                </div>
              )}
            </div>

            {/* Utility Data Stats panel */}
            {!generationError && payload && (
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl w-full flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>DATA PAYLOAD LENGTH</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{payload.length} chars</span>
                </div>
                {/* Visual bar tracker */}
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800/60 overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (payload.length / 1000) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400 font-medium">
                  <span className="truncate max-w-[200px]" title={payload}>Payload: "{payload}"</span>
                  <button
                    onClick={handleCopyPayload}
                    className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer font-bold"
                  >
                    {copiedPayload ? <Check size={10} className="text-green-500" /> : <Copy size={10} />}
                    <span>{copiedPayload ? 'Copied' : 'Copy Payload'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quick Export Downloads Matrix */}
            {!generationError && payload && (
              <div className="flex flex-col gap-3.5 w-full">
                
                {/* Primary Action Buttons */}
                <div className="grid grid-cols-2 gap-3 w-full">
                  
                  {/* PNG Download */}
                  <button
                    onClick={handleDownloadPNG}
                    className="py-3 px-5 rounded-2xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-extrabold text-xs tracking-wider transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2 uppercase"
                  >
                    <Download size={14} />
                    <span>Download PNG</span>
                  </button>

                  {/* SVG Download */}
                  <button
                    onClick={handleDownloadSVG}
                    className="py-3 px-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-extrabold text-xs tracking-wider transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-2 uppercase"
                  >
                    <Download size={14} />
                    <span>Download SVG</span>
                  </button>

                </div>

                {/* Print button */}
                <button
                  onClick={handlePrint}
                  className="py-3 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Printer size={14} />
                  <span>Print Custom QR Sheet</span>
                </button>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Structured Informative Guide Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-8 md:p-12 shadow-xs mt-4">
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <QrCode className="text-blue-500" />
            The Ultimate Guide to QR Codes & Best Scanning Practices
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">What is a QR Code?</h3>
              <p>
                A Quick Response (QR) code is a highly versatile two-dimensional matrix barcode originally invented in 1994 by the Japanese automotive company Denso Wave. Unlike standard linear barcodes that can only be read horizontally, QR codes encode information both horizontally and vertically, allowing them to hold up to 300 times more data in the same space.
              </p>
              
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Understanding Error Correction Levels</h3>
              <p>
                QR codes contain Reed-Solomon mathematical error correction redundancy that allows scanners to decode the data correctly even if the image is partially torn, dirty, or obscured.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><b>Level L (Low):</b> Can reconstruct up to <b>7%</b> of damaged data. Best for clean digital screen displays.</li>
                <li><b>Level M (Medium):</b> Reconstructs up to <b>15%</b>. Standard compromise for generic printing.</li>
                <li><b>Level Q (Quartile):</b> Reconstructs up to <b>25%</b>. Recommended for physical environments prone to wear.</li>
                <li><b>Level H (High):</b> Reconstructs up to <b>30%</b>. Ideal if you plan to embed a custom logo in the center.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Best Practices for Customizing QR Codes</h3>
              <p>
                To guarantee maximum readability across all smartphone models and scanner applications, keep these vital design principles in mind:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <b>Maintain High Contrast:</b> Always keep the foreground color significantly darker than the background. Light QR codes on dark backgrounds (inverted) might fail to scan on older readers.
                </li>
                <li>
                  <b>Sufficient Quiet Zone:</b> Leave the Margin setting at 3 or 4 modules. This border zone acts as negative space that tells the camera where the barcode starts and ends.
                </li>
                <li>
                  <b>Don't Overcrowd:</b> Encoding large blocks of text causes the matrix squares to become extremely dense, requiring high-resolution printing and optimal lighting to scan successfully. Keep links and text as brief as possible.
                </li>
                <li>
                  <b>Test Before Printing:</b> Always scan your generated QR code from a mobile screen under various lighting conditions before initiating a large print run.
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default QRCodeGenerator;
