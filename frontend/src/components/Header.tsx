import React from "react";
import type { Project } from "../types";
import { useAuth } from "../context/AuthContext";

interface HeaderProps {
  selectedProject: Project | null;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedProject,
  searchQuery,
  setSearchQuery,
}) => {
  const { user, logout, updateUser, authorizedFetch } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);

  const [profileFullName, setProfileFullName] = React.useState("");
  const [profilePhoneNumber, setProfilePhoneNumber] = React.useState("");
  const [profileEmail, setProfileEmail] = React.useState("");
  const [profileAvatarUrl, setProfileAvatarUrl] = React.useState("");

  const [activeTab, setActiveTab] = React.useState<"info" | "password">("info");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmNewPassword, setConfirmNewPassword] = React.useState("");

  const [updatingProfile, setUpdatingProfile] = React.useState(false);
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isProfileOpen && user) {
      setProfileFullName(user.fullName || "");
      setProfilePhoneNumber(user.phoneNumber || "");
      setProfileEmail(user.email || "");
      setProfileAvatarUrl(user.avatarUrl || "");
      setProfileError(null);
      setProfileSuccess(null);
      setActiveTab("info");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    }
  }, [isProfileOpen, user]);

  const compressAndResizeImage = (file: File, maxWidth = 256, maxHeight = 256): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setProfileError(null);
      const base64Str = await compressAndResizeImage(file);
      setProfileAvatarUrl(base64Str);
    } catch (err: any) {
      setProfileError("Không thể xử lý hình ảnh.");
      console.error(err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      const res = await authorizedFetch("http://localhost:3000/api/v1/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profileFullName,
          phoneNumber: profilePhoneNumber || null,
          email: profileEmail,
          avatarUrl: profileAvatarUrl || null,
          timezone: user?.timezone || "Asia/Ho_Chi_Minh",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể cập nhật thông tin.");
      }

      updateUser(data.user);
      setProfileSuccess("Cập nhật thông tin cá nhân thành công!");
    } catch (err: any) {
      setProfileError(err.message || "Đã xảy ra lỗi.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileError(null);
    setProfileSuccess(null);

    if (newPassword !== confirmNewPassword) {
      setProfileError("Mật khẩu mới và xác nhận mật khẩu không khớp.");
      setUpdatingProfile(false);
      return;
    }

    try {
      const res = await authorizedFetch("http://localhost:3000/api/v1/users/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể đổi mật khẩu.");
      }

      setProfileSuccess("Thay đổi mật khẩu thành công!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: any) {
      setProfileError(err.message || "Đã xảy ra lỗi.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const avatarLabel = user?.fullName?.charAt(0).toUpperCase() || "U";

  const fieldClass =
    "w-full h-10 px-3 bg-white border border-outline-variant rounded-lg font-body-sm text-body-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-secondary-container/70 transition-all";
  const labelClass =
    "block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5";

  return (
    <header className="w-full h-16 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between px-gutter z-10 flex-shrink-0">
      <div className="flex items-center gap-4 min-w-0">
        <span className="font-headline-sm text-headline-sm text-primary md:hidden font-bold">
          SmartTask
        </span>
        {selectedProject && (
          <div className="flex items-center gap-2 mr-2 bg-surface-container-low px-3 py-1.5 rounded-lg border border-outline-variant/60 min-w-0">
            <span className="font-bold text-on-surface text-sm truncate">
              {selectedProject.name}
            </span>
            <span className="font-mono text-[10px] text-on-surface-variant px-1.5 py-0.5 border border-outline-variant/50 rounded bg-white font-bold">
              {selectedProject.key}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 flex-1 min-w-0">
        <div className="hidden md:flex relative w-72 max-w-full items-center mr-2">
          <span
            className="material-symbols-outlined absolute left-3 text-outline"
            style={{ fontSize: "18px" }}
          >
            search
          </span>
          <input
            className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-lg font-body-sm text-body-sm focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-secondary-container transition-all"
            placeholder={
              selectedProject
                ? `Tìm trong ${selectedProject.name}...`
                : "Tìm kiếm dự án..."
            }
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors cursor-pointer">
          <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>
            notifications
          </span>
        </button>
        <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors cursor-pointer">
          <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>
            settings
          </span>
        </button>
        <div className="h-6 w-px bg-outline-variant mx-2"></div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-full hover:bg-surface-container-low border border-transparent hover:border-outline-variant/40 transition-all cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full border border-outline-variant bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm shadow-sm overflow-hidden flex-shrink-0">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
              ) : (
                avatarLabel
              )}
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant pr-1">
              {user?.fullName}
            </span>
          </button>

          {isUserMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsUserMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-outline-variant/60 bg-surface-container-lowest shadow-lg z-50 overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-4 border-b border-outline-variant/50 bg-surface-container-low">
                  <div className="w-11 h-11 rounded-full border border-outline-variant bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-lg shadow-sm overflow-hidden flex-shrink-0">
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                    ) : (
                      avatarLabel
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-on-surface truncate leading-tight">
                      {user?.fullName}
                    </p>
                    <p className="text-xs text-on-surface-variant truncate mt-0.5">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setIsProfileOpen(true);
                  }}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left text-sm text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                    person
                  </span>
                  <span>Xem thông tin cá nhân</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left text-sm text-error hover:bg-error-container/10 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  <span>Đăng xuất</span>
                </button>
              </div>
            </>
          )}
        </div>

        {isProfileOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-3xl rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="h-1.5 bg-gradient-to-r from-primary to-secondary-container" />
              
              <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-white">
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[20px]">account_circle</span>
                  <h3 className="text-base font-bold text-on-surface">Thông tin cá nhân</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(false)}
                  className="w-8 h-8 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low cursor-pointer flex items-center justify-center text-lg transition-colors"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={activeTab === "info" ? handleSaveProfile : handleSavePassword}>
                {/* Tab buttons */}
                <div className="flex border-b border-outline-variant bg-surface-container-low px-6">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("info");
                      setProfileError(null);
                      setProfileSuccess(null);
                    }}
                    className={`px-4 py-2.5 font-bold text-sm border-b-2 transition-colors cursor-pointer ${
                      activeTab === "info"
                        ? "border-primary text-primary"
                        : "border-transparent text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    Thông tin cá nhân
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("password");
                      setProfileError(null);
                      setProfileSuccess(null);
                    }}
                    className={`px-4 py-2.5 font-bold text-sm border-b-2 transition-colors cursor-pointer ${
                      activeTab === "password"
                        ? "border-primary text-primary"
                        : "border-transparent text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    Đổi mật khẩu
                  </button>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-[140px_1fr] gap-6 max-h-[calc(100vh-250px)] overflow-y-auto bg-surface-container-lowest">
                  {/* Left Column: Sleek User Avatar Display only */}
                  <div className="flex flex-col items-center justify-start pt-2">
                    <div 
                      onClick={handleAvatarClick}
                      className="relative w-28 h-28 rounded-full border-2 border-primary bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-4xl shadow-md overflow-hidden cursor-pointer group mb-4 transition-all hover:scale-[1.02]"
                      title="Nhấp để tải ảnh đại diện lên từ thiết bị"
                    >
                      {profileAvatarUrl ? (
                        <img src={profileAvatarUrl} alt={profileFullName} className="w-full h-full object-cover" />
                      ) : (
                        avatarLabel
                      )}
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity gap-1 text-[10px]">
                        <span className="material-symbols-outlined text-sm">photo_camera</span>
                        <span>Đổi ảnh</span>
                      </div>
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleAvatarChange} 
                    />
                  </div>

                  {/* Right Column: Editable form content with horizontal layout grids */}
                  <div className="space-y-4">
                    {profileError && (
                      <div className="rounded-lg border border-error-container bg-error-container/20 text-error px-3 py-2 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-200">
                        <span>{profileError}</span>
                        <button
                          type="button"
                          onClick={() => setProfileError(null)}
                          className="font-bold text-lg cursor-pointer"
                        >
                          &times;
                        </button>
                      </div>
                    )}

                    {profileSuccess && (
                      <div className="rounded-lg border border-green-200 bg-green-50 text-green-700 px-3 py-2 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-200">
                        <span>{profileSuccess}</span>
                        <button
                          type="button"
                          onClick={() => setProfileSuccess(null)}
                          className="font-bold text-lg cursor-pointer"
                        >
                          &times;
                        </button>
                      </div>
                    )}

                    {activeTab === "info" ? (
                      <div className="space-y-4 animate-in fade-in duration-200">
                        {/* Row 1: Họ và tên & Username side by side */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Họ và tên *</label>
                            <input
                              type="text"
                              required
                              className={fieldClass}
                              value={profileFullName}
                              onChange={(e) => setProfileFullName(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Số điện thoại</label>
                            <input
                              type="tel"
                              className={fieldClass}
                              value={profilePhoneNumber}
                              onChange={(e) => setProfilePhoneNumber(e.target.value)}
                              placeholder="Nhập số điện thoại"
                            />
                          </div>
                        </div>

                        {/* Row 2: Email (Full width, read-only) */}
                        <div>
                          <label className={labelClass}>Email</label>
                          <input
                            type="email"
                            readOnly
                            disabled
                            className={`${fieldClass} bg-surface-container-low text-on-surface-variant/70 cursor-not-allowed border-outline-variant/60`}
                            value={profileEmail}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 animate-in fade-in duration-200">
                        {/* Row 1: Current Password */}
                        <div>
                          <label className={labelClass}>Mật khẩu hiện tại *</label>
                          <input
                            type="password"
                            required
                            className={fieldClass}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                          />
                        </div>

                        {/* Row 2: New Password & Confirm New Password side by side */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Mật khẩu mới *</label>
                            <input
                              type="password"
                              required
                              className={fieldClass}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Xác nhận mật khẩu mới *</label>
                            <input
                              type="password"
                              required
                              className={fieldClass}
                              value={confirmNewPassword}
                              onChange={(e) => setConfirmNewPassword(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-low flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* Left: Metadata */}
                  <div className="flex items-center gap-3 text-xs text-on-surface-variant/85">
                    <span className="flex items-center gap-1.5 font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200 text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      Hoạt động
                    </span>
                    <span className="w-px h-3 bg-outline-variant/60" />
                    <span>Ngày tạo: <strong>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("vi-VN") : "N/A"}</strong></span>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsProfileOpen(false)}
                      className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors text-sm font-bold cursor-pointer"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      disabled={updatingProfile}
                      className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-sm font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
                    >
                      {updatingProfile && (
                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      )}
                      {activeTab === "info" ? "Lưu thay đổi" : "Đổi mật khẩu"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
