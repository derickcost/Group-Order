import React, { useState } from 'react';
import { UserAccount } from '../types';

interface Props {
  language: 'en' | 'zh' | 'ms';
  onLogin: (user: UserAccount) => void;
  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  onLanguageChange?: (lang: 'en' | 'zh' | 'ms') => void;
}

const translations = {
  en: {
    welcome: 'Welcome to EH Group Buy!',
    subtitle: 'Sign in to join community group buys and save together.',
    login: 'Login',
    register: 'Register',
    username: 'Username',
    password: 'Password',
    fullName: 'Full Name',
    nickname: 'Display Name',
    phone: 'Mobile Phone',
    email: 'Email Address',
    unitNumber: 'Unit Number',
    block: 'Block / Tower',
    ownership: 'Status',
    owner: 'Owner',
    tenant: 'Tenant',
    role: 'Account Type',
    buyer: 'Buyer',
    seller: 'Seller',
    submitLogin: 'Sign In',
    submitRegister: 'Create Account',
    errorInvalid: 'Invalid username or password. Please try again.',
    errorExists: 'This username is already taken. Please choose another.',
    errorRequired: 'Please fill in all required fields (marked with *).',
    pendingApproval: 'Account Pending Approval',
    pendingApprovalDesc: 'Your account has not been approved by the Admin yet. Please wait for authorization before logging in!',
    successTitle: 'Registration Received!',
    successDesc: 'Thank you for registering! Your application is successfully submitted to the Admin. Once approved, you can log in and start participating in the EH Group Buy!',
    backToLogin: 'Back to Login Form',
    adminNotice: 'Or login as Admin using administrative credentials.',
  },
  zh: {
    welcome: '欢迎来到 EH 拼单团购!',
    subtitle: '登录参与社区拼单，享受邻里团购优惠，一起省钱！',
    login: '登录',
    register: '注册',
    username: '用户名',
    password: '密码',
    fullName: '真实姓名',
    nickname: '显示昵称',
    phone: '手机号码',
    email: '电子邮箱',
    unitNumber: '门牌号',
    block: '楼宇号',
    ownership: '所有权',
    owner: '业主',
    tenant: '租客',
    role: '账户类型',
    buyer: '买家',
    seller: '卖家',
    submitLogin: '登 录',
    submitRegister: '提交注册',
    errorInvalid: '用户名或密码无效，请重新输入。',
    errorExists: '该用户名已被占用，请尝试其他。',
    errorRequired: '请填写所有标有 * 的必填信息栏。',
    pendingApproval: '账号等待审核中',
    pendingApprovalDesc: '您的买家账号目前正等待管理员审核批准。审核通过后即可顺利登录！',
    successTitle: '注册已提交审核！',
    successDesc: '太棒了！您的信息已成功提交审核。管理员批准后，您即可登录并开始体验 EH Group Buy 拼单团购的便利与省钱乐趣。',
    backToLogin: '返回登录界面',
    adminNotice: '或使用管理员凭证登录控制后台。',
  },
  ms: {
    welcome: 'Selamat Datang ke EH Group Buy!',
    subtitle: 'Log masuk untuk sertai belian berkumpulan komuniti dan jimat bersama.',
    login: 'Log Masuk',
    register: 'Daftar',
    username: 'Nama Pengguna',
    password: 'Kata Laluan',
    fullName: 'Nama Penuh',
    nickname: 'Nama Paparan',
    phone: 'Nombor Telefon',
    email: 'E-mel',
    unitNumber: 'Nombor Unit',
    block: 'Blok',
    ownership: 'Status Kediaman',
    owner: 'Pemilik',
    tenant: 'Penyewa',
    role: 'Jenis Akaun',
    buyer: 'Pembeli',
    seller: 'Penjual',
    submitLogin: 'Log Masuk',
    submitRegister: 'Hantar Pendaftaran',
    errorInvalid: 'Nama pengguna atau kata laluan tidak sah. Cuba lagi.',
    errorExists: 'Nama pengguna sudah wujud. Sila pilih nama lain.',
    errorRequired: 'Sila isikan semua maklumat wajib (ditandakan dengan *).',
    pendingApproval: 'Akaun Menunggu Kelulusan',
    pendingApprovalDesc: 'Akaun Pembeli anda sedang menunggu kelulusan daripada Admin. Sila tunggu seketika sebelum log masuk!',
    successTitle: 'Pendaftaran Berjaya Dihantar!',
    successDesc: 'Terima kasih kerana mendaftar! Permohonan anda telah berjaya dihantar ke Admin. Setelah diluluskan, anda boleh log masuk dan mula mengalami keseronokan serta penjimatan EH Group Buy!',
    backToLogin: 'Kembali ke Log Masuk',
    adminNotice: 'Atau log masuk sebagai Admin menggunakan kelayakan yang sah.',
  }
};

export const AuthPortal: React.FC<Props> = ({ language, onLogin, users, setUsers, onLanguageChange }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [loginErrorMsg, setLoginErrorMsg] = useState<string | null>(null);

  const t = translations[language] || translations['en'];

  // Login fields
  const [lUser, setLUser] = useState('');
  const [lPass, setLPass] = useState('');

  // Register fields
  const [rUsername, setRUsername] = useState('');
  const [rPassword, setRPassword] = useState('');
  const [rFullName, setRFullName] = useState('');
  const [rNickname, setRNickname] = useState('');
  const [rPhone, setRPhone] = useState('');
  const [rEmail, setREmail] = useState('');
  const [rUnit, setRUnit] = useState('');
  const [rBlock, setRBlock] = useState('');
  const [rOwnership, setROwnership] = useState<'owner' | 'tenant'>('owner');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErrorMsg(null);
    const user = users.find(u => u.username.trim() === lUser.trim() && u.password === lPass);
    if (user) {
      // Check approval for buyer accounts
      if (user.role === 'buyer' && user.approved === false) {
        setLoginErrorMsg(t.pendingApprovalDesc);
        return;
      }
      onLogin(user);
    } else {
      setLoginErrorMsg(t.errorInvalid);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErrorMsg(null);
    if (!rUsername.trim() || !rPassword.trim() || !rFullName.trim() || !rPhone.trim() || !rUnit.trim()) {
      alert(t.errorRequired);
      return;
    }
    
    if (users.find(u => u.username.trim().toLowerCase() === rUsername.trim().toLowerCase())) {
      alert(t.errorExists);
      return;
    }

    const newUser: UserAccount = {
      id: 'usr_' + Date.now().toString(36),
      role: 'buyer', // always registered as buyer
      username: rUsername.trim(),
      password: rPassword,
      fullName: rFullName.trim(),
      nickname: rNickname.trim() || rFullName.trim(),
      phone: rPhone.trim(),
      email: rEmail.trim(),
      unitNumber: rUnit.trim(),
      block: rBlock.trim(),
      ownership: rOwnership,
      approved: false, // Must be approved by admin before login!
    };

    setUsers(prev => [...prev, newUser]);
    setRegistrationSuccess(true);
    setMode('login');
    // Clear out setup
    setRUsername('');
    setRPassword('');
    setRFullName('');
    setRNickname('');
    setRPhone('');
    setREmail('');
    setRUnit('');
    setRBlock('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F4F7F2] font-sans">
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-8 max-w-md w-full relative animate-fade-in text-center">
        
        {/* Language Switcher Bar */}
        <div className="absolute top-6 right-6 flex bg-slate-100 rounded-full p-0.5 border border-slate-200">
          {[
            { code: 'en', label: 'EN' },
            { code: 'zh', label: 'CN' },
            { code: 'ms', label: 'BM' }
          ].map((item) => (
            <button
              type="button"
              key={item.code}
              onClick={() => onLanguageChange?.(item.code as any)}
              className={`px-2.5 py-0.5 text-[10px] font-black rounded-full transition-all cursor-pointer ${
                language === item.code
                  ? 'bg-white text-emerald-800 shadow-3xs border border-slate-200/40'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* BRAND EMBLEM */}
        <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-3xl mb-4 mt-2 shadow-xs">
          📦
        </div>

        <h1 className="text-2xl font-black text-emerald-950 mb-1">{t.welcome}</h1>
        <p className="text-xs font-semibold text-slate-500 mb-6">{t.subtitle}</p>

        {/* REGISTRATION COMPLETED NOTICE POPUP */}
        {registrationSuccess ? (
          <div className="bg-emerald-50 border border-emerald-250 p-5 rounded-2xl text-left space-y-3 mb-6 animate-fade-in">
            <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5 leading-none">
              💚 {t.successTitle}
            </h4>
            <p className="text-xs text-emerald-800 leading-relaxed font-medium">
              {t.successDesc}
            </p>
            <button
              onClick={() => setRegistrationSuccess(false)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 text-xs font-bold shadow-xs transition-all"
            >
              OK, Got It!
            </button>
          </div>
        ) : null}

        {/* ERROR MESSAGES / APPROVAL BLOCKED */}
        {loginErrorMsg && (
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-left space-y-1.5 mb-5 animate-fade-in">
            <h4 className="font-bold text-rose-950 text-xs flex items-center gap-1 leading-none">
              ⚠️ {language === 'zh' ? '登录受阻' : language === 'ms' ? 'Log Masuk Disekat' : 'Login Blocked'}
            </h4>
            <p className="text-[11px] text-rose-700 leading-relaxed font-semibold">
              {loginErrorMsg}
            </p>
          </div>
        )}

        {/* TOGGLE TABS */}
        <div className="flex bg-slate-100 rounded-full p-1 mb-6 border border-slate-205">
          <button
            onClick={() => {
              setMode('login');
              setLoginErrorMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-black rounded-full transition-all ${mode === 'login' ? 'bg-white text-emerald-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {t.login}
          </button>
          <button
            onClick={() => {
              setMode('register');
              setLoginErrorMsg(null);
              setRegistrationSuccess(false);
            }}
            className={`flex-1 py-2 text-xs font-black rounded-full transition-all ${mode === 'register' ? 'bg-white text-emerald-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {t.register}
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.username}</label>
              <input 
                value={lUser} 
                onChange={e => setLUser(e.target.value)} 
                type="text" 
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-[16px] sm:text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 outline-hidden font-bold text-slate-800" 
                placeholder="e.g. admin123"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.password}</label>
              <input 
                value={lPass} 
                onChange={e => setLPass(e.target.value)} 
                type="password" 
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-[16px] sm:text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 outline-hidden font-bold text-slate-800" 
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg mt-2 transition-all cursor-pointer">
              {t.submitLogin}
            </button>
            <p className="text-[10px] text-slate-400 font-semibold text-center mt-3 pt-2 border-t border-slate-100">
              💡 {t.adminNotice} Login with <code className="font-mono text-emerald-700 bg-emerald-50 p-0.5 rounded font-bold">admin123</code> / <code className="font-mono text-emerald-700 bg-emerald-50 p-0.5 rounded font-bold">admin123</code>.
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4 text-left max-h-[55dvh] overflow-y-auto px-1 pr-2 border-slate-100 scrollbar-thin">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.username} *</label>
                <input required value={rUsername} onChange={e => setRUsername(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.password} *</label>
                <input required value={rPassword} onChange={e => setRPassword(e.target.value)} type="password" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800" />
              </div>
            </div>
            
            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.fullName} *</label>
              <input required value={rFullName} onChange={e => setRFullName(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.nickname}</label>
                <input value={rNickname} onChange={e => setRNickname(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800" />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.phone} *</label>
                <input required value={rPhone} onChange={e => setRPhone(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800" placeholder="e.g. +6012345678" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.email}</label>
              <input value={rEmail} onChange={e => setREmail(e.target.value)} type="email" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-semibold text-slate-800" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.block}</label>
                <input value={rBlock} onChange={e => setRBlock(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-semibold text-slate-800" placeholder="e.g. A" />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.unitNumber} *</label>
                <input required value={rUnit} onChange={e => setRUnit(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800" placeholder="e.g. 12-03" />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">{t.ownership}</label>
                <select value={rOwnership} onChange={e => setROwnership(e.target.value as any)} className="w-full border border-slate-200 rounded-xl px-2 py-2 text-[16px] sm:text-sm focus:border-emerald-500 outline-hidden font-bold text-slate-800 bg-white">
                  <option value="owner">{t.owner}</option>
                  <option value="tenant">{t.tenant}</option>
                </select>
              </div>
            </div>

            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg mt-4 transition-all cursor-pointer">
              {t.submitRegister}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
