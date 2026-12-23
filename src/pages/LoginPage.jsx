import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../api/authApi';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Crown,
  Gem,
  LogOut,
  Sparkles,
  ShieldCheck,
  House,
  Palette,
  User
} from 'lucide-react';

export function LoginPage({ navigateTo }) {
  const { user, isAuthenticated, login, loginWithGoogle, register, logout } = useAuth();
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmailOrPhone, setForgotEmailOrPhone] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');
  const [forgotDemoOtp, setForgotDemoOtp] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');

  // Form states
  const [loginInput, setLoginInput] = useState({
    emailOrPhone: '',
    password: '',
    rememberMe: true,
  });

  const [registerInput, setRegisterInput] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    role: 'Customer',
    agreeTerms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginInput.emailOrPhone.trim()) {
      setErrorMsg('Vui lòng nhập địa chỉ Email hoặc Số điện thoại.');
      return;
    }
    if (!loginInput.password) {
      setErrorMsg('Vui lòng nhập mật khẩu tài khoản.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(loginInput.emailOrPhone.trim(), loginInput.password);
      setSuccessMsg(`Đăng nhập thành công! Chào mừng ${res.user.fullName}`);
      setTimeout(() => {
        if (res.user?.role === 'Admin') {
          navigateTo('admin');
        } else {
          navigateTo('customer');
        }
      }, 900);
    } catch (err) {
      setErrorMsg(err.message || 'Email, số điện thoại hoặc mật khẩu chưa chính xác.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!registerInput.fullName.trim()) {
      setErrorMsg('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (!registerInput.email.trim()) {
      setErrorMsg('Vui lòng cung cấp địa chỉ email.');
      return;
    }
    if (!registerInput.phoneNumber.trim()) {
      setErrorMsg('Vui lòng cung cấp số điện thoại liên hệ.');
      return;
    }
    if (!registerInput.password || registerInput.password.length < 6) {
      setErrorMsg('Mật khẩu cần có tối thiểu 6 ký tự.');
      return;
    }
    if (registerInput.password !== registerInput.confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp với mật khẩu đã nhập.');
      return;
    }
    if (!registerInput.agreeTerms) {
      setErrorMsg('Vui lòng đồng ý với điều khoản sử dụng và chính sách bảo mật.');
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        fullName: registerInput.fullName.trim(),
        email: registerInput.email.trim(),
        phoneNumber: registerInput.phoneNumber.trim(),
        password: registerInput.password,
      });
      setSuccessMsg(res.message || 'Đăng ký thành công! Đang chuyển hướng...');
      setTimeout(() => {
        if (navigateTo) {
          navigateTo('customer');
        }
      }, 600);
    } catch (err) {
      setErrorMsg(err.message || 'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setErrorMsg('Chưa cấu hình VITE_GOOGLE_CLIENT_ID trong môi trường FE.');
      return;
    }
    if (!window.google?.accounts?.id) {
      setErrorMsg('Không thể tải Google Identity Services. Vui lòng thử lại.');
      return;
    }

    setGoogleLoading(true);
    setErrorMsg('');
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const base64Url = response.credential.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(
            atob(base64)
              .split('')
              .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          );
          const payload = JSON.parse(jsonPayload);

          const result = await loginWithGoogle({
            idToken: response.credential,
            email: payload.email,
            fullName: payload.name || payload.email?.split('@')[0],
            googleId: payload.sub,
            avatarUrl: payload.picture,
          });
          setSuccessMsg('Đăng nhập bằng tài khoản Google thành công!');
          setTimeout(() => {
            if (navigateTo) {
              navigateTo(result?.user?.role === 'Admin' ? 'admin' : 'customer');
            }
          }, 600);
        } catch (err) {
          setErrorMsg(err.message || 'Đăng nhập bằng tài khoản Google không thành công. Vui lòng thử lại.');
        } finally {
          setGoogleLoading(false);
        }
      },
    });
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        setGoogleLoading(false);
      }
    });
  };

  return (
    <div className="smart-split-auth">
      {/* ================= CỘT TRÁI: HÌNH ẢNH KHÔNG GIAN RÈM CAO CẤP ================= */}
      <div className="smart-auth-visual">
        <img
          src="/assets/login-backdrop.jpg"
          alt="Không gian rèm cửa UniVeloria"
          className="smart-auth-bg-img"
        />
        <div className="smart-auth-overlay-top" />
        <div className="smart-auth-overlay-bottom" />

        {/* Tiêu đề thương hiệu góc trên bên trái */}
        <div className="smart-visual-brand-header">
          <h1 className="smart-visual-title">UniVeloria</h1>
          <p className="smart-visual-subtitle">Thấu hiểu không gian, nâng tầm tổ ấm.</p>
        </div>

        {/* Chú thích bản quyền góc dưới bên trái */}
        <div className="smart-visual-brand-footer">
          <p>© 2026 UNIVELORIA®. Bản quyền đã được bảo lưu.</p>
        </div>
      </div>

      {/* ================= CỘT PHẢI: KHUNG ĐĂNG NHẬP / ĐĂNG KÝ ================= */}
      <div className="smart-auth-panel">
        {/* Nút quay về trang chủ */}
        <div className="smart-auth-topbar">
          <button
            type="button"
            className="smart-back-pill"
            onClick={() => navigateTo('home')}
            title="Quay về trang chủ Không Gian Sống"
          >
            <ArrowLeft size={15} />
            <span>TRANG CHỦ</span>
          </button>
        </div>

        {/* Khung nội dung chính */}
        <div className="smart-auth-center">
          {isAuthenticated && user ? (
            /* ================= TRẠNG THÁI ĐÃ ĐĂNG NHẬP ================= */
            <div className="smart-logged-card">
              <div className="smart-logged-avatar">
                <Crown size={28} />
              </div>
              <h2 className="smart-auth-heading">Chào mừng trở lại!</h2>
              <p className="smart-auth-subheading">
                Bạn hiện đang đăng nhập với vai trò{' '}
                <strong className="smart-role-tag">
                  {user.role === 'Admin' ? '👑 Quản Trị Viên (Admin)' : 'Khách Hàng'}
                </strong>
              </p>

              <div className="smart-user-details">
                <div className="detail-row">
                  <span>Họ và tên:</span>
                  <strong>{user.fullName}</strong>
                </div>
                <div className="detail-row">
                  <span>Địa chỉ email:</span>
                  <strong>{user.email}</strong>
                </div>
                {user.phoneNumber && (
                  <div className="detail-row">
                    <span>Số điện thoại:</span>
                    <strong>{user.phoneNumber}</strong>
                  </div>
                )}
              </div>

              <div className="smart-logged-actions">
                {user.role === 'Admin' ? (
                  <button
                    type="button"
                    className="smart-btn-primary"
                    onClick={() => navigateTo('admin')}
                  >
                    <Crown size={16} />
                    <span>TRANG QUẢN TRỊ (ADMIN)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="smart-btn-primary"
                    onClick={() => navigateTo('customer')}
                  >
                    <User size={16} />
                    <span>VÀO TRANG KHÁCH HÀNG</span>
                  </button>
                )}
                <button
                  type="button"
                  className="smart-btn-secondary"
                  onClick={() => navigateTo('home')}
                >
                  <House size={16} />
                  <span>VỀ TRANG CHỦ</span>
                </button>
                <button
                  type="button"
                  className="smart-btn-outline"
                  onClick={() => {
                    logout();
                    setSuccessMsg('Đã đăng xuất tài khoản an toàn.');
                  }}
                >
                  <LogOut size={16} />
                  <span>ĐĂNG XUẤT</span>
                </button>
              </div>
            </div>
          ) : (
            /* ================= FORM ĐĂNG NHẬP / ĐĂNG KÝ ================= */
            <div className="smart-form-container">
              {tab === 'login' ? (
                <>
                  <h2 className="smart-auth-heading">Chào mừng trở lại</h2>
                  <p className="smart-auth-subheading">Vui lòng nhập thông tin để đăng nhập tài khoản.</p>

                  {/* Đăng nhập với Google */}
                  <button
                    type="button"
                    className="smart-google-btn"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading}
                  >
                    <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>{googleLoading ? 'Đang kết nối Google...' : 'Tiếp tục với Google'}</span>
                  </button>

                  {/* Phân cách */}
                  <div className="smart-divider">
                    <span className="smart-divider-line" />
                    <span className="smart-divider-text">hoặc đăng nhập bằng email</span>
                    <span className="smart-divider-line" />
                  </div>

                  {/* Thông báo lỗi / thành công */}
                  {errorMsg && (
                    <div className="smart-alert smart-alert-error">
                      <AlertCircle size={16} />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                  {successMsg && (
                    <div className="smart-alert smart-alert-success">
                      <CheckCircle2 size={16} />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  {/* Biểu mẫu đăng nhập */}
                  <form onSubmit={handleLoginSubmit} className="smart-auth-form">
                    <div className="smart-field">
                      <label htmlFor="login-email">Địa chỉ Email hoặc SĐT</label>
                      <input
                        id="login-email"
                        type="text"
                        placeholder="Nhập địa chỉ email hoặc số điện thoại"
                        value={loginInput.emailOrPhone}
                        onChange={(e) =>
                          setLoginInput({ ...loginInput, emailOrPhone: e.target.value })
                        }
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="smart-field">
                      <label htmlFor="login-password">Mật khẩu</label>
                      <div className="smart-input-with-icon">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Nhập mật khẩu của bạn"
                          value={loginInput.password}
                          onChange={(e) =>
                            setLoginInput({ ...loginInput, password: e.target.value })
                          }
                          autoComplete="current-password"
                          required
                        />
                        <button
                          type="button"
                          className="smart-toggle-eye"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label="Ẩn / Hiện mật khẩu"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="smart-row-options">
                      <label className="smart-checkbox-label">
                        <input
                          type="checkbox"
                          checked={loginInput.rememberMe}
                          onChange={(e) =>
                            setLoginInput({ ...loginInput, rememberMe: e.target.checked })
                          }
                        />
                        <span className="smart-checkbox-box" />
                        <span>Ghi nhớ đăng nhập</span>
                      </label>
                      <a
                        href="#forgot-password"
                        className="smart-forgot-link"
                        onClick={(e) => {
                          e.preventDefault();
                          setForgotStep(1);
                          setForgotError('');
                          setForgotDemoOtp('');
                          setForgotOtp('');
                          setForgotNewPass('');
                          setForgotConfirmPass('');
                          setShowForgotModal(true);
                        }}
                      >
                        Quên mật khẩu?
                      </a>
                    </div>

                    <button
                      type="submit"
                      className="smart-submit-btn"
                      disabled={loading}
                    >
                      {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
                    </button>
                  </form>

                  <div className="smart-switch-auth">
                    <span>Chưa có tài khoản? </span>
                    <button
                      type="button"
                      className="smart-switch-btn"
                      onClick={() => {
                        setTab('register');
                        setErrorMsg('');
                        setSuccessMsg('');
                      }}
                    >
                      Đăng ký ngay
                    </button>
                  </div>
                </>
              ) : (
                /* ================= FORM ĐĂNG KÝ TÀI KHOẢN MỚI ================= */
                <>
                  <h2 className="smart-auth-heading">Tạo tài khoản mới</h2>
                  <p className="smart-auth-subheading">Vui lòng điền thông tin để đăng ký tài khoản thành viên.</p>

                  {/* Thông báo lỗi / thành công */}
                  {errorMsg && (
                    <div className="smart-alert smart-alert-error">
                      <AlertCircle size={16} />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                  {successMsg && (
                    <div className="smart-alert smart-alert-success">
                      <CheckCircle2 size={16} />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleRegisterSubmit} className="smart-auth-form">
                    <div className="smart-field">
                      <label htmlFor="reg-name">Họ và tên</label>
                      <input
                        id="reg-name"
                        type="text"
                        placeholder="Ví dụ: Nguyễn Văn A"
                        value={registerInput.fullName}
                        onChange={(e) =>
                          setRegisterInput({ ...registerInput, fullName: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="smart-field">
                      <label htmlFor="reg-email">Địa chỉ Email</label>
                      <input
                        id="reg-email"
                        type="email"
                        placeholder="Ví dụ: univeloria@gmail.com"
                        value={registerInput.email}
                        onChange={(e) =>
                          setRegisterInput({ ...registerInput, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="smart-field">
                      <label htmlFor="reg-phone">Số điện thoại</label>
                      <input
                        id="reg-phone"
                        type="tel"
                        placeholder="Ví dụ: 0334713541"
                        value={registerInput.phoneNumber}
                        onChange={(e) =>
                          setRegisterInput({ ...registerInput, phoneNumber: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="smart-field">
                      <label htmlFor="reg-pass">Mật khẩu</label>
                      <div className="smart-input-with-icon">
                        <input
                          id="reg-pass"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Tối thiểu 6 ký tự"
                          value={registerInput.password}
                          onChange={(e) =>
                            setRegisterInput({ ...registerInput, password: e.target.value })
                          }
                          required
                        />
                        <button
                          type="button"
                          className="smart-toggle-eye"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="smart-field">
                      <label htmlFor="reg-confirm">Xác nhận mật khẩu</label>
                      <div className="smart-input-with-icon">
                        <input
                          id="reg-confirm"
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="Nhập lại mật khẩu vừa đặt"
                          value={registerInput.confirmPassword}
                          onChange={(e) =>
                            setRegisterInput({ ...registerInput, confirmPassword: e.target.value })
                          }
                          required
                        />
                        <button
                          type="button"
                          className="smart-toggle-eye"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="smart-row-options">
                      <label className="smart-checkbox-label">
                        <input
                          type="checkbox"
                          checked={registerInput.agreeTerms}
                          onChange={(e) =>
                            setRegisterInput({ ...registerInput, agreeTerms: e.target.checked })
                          }
                          required
                        />
                        <span className="smart-checkbox-box" />
                        <span>Tôi đồng ý với Điều khoản dịch vụ & Chính sách bảo mật</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="smart-submit-btn"
                      disabled={loading}
                    >
                      {loading ? 'Đang tạo tài khoản...' : 'Đăng Ký Tài Khoản'}
                    </button>
                  </form>

                  <div className="smart-switch-auth">
                    <span>Đã có tài khoản? </span>
                    <button
                      type="button"
                      className="smart-switch-btn"
                      onClick={() => {
                        setTab('login');
                        setErrorMsg('');
                        setSuccessMsg('');
                      }}
                    >
                      Đăng nhập ngay
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {showForgotModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px'
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowForgotModal(false);
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '28px',
              width: '100%',
              maxWidth: '420px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)'
            }}
          >
            <h3 style={{ margin: '0 0 6px 0', fontSize: '20px', color: '#1e3a5f' }}>
              Khôi phục mật khẩu
            </h3>
            <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#64748b' }}>
              {forgotStep === 1
                ? 'Nhập email hoặc số điện thoại đã đăng ký để nhận mã OTP.'
                : forgotStep === 2
                  ? 'Mã OTP 6 số đã được gửi về Gmail của bạn. Vui lòng kiểm tra hộp thư.'
                  : 'Xác thực OTP thành công. Hãy nhập mật khẩu mới của bạn.'}
            </p>

            {forgotError && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  color: '#b91c1c',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  marginBottom: '14px'
                }}
              >
                {forgotError}
              </div>
            )}

            {forgotStep === 1 ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setForgotError('');
                  if (!forgotEmailOrPhone.trim()) {
                    setForgotError('Vui lòng nhập email hoặc số điện thoại.');
                    return;
                  }
                  setForgotLoading(true);
                  try {
                    const res = await authApi.forgotPassword(forgotEmailOrPhone.trim());
                    setForgotDemoOtp(res?.data?.otpCode || '');
                    setForgotStep(2);
                  } catch (err) {
                    setForgotError(err.message || 'Không tìm thấy tài khoản.');
                  } finally {
                    setForgotLoading(false);
                  }
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '18px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Email hoặc Số điện thoại *</label>
                  <input
                    type="text"
                    placeholder="VD: email@domain.com hoặc 090..."
                    value={forgotEmailOrPhone}
                    onChange={(e) => setForgotEmailOrPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#334155',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      cursor: 'pointer'
                    }}
                  >
                    Hủy
                  </button>
                  <button type="submit" className="smart-submit-btn" disabled={forgotLoading} style={{ width: 'auto', padding: '10px 20px', whiteSpace: 'nowrap' }}>
                    {forgotLoading ? 'Đang gửi...' : 'Nhận mã OTP'}
                  </button>
                </div>
              </form>
            ) : forgotStep === 2 ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setForgotError('');
                  if (!forgotOtp.trim()) {
                    setForgotError('Vui lòng nhập mã OTP.');
                    return;
                  }
                  setForgotLoading(true);
                  try {
                    await authApi.verifyOtp(forgotEmailOrPhone.trim(), forgotOtp.trim());
                    setForgotStep(3);
                  } catch (err) {
                    setForgotError(err.message || 'Mã OTP không chính xác hoặc đã hết hạn.');
                  } finally {
                    setForgotLoading(false);
                  }
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '18px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Mã OTP (6 số) *</label>
                  <input
                    type="text"
                    placeholder="Nhập 6 số OTP từ Gmail"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#334155',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      cursor: 'pointer'
                    }}
                  >
                    Quay lại
                  </button>
                  <button type="submit" className="smart-submit-btn" disabled={forgotLoading} style={{ width: 'auto', padding: '10px 20px', whiteSpace: 'nowrap' }}>
                    {forgotLoading ? 'Đang kiểm tra...' : 'Xác nhận OTP'}
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setForgotError('');
                  if (!forgotNewPass || forgotNewPass.length < 6) {
                    setForgotError('Mật khẩu mới tối thiểu 6 ký tự.');
                    return;
                  }
                  if (forgotNewPass !== forgotConfirmPass) {
                    setForgotError('Xác nhận mật khẩu mới không khớp.');
                    return;
                  }
                  setForgotLoading(true);
                  try {
                    await authApi.resetPassword(forgotEmailOrPhone.trim(), forgotOtp.trim(), forgotNewPass);
                    setShowForgotModal(false);
                    setSuccessMsg('Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.');
                  } catch (err) {
                    setForgotError(err.message || 'Đặt lại mật khẩu thất bại.');
                  } finally {
                    setForgotLoading(false);
                  }
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Mật khẩu mới *</label>
                  <input
                    type="password"
                    placeholder="Tối thiểu 6 ký tự"
                    value={forgotNewPass}
                    onChange={(e) => setForgotNewPass(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '18px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Xác nhận mật khẩu mới *</label>
                  <input
                    type="password"
                    placeholder="Nhập lại mật khẩu mới"
                    value={forgotConfirmPass}
                    onChange={(e) => setForgotConfirmPass(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setForgotStep(2)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#334155',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      cursor: 'pointer'
                    }}
                  >
                    Quay lại
                  </button>
                  <button type="submit" className="smart-submit-btn" disabled={forgotLoading} style={{ width: 'auto', padding: '10px 20px', whiteSpace: 'nowrap' }}>
                    {forgotLoading ? 'Đang lưu...' : 'Đặt lại mật khẩu'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
